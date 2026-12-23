import 'dotenv/config';
import React from 'react';
import express from 'express';
import { Helmet } from 'react-helmet';
import { ServerStyleSheet } from 'styled-components';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import Application from '../src';
import paths from './paths';

const app = express();
const port = Number(process.env.PORT ?? 8000);

app.use(express.static(paths.static));

app.get('*', (req, res, next) => {
    const sheet = new ServerStyleSheet();

    try {
        const content = renderToString(sheet.collectStyles(
            <StaticRouter location={req.url}><Application /></StaticRouter>
        ));
        const helmet = Helmet.renderStatic();

        res.status(req.path === '/' ? 200 : 404).type('html').send(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
${helmet.title.toString()}
${helmet.meta.toString()}
${sheet.getStyleTags()}
</head>
<body>
<div id="app">${content}</div>
<script src="/client.js" defer></script>
</body>
</html>`);
    } catch (error) {
        next(error);
    } finally {
        sheet.seal();
    }
});

app.listen(port, () => {
    console.log(`Game of Life Circuits is running at http://localhost:${port}`);
});
