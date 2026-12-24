import React, { useEffect, useReducer, useRef } from 'react';
import { Helmet } from 'react-helmet';
import styled from 'styled-components';
import Canvas from './canvas';
import GameOfLife from './game-of-life';
import LifeControls from './life-controls';
import LifeEditor from './life-editor';

const CELL_SIZE = 10;
const game = new GameOfLife();
const editor = new LifeEditor(game);

const Page = styled.main`
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    background: #fff;
    color: #111;

    canvas { display: block; width: 100%; height: 100%; touch-action: none; }
`;

export default function LifePage() {
    const surface = useRef<HTMLElement>(null);
    const camera = useRef({ x: 0, y: 0 });
    const gesture = useRef({
        space: false,
        pointer: null as { id: number; mode: 'pan' | 'draw'; x: number; y: number } | null,
        hover: null as { x: number; y: number } | null,
    });

    const [, refresh] = useReducer(value => value + 1, 0);

    const stopGesture = () => {
        const pointer = gesture.current.pointer;

        gesture.current.pointer = null;

        if (pointer && surface.current?.hasPointerCapture(pointer.id)) {
            surface.current.releasePointerCapture(pointer.id);
        }

        if (surface.current) {
            surface.current.style.cursor = gesture.current.space ? 'grab' : '';
        }
    };

    useEffect(() => {
        camera.current = {
            x: Math.round((window.innerWidth - 36 * CELL_SIZE) / 2),
            y: Math.round((window.innerHeight - 9 * CELL_SIZE) / 3),
        };

        const element = surface.current!;

        const key = (event: KeyboardEvent) => {
            if (event.code !== 'Space') {
                return;
            }

            if (
                event.type === 'keydown' &&
                event.target instanceof HTMLElement &&
                event.target.closest('button, a, input, select, textarea')
            ) {
                return;
            }

            event.preventDefault();

            if (event.repeat) {
                return;
            }

            gesture.current.space = event.type === 'keydown';

            stopGesture();
        };

        const blur = () => {
            gesture.current.space = false;
            gesture.current.hover = null;

            stopGesture();
        };

        const wheel = (event: WheelEvent) => {
            if (!(event.target instanceof HTMLCanvasElement) || event.ctrlKey) {
                return;
            }

            event.preventDefault();

            stopGesture();

            gesture.current.hover = { x: event.clientX, y: event.clientY };

            const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;

            camera.current.x -= event.deltaX * unit;
            camera.current.y -= event.deltaY * unit;
        };

        element.addEventListener('wheel', wheel, { passive: false });
        window.addEventListener('keydown', key);
        window.addEventListener('keyup', key);
        window.addEventListener('blur', blur);

        return () => {
            element.removeEventListener('wheel', wheel);
            window.removeEventListener('keydown', key);
            window.removeEventListener('keyup', key);
            window.removeEventListener('blur', blur);
        };
    }, []);

    const getCell = React.useCallback((x: number, y: number) => {
        const bounds = surface.current!.getBoundingClientRect();

        return {
            x: Math.floor((x - bounds.left - Math.round(camera.current.x)) / CELL_SIZE),
            y: Math.floor((y - bounds.top - Math.round(camera.current.y)) / CELL_SIZE),
        };
    }, []);

    const pointerDown = (event: React.PointerEvent<HTMLElement>) => {
        if (
            event.button !== 0 ||
            gesture.current.pointer ||
            !(event.target instanceof HTMLCanvasElement) ||
            (!gesture.current.space && game.running)
        ) {
            return;
        }

        event.preventDefault();
        event.target.focus();

        gesture.current.hover = { x: event.clientX, y: event.clientY };
        gesture.current.pointer = {
            id: event.pointerId,
            mode: gesture.current.space ? 'pan' : 'draw',
            x: event.clientX,
            y: event.clientY,
        };

        event.currentTarget.setPointerCapture(event.pointerId);

        if (gesture.current.space) {
            event.currentTarget.style.cursor = 'grabbing';
        } else {
            const cell = getCell(event.clientX, event.clientY);

            editor.paint(cell.x, cell.y);
        }
    };

    const pointerMove = (event: React.PointerEvent<HTMLElement>) => {
        const pointer = gesture.current.pointer;

        if (pointer && pointer.id !== event.pointerId) {
            return;
        }

        gesture.current.hover = event.target instanceof HTMLCanvasElement || pointer
            ? { x: event.clientX, y: event.clientY }
            : null;

        if (!pointer) {
            return;
        }

        if (pointer.mode === 'pan') {
            camera.current.x += event.clientX - pointer.x;
            camera.current.y += event.clientY - pointer.y;
        } else {
            const from = getCell(pointer.x, pointer.y);
            const to = getCell(event.clientX, event.clientY);

            editor.paint(to.x, to.y, from.x, from.y);
        }

        pointer.x = event.clientX;
        pointer.y = event.clientY;
    };

    const updateControls = () => {
        stopGesture();
        refresh();
    };

    const render = React.useCallback((context: CanvasRenderingContext2D, delta: number) => {
        game.advance(delta);

        const { clientWidth: width, clientHeight: height } = context.canvas;

        context.fillStyle = '#fff';
        context.fillRect(0, 0, width, height);
        context.fillStyle = '#111';

        for (const cell of game.cells) {
            const [x, y] = cell.split(',').map(Number);
            const px = Math.round(camera.current.x + x * CELL_SIZE);
            const py = Math.round(camera.current.y + y * CELL_SIZE);

            if (px < width && py < height && px + CELL_SIZE > 0 && py + CELL_SIZE > 0) {
                context.fillRect(px, py, CELL_SIZE, CELL_SIZE);
            }
        }

        const { hover, space } = gesture.current;

        if (!game.running && !space && hover) {
            const cell = getCell(hover.x, hover.y);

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
    }, [getCell]);

    return (
        <Page
            ref={surface}
            aria-label="Игра «Жизнь»"
            onPointerDown={pointerDown}
            onPointerMove={pointerMove}
            onPointerUp={(event) => {
                if (gesture.current.pointer?.id === event.pointerId) {
                    stopGesture();
                }
            }}
            onPointerCancel={stopGesture}
            onLostPointerCapture={stopGesture}
            onPointerLeave={() => {
                gesture.current.hover = null;
            }}
        >
            <Helmet>
                <title>Игра «Жизнь» · Конструктор Game of Life</title>
                <meta name="description" content="Пушка Госпера в игре Конвея «Жизнь» на бесконечном поле." />
            </Helmet>

            <Canvas render={render} />

            <LifeControls game={game} editor={editor} onChange={updateControls} />
        </Page>
    );
}
