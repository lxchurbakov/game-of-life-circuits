# Схемы в игре «Жизнь»

Здесь появятся симулятор игры Конвея «Жизнь» и редактор логических схем. Пока работает стартовая страница «Привет, мир!».

Проект основан на [uberstarter](https://github.com/lxchurbakov/uberstarter/tree/3f11529608fe3c093c341df332faf68528da6bb2). Использует React, TypeScript, Express, styled-components и webpack. Сервер формирует HTML, а React подключается к нему в браузере.

## Разработка

Нужны Node.js 22 или новее и npm.

```sh
npm ci
npm run dev
```

После первой сборки откройте [localhost:8000](http://localhost:8000). При изменении кода проект пересобирается. Чтобы увидеть изменения, обновите страницу.

Чтобы сменить порт, скопируйте `.env.example` в `.env` и измените `PORT`.

## Сборка и запуск

```sh
npm ci
npm run build
npm start
```

Проверить типы можно командой `npm run typecheck`. Правила работы с кодом описаны в [AGENTS.MD](AGENTS.MD).
