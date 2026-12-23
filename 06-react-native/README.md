# Учебная практика: React Native и Expo

## Проекты
- [Первое приложение Expo](01-expo-starter/) — счётчик, компоненты и стили.
- [Игра «Береги панду!»](02-panda-game/) — Expo, React Native и Redux Toolkit.
- [Список дел](03-todo/) — создание, отметка и удаление дел с локальным состоянием.

Второй и третий проекты реализованы по двум статьям из [подборки Proglib](https://proglib.io/p/react-native-tutorials). Вместо сложной серверной авторизации выбрана разрешённая заданием более простая статья о ToDo. Код адаптирован к современному Expo, написан самостоятельно.

## Запуск
Понадобится Node.js LTS (проверено на Node.js v24.24.0).
Из этой папки:

```sh
npm ci
npm run web --workspace expo-starter
npm run web --workspace panda-game
npm run web --workspace practice-todo
```

Каждую команду запускайте отдельно (завершайте предыдущую через Ctrl+C). Веб-версия открывается по URL из консоли. Для телефона используйте `npm run start --workspace <имя>` и Expo Go совместимой версии в одной Wi-Fi сети.

```sh
npm run test --workspaces
npm run export --workspaces
```

Проверено: 7 автоматических тестов логики, успешная сборка Expo Web каждого приложения, автоматизированные проверки интерфейса в Chromium и реальные скриншоты работающих web-версий. На физическом телефоне не проверялось.

Для браузерных проверок также сохранён `ui-smoke-test.py`. После экспорта можно запустить `python -m pip install playwright`, `python -m playwright install chromium`, затем `python ui-smoke-test.py` из текущей папки. При необходимости задайте путь к установленному Chromium через `CHROMIUM_EXECUTABLE`.
