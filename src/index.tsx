/**
 * Назначение: корень приложения, общие стили, главная страница и маршруты.
 * Импорты: LifePage из life-page.tsx для маршрута /life; React для JSX,
 * Helmet для заголовков, Link/Route/Routes для навигации,
 * styled/createGlobalStyle для стилей.
 * Экспорт по умолчанию: Application для frm/client.tsx и frm/server.tsx.
 * Один компонент используется для HTML сервера и подключения React в браузере.
 */
import React from 'react';
import { Helmet } from 'react-helmet';
import { Link, Route, Routes } from 'react-router-dom';
import styled, { createGlobalStyle } from 'styled-components';
import LifePage from './life-page';

const GlobalStyle = createGlobalStyle`
    * { box-sizing: border-box; }
    body {
        margin: 0;
        background: #f5f6ef;
        color: #233528;
        font-family: system-ui, sans-serif;
    }
`;

const Page = styled.main`
    min-height: 100svh;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    max-width: 880px;
    margin: 0 auto;
    padding: 48px 24px;
`;

const Label = styled.p`
    margin: 32px 0 16px;
    font-size: 13px;
    font-weight: 650;
    letter-spacing: 0.12em;
    text-transform: uppercase;
`;

const Heading = styled.h1`
    margin: 0;
    font-size: clamp(48px, 10vw, 88px);
    line-height: 1.05;
    letter-spacing: -0.06em;
`;

const Description = styled.p`
    max-width: 480px;
    margin: 24px 0 0;
    color: #526357;
    font-size: 19px;
    line-height: 1.6;
`;

const Glider = styled.div`
    display: grid;
    grid-template-columns: repeat(3, 18px);
    gap: 5px;

    span {
        width: 18px;
        height: 18px;
        border-radius: 3px;
        background: #dce3d6;
    }

    span:nth-child(2), span:nth-child(6), span:nth-child(n + 7) {
        background: #476d3b;
    }
`;

export default function Application() {
    return (
        <>
            <GlobalStyle />

            <Helmet>
                <title>Конструктор Game of Life</title>
            </Helmet>

            <Routes>
                <Route path="/" element={
                    <Page>
                        <Glider aria-hidden="true">
                            {Array.from({ length: 9 }, (_, index) => <span key={index} />)}
                        </Glider>

                        <Label>Конструктор Game of Life</Label>
                        <Heading>Работает!</Heading>

                        <Description>
                            Здесь появятся симулятор игры «Жизнь» и редактор
                        </Description>
                        <Description><Link to="/life">Открыть игру «Жизнь»</Link></Description>
                    </Page>
                } />

                <Route path="/life" element={<LifePage />} />

                <Route path="*" element={
                    <Page>
                        <Helmet><title>Страница не найдена · Схемы в игре «Жизнь»</title></Helmet>
                        <Heading>Страница не найдена</Heading>
                        <Description><a href="/">На главную</a></Description>
                    </Page>
                } />
            </Routes>
        </>
    );
}
