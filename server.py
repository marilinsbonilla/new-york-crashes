import os, re, io, csv, datetime as dt
import pymysql
from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_from_directory, abort

load_dotenv()
AQUI = os.path.dirname(os.path.abspath(__file__))
ARCHIVOS = {"index.html", "style.css", "app.js", "data.js"}  # solo estos se publican; el .env nunca
TABLA = os.getenv("DB_TABLE", "choques")
if not re.fullmatch(r"\w+", TABLA):
    raise SystemExit("DB_TABLE solo puede tener letras, números y guion bajo")

COLUMNAS = ("collision_id, crash_date, crash_time, borough, number_of_persons_injured, "
            "number_of_persons_killed, number_of_pedestrians_injured, "
            "number_of_cyclist_injured, number_of_motorist_injured, contributing_factor_vehicle_1, "
            "latitude, longitude")
# Tablas que ya existen en Workbench y se ofrecen como conjuntos (separadas por coma en .env)
BASE = [t.strip() for t in os.getenv("DB_TABLES", f"{TABLA},choques_nyc").split(",") if re.fullmatch(r"\w+", t.strip())]

SOLO_LECTURA = os.getenv("SOLO_LECTURA") == "1"  # en el sitio publicado: no se sube ni se borra nada

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 200 * 1024 * 1024


def conectar():
    return pymysql.connect(host=os.getenv("DB_HOST", "localhost"), port=int(os.getenv("DB_PORT", "3306")),
                           user=os.getenv("DB_USER", "root"), password=os.getenv("DB_PASSWORD", ""),
                           database=os.getenv("DB_NAME"))


def hora(v):  # MySQL puede devolver TIME, DATETIME o texto
    if isinstance(v, dt.timedelta):
        return v.seconds // 3600
    if isinstance(v, (dt.time, dt.datetime)):
        return v.hour
    return int(str(v).strip().split(":")[0])


def a_fecha(v):
    if isinstance(v, dt.datetime):
        return v.date()
    if isinstance(v, dt.date):
        return v
    s = str(v).strip()
    for formato in ("%Y-%m-%d", "%m/%d/%Y"):
        try:
            return dt.datetime.strptime(s[:10], formato).date()
        except ValueError:
            pass
    raise ValueError(s)


MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]


def rango(a, b):
    if a is None:
        return ""
    anio_a = "" if a.year == b.year else f" {a.year}"
    return f", del {a.day} {MES[a.month - 1]}{anio_a} al {b.day} {MES[b.month - 1]} {b.year}"


def entero(v):
    try:
        return int(float(v))
    except (TypeError, ValueError):
        return 0


def pto(v):
    try:
        x = float(v)
    except (TypeError, ValueError):
        return None
    return round(x, 5) if x else None


def indice(lista, ix, v):
    if v not in ix:
        ix[v] = len(lista)
        lista.append(v)
    return ix[v]


def asegurar_meta(cur):
    cur.execute("CREATE TABLE IF NOT EXISTS cargas_csv (id INT AUTO_INCREMENT PRIMARY KEY, "
                "nombre VARCHAR(255) NOT NULL, tabla VARCHAR(64) NOT NULL, filas INT NOT NULL DEFAULT 0, "
                "creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP)")


def conjuntos_db(cur):
    """Tablas de Workbench ya existentes + CSV subidos desde la web."""
    asegurar_meta(cur)
    cur.execute("SELECT table_name FROM information_schema.tables WHERE table_schema = DATABASE()")
    reales = {r[0].lower(): r[0] for r in cur.fetchall()}
    salida = []
    for t in dict.fromkeys([TABLA] + BASE):
        if t.lower() in reales:
            cur.execute(f"SELECT COUNT(*) FROM `{reales[t.lower()]}`")
            salida.append({"id": reales[t.lower()], "nombre": f"Tabla {reales[t.lower()]} (Workbench)",
                           "filas": cur.fetchone()[0], "subido": False})
    cur.execute("SELECT nombre, tabla, filas FROM cargas_csv WHERE tabla <> '' ORDER BY id")
    for nombre, tabla, filas in cur.fetchall():
        if tabla.lower() in reales:
            salida.append({"id": reales[tabla.lower()], "nombre": nombre, "filas": filas, "subido": True})
    return salida


@app.get("/api/conjuntos")
def conjuntos():
    con = None
    try:
        con = conectar()
        with con.cursor() as cur:
            return jsonify(conjuntos=conjuntos_db(cur))
    except Exception as e:
        print("Error de MySQL:", e)
        return jsonify(error="No se pudo leer la base de datos"), 500
    finally:
        if con:
            con.close()


@app.delete("/api/conjuntos/<tabla>")
def borrar(tabla):
    """Solo se pueden borrar los CSV subidos desde la web; las tablas originales de Workbench nunca."""
    if SOLO_LECTURA:
        return jsonify(error="Borrar datos está desactivado en este sitio"), 403
    con = None
    try:
        con = conectar()
        with con.cursor() as cur:
            asegurar_meta(cur)
            cur.execute("SELECT id, tabla FROM cargas_csv WHERE tabla = %s", (tabla,))
            fila = cur.fetchone()
            if not fila:
                return jsonify(error="Ese conjunto no se puede borrar"), 403
            cur.execute(f"DROP TABLE IF EXISTS `{fila[1]}`")
            cur.execute("DELETE FROM cargas_csv WHERE id = %s", (fila[0],))
        con.commit()
        return jsonify(ok=True)
    except Exception as e:
        print("Error de MySQL al borrar:", e)
        return jsonify(error="No se pudo borrar"), 500
    finally:
        if con:
            con.close()


def coord(v):
    try:
        x = float(v)
    except (TypeError, ValueError):
        return None
    return x if x != 0 else None


def texto(r, k):
    v = (r.get(k) or "").strip()
    return None if v in ("", "NULL", "\\N") else v


@app.post("/api/importar")
def importar():
    if SOLO_LECTURA:
        return jsonify(error="Subir datos está desactivado en este sitio"), 403
    f = request.files.get("archivo")
    if not f:
        return jsonify(error="Falta el archivo"), 400
    nombre = (request.form.get("nombre") or f.filename or "CSV sin nombre").strip()[:200]
    try:
        lector = csv.DictReader(io.TextIOWrapper(f.stream, encoding="utf-8-sig", newline=""))
        lector.fieldnames = [n.strip().lower().replace(" ", "_").replace("accident_", "crash_")
                             for n in (lector.fieldnames or [])]
        if not {"crash_date", "crash_time"} <= set(lector.fieldnames):
            return jsonify(error="El CSV necesita al menos las columnas crash_date y crash_time"), 400
        filas, vistos, dups, malos = [], set(), 0, 0
        for r in lector:
            cid = texto(r, "collision_id")
            if cid and cid in vistos:
                dups += 1
                continue
            try:
                h, fd = hora(r.get("crash_time")), a_fecha(r.get("crash_date"))
            except (ValueError, TypeError):
                malos += 1
                continue
            if not 0 <= h < 24:
                malos += 1
                continue
            if cid:
                vistos.add(cid)
            bor = texto(r, "borough")
            filas.append((cid, fd, f"{h:02d}:" + (r["crash_time"].strip().split(":") + ["00"])[1][:2],
                          bor.title() if bor else None,
                          entero(r.get("number_of_persons_injured")), entero(r.get("number_of_persons_killed")),
                          entero(r.get("number_of_pedestrians_injured")), entero(r.get("number_of_cyclist_injured")),
                          entero(r.get("number_of_motorist_injured")), texto(r, "contributing_factor_vehicle_1"),
                          coord(r.get("latitude")), coord(r.get("longitude"))))
    except UnicodeDecodeError:
        return jsonify(error="No pude leer el archivo: debe estar en UTF-8"), 400
    if len(filas) < 50:
        return jsonify(error="No pude leer ese archivo. Revisa que sea el CSV de NYC Open Data."), 400

    con, tabla, nid = None, None, None
    try:
        con = conectar()
        with con.cursor() as cur:
            asegurar_meta(cur)
            cur.execute("INSERT INTO cargas_csv (nombre, tabla, filas) VALUES (%s, '', 0)", (nombre,))
            nid = cur.lastrowid
            tabla = f"choques_carga_{nid}"
            cur.execute(f"CREATE TABLE `{tabla}` (collision_id VARCHAR(64), crash_date DATE, crash_time TIME, "
                        "borough VARCHAR(50), number_of_persons_injured INT, number_of_persons_killed INT, "
                        "number_of_pedestrians_injured INT, number_of_cyclist_injured INT, "
                        "number_of_motorist_injured INT, contributing_factor_vehicle_1 VARCHAR(120), "
                        "latitude DOUBLE NULL, longitude DOUBLE NULL, INDEX (crash_date))")
            for i in range(0, len(filas), 5000):
                cur.executemany(f"INSERT INTO `{tabla}` ({COLUMNAS}) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)",
                                filas[i:i + 5000])
            cur.execute("UPDATE cargas_csv SET tabla=%s, filas=%s WHERE id=%s", (tabla, len(filas), nid))
        con.commit()
    except Exception as e:
        print("Error de MySQL al importar:", e)
        try:
            if con and tabla:
                with con.cursor() as cur:
                    cur.execute(f"DROP TABLE IF EXISTS `{tabla}`")
                    cur.execute("DELETE FROM cargas_csv WHERE id=%s", (nid,))
                con.commit()
        except Exception:
            pass
        return jsonify(error="No se pudo guardar el CSV en MySQL"), 500
    finally:
        if con:
            con.close()
    return jsonify(id=tabla, nombre=nombre, filas=len(filas), dups=dups, bad=malos)


@app.get("/api/choques")
def choques():
    limite = min(int(request.args.get("limit", 25000)), 100000)
    pedida = request.args.get("tabla")
    tabla = pedida or TABLA
    con = None
    try:
        con = conectar()
        with con.cursor() as cur:
            lista = conjuntos_db(cur)
            if tabla not in {c["id"] for c in lista}:
                if pedida or not lista:
                    return jsonify(error="Conjunto desconocido"), 404
                tabla = lista[-1]["id"]  # la tabla por defecto no existe: usar la más reciente
            cur.execute("SELECT LOWER(column_name) FROM information_schema.columns "
                        "WHERE table_schema = DATABASE() AND table_name = %s", (tabla,))
            cols = {c[0] for c in cur.fetchall()}
            sel = COLUMNAS if {"latitude", "longitude"} <= cols else COLUMNAS.replace("latitude, longitude", "NULL, NULL")
            cur.execute(f"SELECT {sel} FROM `{tabla}` ORDER BY crash_date DESC LIMIT %s", (limite,))
            filas = cur.fetchall()
    except Exception as e:
        print("Error de MySQL:", e)
        return jsonify(error="No se pudo leer la base de datos"), 500
    finally:
        if con:
            con.close()

    boroughs, factores, b_ix, f_ix = [], [], {}, {}
    salida, vistos, dups, malos = [], set(), 0, 0
    desde = hasta = None
    for cid, fecha, tiempo, bor, ni, nk, npe, nci, nmo, fac, la, lo in filas:
        if cid is not None and cid in vistos:
            dups += 1
            continue
        try:
            h, fd = hora(tiempo), a_fecha(fecha)
        except (ValueError, TypeError):
            malos += 1
            continue
        if not 0 <= h < 24:
            malos += 1
            continue
        vistos.add(cid)
        desde = fd if desde is None or fd < desde else desde
        hasta = fd if hasta is None or fd > hasta else hasta
        b = str(bor).title() if bor and str(bor) != "NULL" else "Desconocido"
        f = fac if fac and str(fac) != "NULL" else "Unspecified"
        salida.append([h, fd.weekday(), indice(boroughs, b_ix, b), indice(factores, f_ix, f),
                       entero(ni), entero(nk), entero(npe), entero(nci), entero(nmo), pto(la), pto(lo)])
    return jsonify(tabla=tabla, label=f"MySQL, tabla {tabla}{rango(desde, hasta)}", dups=dups, bad=malos,
                   boroughs=boroughs, factors=factores, rows=salida)


@app.get("/")
def inicio():
    return send_from_directory(AQUI, "index.html")


@app.get("/<nombre>")
def archivo(nombre):
    if nombre not in ARCHIVOS:
        abort(404)
    return send_from_directory(AQUI, nombre)


if __name__ == "__main__":
    nube = os.getenv("PORT")
    app.run(host="0.0.0.0" if nube else "127.0.0.1", port=int(nube or 5001))