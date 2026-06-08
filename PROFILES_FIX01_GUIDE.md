# Руководство: Профили и деплой profiles_fix01

## Что сделано

1. Создана ветка **profiles_fix01** от main
2. В ветке содержатся все изменения профилей:
   - Моковые пользователи из лидерборда (Иван Петров, Мария Сидорова и др.)
   - Переход на свой профиль через меню в правом верхнем углу (кнопка «Profile»)
   - Публичные профили по `/profile?username=...`
   - Редирект с `/profile/[username]` на `/profile?username=...`
   - Кнопка «Вернуться назад» и другие правки
3. Билд проверен — проходит успешно

---

## Почему изменения не отображаются у руководителя и на паблик-сервере

### Возможные причины

| Причина | Описание | Решение |
|--------|----------|---------|
| **1. Не сделан pull** | Руководитель работает со старым кодом | Выполнить `git pull origin main` (или `profiles_fix01`) |
| **2. Нет пересборки** | Используется старый билд | Выполнить `npm run build` и перезапустить |
| **3. Паблик-сервер не обновлён** | Деплой идёт не с актуальной ветки/коммита | Обновить деплой с нужной ветки |
| **4. Папка .data не сохраняется** | Моковые данные — в `.data/profiles.json` (в .gitignore) | На сервере обеспечить персистентность `.data` или использовать инициализацию из кода |
| **5. Serverless без fs** | На Vercel/serverless нет файловой системы | Используется in-memory; моки создаются при первом запросе |

---

## Как запушить ветку в GitHub (вы)

Выполните в терминале:

```bash
cd /Users/kuchuch/Developer/hackplatform
git checkout profiles_fix01
git push -u origin profiles_fix01
```

Если попросит авторизацию — войдите в GitHub (логин/пароль или токен, в зависимости от настроек).

---

## Что должен сделать руководитель

### Вариант A: Взять вашу ветку profiles_fix01

```bash
git fetch origin
git checkout profiles_fix01
npm install
npm run build
npm run start   # или npm run dev для разработки
```

### Вариант B: Смержить profiles_fix01 в main и работать с main

1. Вы создаёте Pull Request: `profiles_fix01` → `main`
2. Руководитель делает merge в main
3. Руководитель обновляет свой репозиторий:

```bash
git checkout main
git pull origin main
npm install
npm run build
npm run start
```

---

## Что нужно для паблик-сервера (hackplatform.generationfi.online)

Руководитель должен:

1. **Обновить код на сервере** — задеплоить ветку `profiles_fix01` или `main` (после merge)
2. **Пересобрать проект**: `npm run build`
3. **Перезапустить приложение**: перезапуск процесса (PM2, systemd, Docker и т.п.)
4. При необходимости — **очистить кэш CDN/браузера**

### Если деплой через GitHub Actions / Vercel / другой CI

- Указать ветку `profiles_fix01` для деплоя, **или**
- Смержить `profiles_fix01` в `main` и деплоить `main`

---

## Как работает хранение моковых данных

- **Локально**: данные в `.data/profiles.json` (папка в `.gitignore`)
- **Serverless (Vercel и т.п.)**: in-memory; при каждом холодном старте данные создаются заново из кода
- Моковые пользователи (Иван Петров, Мария Сидорова и др.) создаются при первом обращении к `/api/profile` через `initializeLeaderboardUsers()`, `initializeMockFriends()` и т.п.

Это означает: даже без файла `.data` профили и лидерборд должны работать, так как данные инициализируются из кода.

---

## Чеклист для вас

- [ ] `git push -u origin profiles_fix01` выполнен успешно
- [ ] Руководитель знает о ветке `profiles_fix01`
- [ ] Создан Pull Request `profiles_fix01` → `main` (если нужен merge в main)
- [ ] Руководитель обновил деплой на hackplatform.generationfi.online

---

## Список файлов, связанных с профилями

- `src/widgets/header/header.tsx` — меню в правом верхнем углу, переход на профиль
- `src/app/profile/page.tsx` — страница профиля (свой и чужой)
- `src/app/profile/[username]/page.tsx` — редирект на `/profile?username=...`
- `src/app/api/profile/` — API профилей (route.ts, mock-data.ts, friends, avatar и т.д.)
- `src/entities/user/` — UI компоненты профиля
