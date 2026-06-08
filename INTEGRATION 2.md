# Интеграция Frontend (Next.js) и Backend (FastAPI)

## Обзор

Проект состоит из двух частей:
- **Frontend**: Next.js приложение на порту 3000
- **Backend**: FastAPI приложение на порту 8000

## Настройка

### 1. Backend

Следуйте инструкциям в [backend/README.md](backend/README.md) или [backend/QUICKSTART.md](backend/QUICKSTART.md)

### 2. Frontend

1. Создайте файл `.env.local` в корне проекта:
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

2. Запустите Next.js:
```bash
npm run dev
```

## Использование API Client

В проекте есть готовый API клиент в `src/lib/api-client.ts`:

```typescript
import { apiClient } from '@/lib/api-client'

// Создать пользователя
const user = await apiClient.createUser({
  email: 'user@example.com',
  username: 'username',
  name: 'User Name'
})

// Получить пользователя
const user = await apiClient.getUser('user-id')
```

## Миграция с файловой системы на Backend

### Текущее состояние

Сейчас данные сохраняются в JSON файлы в `.data/` директории:
- `profiles.json` - пользователи
- `competitions.json` - соревнования
- `datasets.json` - датасеты
- и т.д.

### План миграции

1. **Создать API endpoints в FastAPI** для всех операций
2. **Обновить Next.js API routes** для проксирования запросов к FastAPI
3. **Постепенно мигрировать** каждый модуль:
   - User (уже начато)
   - Competitions
   - Datasets
   - Blog/Community
   - и т.д.

### Пример миграции API route

**Было** (файловая система):
```typescript
// src/app/api/profile/route.ts
import { getMockUsers } from '@/app/api/profile/mock-data'

export async function GET() {
  const users = getMockUsers()
  return NextResponse.json(users)
}
```

**Стало** (FastAPI):
```typescript
// src/app/api/profile/route.ts
import { apiClient } from '@/lib/api-client'

export async function GET() {
  try {
    // Проксируем запрос к FastAPI
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/users`)
    const users = await response.json()
    return NextResponse.json(users)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
  }
}
```

Или используйте готовый API клиент:
```typescript
import { apiClient } from '@/lib/api-client'

export async function GET() {
  try {
    const users = await apiClient.getUsers() // Нужно добавить метод в api-client
    return NextResponse.json(users)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
  }
}
```

## CORS

Backend настроен для работы с Frontend через CORS middleware. Убедитесь, что в `backend/.env` указаны правильные origins:

```
CORS_ORIGINS=http://localhost:3000,http://localhost:3001
```

## Аутентификация

Сейчас используется NextAuth.js на Frontend. В будущем можно интегрировать с FastAPI:

1. FastAPI будет генерировать JWT токены
2. Next.js будет отправлять токены в заголовках запросов
3. FastAPI будет валидировать токены через middleware

## Тестирование интеграции

1. Запустите Backend: `cd backend && uvicorn app.main:app --reload`
2. Запустите Frontend: `npm run dev`
3. Откройте http://localhost:3000
4. Проверьте, что запросы идут на http://localhost:8000/api/v1/

## Полезные ссылки

- Backend API Docs: http://localhost:8000/docs
- Backend Health: http://localhost:8000/health
- Frontend: http://localhost:3000
