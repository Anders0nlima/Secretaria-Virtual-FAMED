#!/bin/sh
set -e

# Garante que o banco vetorial ChromaDB exista antes de subir a API
if [ ! -f "/app/chroma_db/chroma.sqlite3" ]; then
    echo "[Entrypoint] Banco vetorial não encontrado. Indexando documentos curados..."
    python -m app.rag.vectorstore
fi

echo "[Entrypoint] Iniciando API FastAPI (Uvicorn)..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 1
