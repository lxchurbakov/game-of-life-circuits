import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import Application from '../src';

const app = document.getElementById('app');

if (!app) {
    throw new Error('Не найден корневой элемент приложения');
}

hydrateRoot(app, <BrowserRouter><Application /></BrowserRouter>);
