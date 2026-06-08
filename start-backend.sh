#!/bin/bash
cd "$(dirname "$0")/backend"
source venv/bin/activate
echo "🚀 Запуск Backend на http://127.0.0.1:8000"
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
