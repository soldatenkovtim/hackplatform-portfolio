#!/usr/bin/env python3
"""Тестовый скрипт для проверки запуска сервера"""

import sys
import traceback

try:
    print("1. Импорт настроек...")
    from app.core.config import settings
    print(f"   ✅ Настройки загружены: {settings.DATABASE_URL[:30]}...")
    
    print("2. Импорт базы данных...")
    from app.core.database import Base, async_engine
    print("   ✅ База данных настроена")
    
    print("3. Импорт роутеров...")
    from app.presentation.api.v1 import api_router
    print("   ✅ Роутеры загружены")
    
    print("4. Импорт приложения...")
    from app.main import app
    print("   ✅ Приложение создано")
    
    print("\n✅ Все проверки пройдены! Сервер готов к запуску.")
    print(f"\nЗапустите сервер командой:")
    print(f"   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000")
    
except Exception as e:
    print(f"\n❌ Error: {e}")
    print("\nДетали ошибки:")
    traceback.print_exc()
    sys.exit(1)
