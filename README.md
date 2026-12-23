# Game of Life Circuits

A web project for exploring Conway's Game of Life and logic circuits built from its patterns. The first page is a simple “Hello, world!” website.

Built from [lxchurbakov/uberstarter](https://github.com/lxchurbakov/uberstarter/tree/3f11529608fe3c093c341df332faf68528da6bb2), using React, TypeScript, Express, styled-components, and webpack. Express renders the page on the server, and React hydrates it in the browser.

## Development

Requires Node.js 22 or newer and npm.

```sh
npm ci
npm run dev
```

Open [localhost:8000](http://localhost:8000) after the first client build completes. The server and client rebuild when their source files change; refresh the browser to see updates.

The default port is 8000. To change it, copy `.env.example` to `.env` and set `PORT`.

## Production

```sh
npm ci
npm run build
npm start
```

## Check types

```sh
npm run typecheck
```

## Project structure

- `src/index.tsx` contains the home page and routes.
- `frm/client.tsx` hydrates the React application.
- `frm/server.tsx` serves the rendered page and client bundle.
- `frm/webpack.config.ts` configures the client build.

The Game of Life simulator and circuit editor are planned for future development.
