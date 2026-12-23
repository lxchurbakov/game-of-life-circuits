import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import styled from 'styled-components';

const columns = 160;
const rows = 100;

const Page = styled.main`
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    background: #fff;
    color: #111;

    canvas { display: block; width: 100%; height: 100%; image-rendering: pixelated; }
    section {
        position: absolute;
        top: 16px;
        left: 16px;
        width: min(360px, calc(100vw - 32px));
        max-height: calc(100vh - 32px);
        overflow: auto;
        padding: 20px;
        background: rgba(255, 255, 255, 0.94);
        border: 1px solid #bbb;
        border-radius: 8px;
    }
    a { color: inherit; }
    h1 { margin: 16px 0 12px; font-size: 28px; }
    p { line-height: 1.5; }
    nav { display: flex; flex-wrap: wrap; gap: 8px; }
    button { font: inherit; padding: 8px 12px; cursor: pointer; }
    button:disabled { cursor: default; }
`;

function nextGeneration(board: boolean[][]): boolean[][] {
    return board.map((row, y) => row.map((alive, x) => {
        let neighbors = 0;

        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                if (dx !== 0 || dy !== 0) {
                    neighbors += Number(board[y + dy]?.[x + dx] ?? false);
                }
            }
        }

        return neighbors === 3 || (alive && neighbors === 2);
    }));
}

export default function LifePage() {
    const canvas = useRef<HTMLCanvasElement>(null);
    const [{ board, generation }, setState] = useState<{ board: boolean[][]; generation: number }>({ board: [], generation: 0 });
    const [running, setRunning] = useState(true);
    const reset = useCallback(() => {
        setState({
            board: Array.from({ length: rows }, () => Array.from({ length: columns }, () => Math.random() < 0.3)),
            generation: 0,
        });
        setRunning(true);
    }, []);
    const step = useCallback(() => setState(state => ({
        board: nextGeneration(state.board),
        generation: state.generation + 1,
    })), []);

    useEffect(reset, [reset]);

    useEffect(() => {
        if (!running) return;
        const timer = setInterval(step, 160);
        return () => clearInterval(timer);
    }, [running, step]);

    useEffect(() => {
        const context = canvas.current?.getContext('2d');
        if (!context) return;
        context.fillStyle = '#fff';
        context.fillRect(0, 0, columns, rows);
        context.fillStyle = '#111';
        board.forEach((row, y) => row.forEach((alive, x) => {
            if (alive) context.fillRect(x, y, 1, 1);
        }));
    }, [board]);

    return (
        <Page>
            <Helmet>
                <title>Игра «Жизнь» · Конструктор Game of Life</title>
                <meta name="description" content="Наблюдайте за игрой Конвея «Жизнь» и меняйте клетки на поле." />
            </Helmet>
            <canvas ref={canvas} width={columns} height={rows} aria-label="Поле игры «Жизнь»"
                onClick={event => {
                    const bounds = event.currentTarget.getBoundingClientRect();
                    const x = Math.floor((event.clientX - bounds.left) / bounds.width * columns);
                    const y = Math.floor((event.clientY - bounds.top) / bounds.height * rows);
                    setRunning(false);
                    setState(state => ({ ...state, board: state.board.map((row, cy) =>
                        row.map((alive, cx) => cx === x && cy === y ? !alive : alive)
                    ) }));
                }}>
                Ваш браузер не поддерживает canvas.
            </canvas>
            <section aria-label="Управление симуляцией">
                <Link to="/">На главную</Link>
                <h1>Игра «Жизнь»</h1>
                <p>Нажмите на поле, чтобы остановить игру и изменить клетку. За границей поля клетки мёртвые.</p>
                <nav aria-label="Действия">
                    <button onClick={() => setRunning(!running)}>{running ? 'Пауза' : 'Запустить'}</button>
                    <button onClick={step} disabled={running}>Шаг</button>
                    <button onClick={reset}>Сначала</button>
                </nav>
                <p>Поколение <output>{generation}</output> · Живых клеток {board.flat().filter(Boolean).length}</p>
            </section>
        </Page>
    );
}
