# 🔄 Обновление кода из ветки main

## ⚠️ Важно
Из-за ограничений прав доступа в Cursor, выполните эти команды в **обычном Terminal.app**

## 📋 Шаги для обновления

### 1. Откройте Terminal.app
Нажмите `Cmd + Space`, введите "Terminal" и откройте его.

### 2. Перейдите в директорию проекта
```bash
cd /Users/kuchuch/Desktop/hackplatform
```

### 3. Сохраните текущие изменения (если нужно)
```bash
# Создать резервную копию изменений
cp src/lib/api-client.ts src/lib/api-client.ts.backup

# Или сохранить изменения в stash
git stash push -m "Изменения перед обновлением из main"
```

### 4. Получите последние изменения из GitHub
```bash
git fetch origin
```

### 5. Переключитесь на ветку main
```bash
git checkout main
```

### 6. Обновите код из main
```bash
git pull origin main
```

### 7. (Опционально) Верните ваши изменения
Если вы сохранили изменения в stash:
```bash
git stash pop
```

Или если создали резервную копию:
```bash
# Сравните изменения
diff src/lib/api-client.ts src/lib/api-client.ts.backup

# При необходимости примените изменения вручную
```

## ✅ Проверка

После обновления проверьте:
```bash
git status
git log --oneline -5
```

## 🔧 Если возникли конфликты

Если при `git pull` возникли конфликты:
1. Git покажет файлы с конфликтами
2. Откройте их и разрешите конфликты вручную
3. После разрешения выполните:
   ```bash
   git add .
   git commit -m "Разрешение конфликтов после обновления из main"
   ```

## 📝 Текущее состояние

- **Текущая ветка**: `judge_add`
- **Изменения**: `src/lib/api-client.ts` (с таймаутами)
- **Резервная копия**: `src/lib/api-client.ts.backup`
- **Patch файл**: `/tmp/api-client-changes.patch`
