import React, { useEffect, useReducer, useRef } from 'react';
import { Helmet } from 'react-helmet';
import styled from 'styled-components';

const CELL_SIZE = 10;

const Page = styled.main`
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    background: #fff;
    color: #111;

    canvas { display: block; width: 100%; height: 100%; touch-action: none; }
    nav {
        position: absolute;
        bottom: max(16px, env(safe-area-inset-bottom));
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 6px;
        width: max-content;
        max-width: calc(100vw - 24px);
        padding: 10px;
        background: rgba(255, 255, 255, 0.96);
        border: 1px solid #bbb;
        border-radius: 8px;
        cursor: auto;
    }
    button { font: inherit; padding: 8px 10px; cursor: pointer; }
    button:disabled { cursor: default; }
    button[aria-pressed="true"] { background: #111; color: #fff; border-color: #111; }
`;

class GameOfLife {
    public cells = new Set<string>();
    public running = true;
    public speed = 1;
    private elapsed = 0;

    constructor() {
        this.reset();
    }

    reset() {
        const gun = [
            [24], [22, 24], [12, 13, 20, 21, 34, 35], [11, 15, 20, 21, 34, 35],
            [0, 1, 10, 16, 20, 21], [0, 1, 10, 14, 16, 17, 22, 24],
            [10, 16, 24], [11, 15], [12, 13],
        ];

        this.cells = new Set(gun.flatMap((xs, y) => xs.map(x => `${x},${y}`)));
        this.elapsed = 0;
        this.running = true;
    }

    togglePause() {
        this.running = !this.running;
        this.elapsed = 0;
    }

    setSpeed(speed: number) {
        this.speed = speed;
        this.elapsed = 0;
    }

    step() {
        const neighbors = new Map<string, number>();

        for (const cell of this.cells) {
            const [x, y] = cell.split(',').map(Number);

            for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                    if (dx === 0 && dy === 0) {
                        continue;
                    }

                    const key = `${x + dx},${y + dy}`;

                    neighbors.set(key, (neighbors.get(key) ?? 0) + 1);
                }
            }
        }
        this.cells = new Set(
            [...neighbors]
                .filter(([cell, count]) => count === 3 || (count === 2 && this.cells.has(cell)))
                .map(([cell]) => cell)
        );
    }

    advance(delta: number) {
        if (!this.running) {
            return;
        }

        const interval = 160 / this.speed;

        this.elapsed = Math.min(this.elapsed + Math.min(delta, 100), interval * 10);

        while (this.elapsed >= interval) {
            this.step();
            this.elapsed -= interval;
        }
    }
}

const game = new GameOfLife();

function Canvas({ render }: { render: (context: CanvasRenderingContext2D, delta: number) => void }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const callback = useRef(render);

    useEffect(() => {
        callback.current = render;
    }, [render]);

    useEffect(() => {
        const element = canvas.current!;
        const context = element.getContext('2d');

        if (!context) {
            return;
        }

        const resize = () => {
            element.width = Math.round(element.clientWidth * window.devicePixelRatio);
            element.height = Math.round(element.clientHeight * window.devicePixelRatio);
        };

        const observer = new ResizeObserver(resize);

        observer.observe(element);

        resize();

        let frame = 0;
        let previous = performance.now();

        const draw = (now: number) => {
            context.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
            callback.current(context, now - previous);

            previous = now;
            frame = requestAnimationFrame(draw);
        };

        frame = requestAnimationFrame(draw);

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    }, []);

    return (
        <canvas ref={canvas} tabIndex={0} aria-label="Поле игры «Жизнь»">
            Ваш браузер не поддерживает canvas.
        </canvas>
    );
}

export default function LifePage() {
    const surface = useRef<HTMLElement>(null);
    const camera = useRef({ x: 0, y: 0 });
    const gesture = useRef({ space: false, pointer: null as { x: number; y: number } | null });

    const [, refresh] = useReducer(value => value + 1, 0);

    const stopPan = () => {
        gesture.current.pointer = null;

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

            stopPan();
        };

        const blur = () => {
            gesture.current.space = false; stopPan();
        };

        const wheel = (event: WheelEvent) => {
            if (!(event.target instanceof HTMLCanvasElement) || event.ctrlKey) {
                return;
            }

            event.preventDefault();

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
    }, []);

    return (
        <Page
            ref={surface}
            aria-label="Игра «Жизнь»"
            onPointerDown={(event) => {
                if (!gesture.current.space || event.button !== 0 || !(event.target instanceof HTMLCanvasElement)) {
                    return;
                }

                event.preventDefault();

                gesture.current.pointer = { x: event.clientX, y: event.clientY };

                event.currentTarget.setPointerCapture(event.pointerId);
                event.currentTarget.style.cursor = 'grabbing';
            }}
            onPointerMove={(event) => {
                const pointer = gesture.current.pointer;

                if (!pointer) {
                    return;
                }

                camera.current.x += event.clientX - pointer.x;
                camera.current.y += event.clientY - pointer.y;

                pointer.x = event.clientX;
                pointer.y = event.clientY;
            }}
            onPointerUp={stopPan}
            onPointerCancel={stopPan}
            onLostPointerCapture={stopPan}
        >
            <Helmet>
                <title>Игра «Жизнь» · Конструктор Game of Life</title>
                <meta name="description" content="Пушка Госпера в игре Конвея «Жизнь» на бесконечном поле." />
            </Helmet>

            <Canvas render={render} />

            <nav aria-label="Управление симуляцией">
                <button onClick={() => { game.togglePause(); refresh(); }}>
                    {game.running ? 'Пауза' : 'Запустить'}
                </button>

                <button disabled={game.running} onClick={() => game.step()}>
                    Шаг
                </button>

                {[1, 2, 5, 10, 50].map((speed) => (
                    <button
                        key={speed}
                        aria-pressed={game.speed === speed}
                        aria-label={`Скорость ${speed}×`}
                        onClick={() => {
                            game.setSpeed(speed);
                            refresh();
                        }}>
                            {speed}×
                        </button>
                ))}
            </nav>
        </Page>
    );
}
