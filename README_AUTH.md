# Инструкция по настройке авторизации

## ✅ Шаг 1: Базовые настройки (уже сделано)

Файл `.env.local` создан с минимальными настройками. **NEXTAUTH_SECRET** уже настроен, этого достаточно для базовой работы NextAuth.

## 🔧 Шаг 2: Настройка Google OAuth (опционально)

Если вы хотите, чтобы пользователи могли входить через Google:

1. Перейдите на https://console.cloud.google.com/
2. Войдите в свой Google аккаунт
3. Создайте новый проект (или выберите существующий)
4. Перейдите в **APIs & Services** → **Credentials**
5. Если появится запрос на настройку OAuth consent screen:
   - Выберите **External** (для тестирования)
   - Заполните обязательные поля (App name, User support email)
   - В разделе **Authorized domains** добавьте только: `localhost` (без http:// и без пути!)
   - Сохраните и продолжите
6. Нажмите **Create Credentials** → **OAuth client ID**
7. Выберите тип приложения: **Web application**
8. В поле **Name** введите: `HackPlatform Local`
9. В разделе **Authorized redirect URIs** нажмите **+ ADD URI** и добавьте:
   ```
   http://localhost:3000/api/auth/callback/google
   ```
   ⚠️ **Важно**: Это полный URL с протоколом и путем!
10. Нажмите **Create**
11. Скопируйте **Client ID** и **Client Secret** (они появятся в модальном окне)
12. Добавьте их в файл `.env.local`:
    ```
    GOOGLE_CLIENT_ID=ваш-client-id-здесь
    GOOGLE_CLIENT_SECRET=ваш-client-secret-здесь
    ```
13. Перезапустите dev-сервер

## 🔧 Шаг 3: Настройка Yandex OAuth (опционально)

Если вы хотите, чтобы пользователи могли входить через Яндекс:

1. Перейдите на https://oauth.yandex.ru/
2. Войдите в свой Яндекс аккаунт
3. Нажмите **Зарегистрировать новое приложение**
4. Заполните форму:
   - **Название**: Collab
   - **Платформы**: Web-сервисы
   - **Callback URI #1**: `http://localhost:3000/api/auth/callback/yandex`
5. Сохраните **ID приложения** и **Пароль**
6. Добавьте их в файл `.env.local`:
    ```
    YANDEX_CLIENT_ID=ваш-id-приложения
    YANDEX_CLIENT_SECRET=ваш-пароль
    ```

## 🔧 Шаг 4: Настройка Email авторизации (опционально)

Если вы хотите отправлять magic links на email:

### Для Gmail:

1. Включите двухфакторную аутентификацию в Google аккаунте
2. Создайте пароль приложения: https://myaccount.google.com/apppasswords
3. Добавьте в `.env.local`:
    ```
    EMAIL_SERVER_HOST=smtp.gmail.com
    EMAIL_SERVER_PORT=587
    EMAIL_SERVER_USER=ваш-email@gmail.com
    EMAIL_SERVER_PASSWORD=ваш-пароль-приложения
    EMAIL_FROM=noreply@hackplatform.com
    ```

## 🚀 Шаг 5: Перезапуск сервера

После добавления переменных окружения:

1. Остановите dev-сервер (Ctrl+C)
2. Запустите снова:
   ```bash
   npm run dev
   ```

## 📝 Важно!

- Файл `.env.local` уже создан и содержит `NEXTAUTH_SECRET`
- OAuth провайдеры (Google, Yandex) опциональны - можно добавить позже
- Email провайдер тоже опциональен
- **Без NEXTAUTH_SECRET авторизация не будет работать вообще**

## 🐛 Проблемы?

Если авторизация не работает:
1. Проверьте, что файл `.env.local` существует в корне проекта
2. Убедитесь, что `NEXTAUTH_SECRET` заполнен
3. Перезапустите dev-сервер после изменения `.env.local`
4. Проверьте консоль браузера на ошибки
