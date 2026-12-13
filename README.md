# Насест 1.0

- `www/` приложение (оно же веб-версия)
- `android/` проект Android, id `app.nasest.habits`
- `store/` значок, обложка, скриншоты и тексты для Google Play
- `.github/workflows/build.yml` сборка APK, AAB и публикация веб-версии

Команды: `npm ci`, `npm run sync`. Проверка: `python3 tools/test.py`.
После изменений в `www/` увеличь номер кэша в `www/sw.js`.
`tools/convert.py` разовый скрипт переноса из беты, заново запускать не нужно.
