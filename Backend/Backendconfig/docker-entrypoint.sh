set -e

echo "Aguardando banco responder..."
python - <<'PY'
import os, time, sys
import psycopg
dsn = os.environ.get("DATABASE_URL")
for i in range(60):
    try:
        with psycopg.connect(dsn, connect_timeout=3) as conn:
            conn.execute("SELECT 1;")
            print("DB pronto")
            sys.exit(0)
    except Exception as e:
        time.sleep(1)
print("DB não respondeu a tempo"); sys.exit(1)
PY

echo "Aplicando migrations..."
python manage.py migrate --noinput

echo "✔️ Backend pronto!"
