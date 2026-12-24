/**
 * Назначение: полноэкранная игра, отрисовка клеток, выделения и предпросмотра.
 * Импорты: CircuitSimulation и LifeEditor создают глобальные экземпляры игры и редактора;
 * useLifeInput из use-life-input.ts даёт камеру, жесты и CELL_SIZE; Canvas ведёт
 * цикл кадров, LifeControls показывает панели. placement редактора задаёт
 * предпросмотр копии или готовой фигуры. React обновляет подписи,
 * Helmet задаёт метаданные, styled описывает страницу.
 * CircuitControls показывает настройки и историю; renderCircuit рисует блоки и линейку.
 * Экспорт по умолчанию: LifePage для маршрута /life в index.tsx.
 */
import React, { useReducer } from 'react';
import { Helmet } from 'react-helmet';
import styled from 'styled-components';
import Canvas from './canvas';
import CircuitSimulation from './circuit-simulation';
import CircuitControls from './circuit-controls';
import renderCircuit from './render-circuit';
import LifeControls from './life-controls';
import LifeEditor from './life-editor';
import useLifeInput, { CELL_SIZE } from './use-life-input';

const game = new CircuitSimulation();
const editor = new LifeEditor(game);

const Page = styled.main`
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    background: #eceeef;
    color: #111;

    canvas { display: block; width: 100%; height: 100%; touch-action: none; }
`;

export default function LifePage() {
    const [, refresh] = useReducer(value => value + 1, 0);
    const { surface, camera, gesture, getCell, stopGesture, handlers } = useLifeInput(game, editor, refresh);

    React.useEffect(() => {
        const timer = window.setInterval(() => {
            if (game.running && game.blocks.length) {
                refresh();
            }
        }, 150);

        return () => {
            window.clearInterval(timer);
        };
    }, []);

    const updateControls = () => {
        stopGesture();

        if (game.running) {
            editor.clearSelection();
        } else if (editor.pasting) {
            surface.current?.querySelector('canvas')?.focus();
        }

        refresh();
    };

    const render = React.useCallback((context: CanvasRenderingContext2D, delta: number) => {
        game.advance(delta);

        const { clientWidth: width, clientHeight: height } = context.canvas;

        context.fillStyle = '#eceeef';
        context.fillRect(0, 0, width, height);
        context.fillStyle = '#111';

        for (const cell of game.cells) {
            const [x, y] = cell.split(',').map(Number);
            const px = Math.round(camera.current.x) + x * CELL_SIZE;
            const py = Math.round(camera.current.y) + y * CELL_SIZE;

            if (px < width && py < height && px + CELL_SIZE > 0 && py + CELL_SIZE > 0) {
                context.fillRect(px, py, CELL_SIZE, CELL_SIZE);
            }
        }

        const { hover, space } = gesture.current;
        const cell = hover ? getCell(hover.x, hover.y) : null;

        renderCircuit(context, game, editor, camera.current, cell, space);

        if (game.running) {
            return;
        }

        let region = editor.selection;

        if (hover && !space) {
            const cell = getCell(hover.x, hover.y);

            if (editor.placement) {
                const { width, height, cells } = editor.placement;

                region = { ...cell, width, height };
                context.fillStyle = 'rgba(0, 0, 0, 0.4)';

                for (const [dx, dy] of cells) {
                    const x = Math.round(camera.current.x) + (cell.x + dx) * CELL_SIZE;
                    const y = Math.round(camera.current.y) + (cell.y + dy) * CELL_SIZE;

                    context.fillRect(x, y, CELL_SIZE, CELL_SIZE);
                }
            } else {
                context.fillStyle = editor.tool === 'eraser' ? 'rgba(255, 255, 255, 0.65)' : 'rgba(0, 0, 0, 0.25)';
                context.strokeStyle = '#777';
                context.lineWidth = 1;

                for (const [dx, dy] of editor.pattern) {
                    const x = Math.round(camera.current.x) + (cell.x + dx) * CELL_SIZE;
                    const y = Math.round(camera.current.y) + (cell.y + dy) * CELL_SIZE;

                    context.fillRect(x, y, CELL_SIZE, CELL_SIZE);
                    context.strokeRect(x + 0.5, y + 0.5, CELL_SIZE - 1, CELL_SIZE - 1);
                }
            }
        }

        if (region) {
            const x = Math.round(camera.current.x) + region.x * CELL_SIZE;
            const y = Math.round(camera.current.y) + region.y * CELL_SIZE;
            const width = region.width * CELL_SIZE;
            const height = region.height * CELL_SIZE;

            context.fillStyle = 'rgba(0, 0, 0, 0.06)';
            context.fillRect(x, y, width, height);
            context.strokeStyle = '#111';
            context.lineWidth = 1;
            context.setLineDash([5, 4]);
            context.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
            context.setLineDash([]);
        }
    }, [camera, gesture, getCell]);

    return (
        <Page
            ref={surface}
            aria-label="Игра «Жизнь»"
            {...handlers}
        >
            <Helmet>
                <title>Игра «Жизнь» · Конструктор Game of Life</title>
                <meta name="description" content="Пушка Госпера в игре Конвея «Жизнь» на бесконечном поле." />
            </Helmet>

            <Canvas render={render} />

            <LifeControls game={game} editor={editor} onChange={updateControls} />
            <CircuitControls game={game} editor={editor} onChange={updateControls} />
        </Page>
    );
}
