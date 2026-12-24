/**
 * Назначение: камера, жесты рисования и выделения, клавиши и прокрутка поля.
 * Импорты: React для ссылок и эффектов; CircuitSimulation, LifeEditor и Point
 * как типы из circuit-simulation.ts и life-editor.ts. Вызывает методы редактора.
 * GOSPER_GUN из life-patterns.ts задаёт размеры для начального положения камеры.
 * Экспорт по умолчанию: useLifeInput для life-page.tsx. Возвращает ссылки,
 * перевод координат и обработчики; снимает слушателей при размонтировании.
 * CELL_SIZE задаёт общий размер клетки для ввода и отрисовки страницы.
 */
import React, { useCallback, useEffect, useRef } from 'react';
import CircuitSimulation from './circuit-simulation';
import LifeEditor, { Point } from './life-editor';
import { GOSPER_GUN } from './life-patterns';
import { CELL_SIZE } from './life-geometry';
export { CELL_SIZE } from './life-geometry';

type Pointer = Point & { id: number; mode: 'pan' | 'draw' | 'select' | 'measure'; start: Point };

export default function useLifeInput(game: CircuitSimulation, editor: LifeEditor, refresh: () => void) {
    const surface = useRef<HTMLElement>(null);
    const camera = useRef({ x: 0, y: 0 });
    const gesture = useRef({
        space: false,
        pointer: null as Pointer | null,
        hover: null as Point | null,
    });

    const stopGesture = useCallback(() => {
        const pointer = gesture.current.pointer;

        gesture.current.pointer = null;

        if (pointer && surface.current?.hasPointerCapture(pointer.id)) {
            surface.current.releasePointerCapture(pointer.id);
        }

        if (surface.current) {
            surface.current.style.cursor = gesture.current.space ? 'grab' : '';
        }
    }, []);

    const getCell = useCallback((x: number, y: number) => {
        const bounds = surface.current!.getBoundingClientRect();

        return {
            x: Math.floor((x - bounds.left - Math.round(camera.current.x)) / CELL_SIZE),
            y: Math.floor((y - bounds.top - Math.round(camera.current.y)) / CELL_SIZE),
        };
    }, []);

    useEffect(() => {
        camera.current = {
            x: Math.round((window.innerWidth - GOSPER_GUN.width * CELL_SIZE) / 2),
            y: Math.round((window.innerHeight - GOSPER_GUN.height * CELL_SIZE) / 3),
        };

        const element = surface.current!;

        const key = (event: KeyboardEvent) => {
            if (event.code === 'Space') {
                if (
                    event.type === 'keydown' &&
                    event.target instanceof HTMLElement &&
                    event.target.closest('button, a, input, select, textarea')
                ) {
                    return;
                }

                event.preventDefault();

                if (!event.repeat) {
                    gesture.current.space = event.type === 'keydown';
                    stopGesture();
                }

                return;
            }

            if (
                event.type !== 'keydown' ||
                event.repeat ||
                game.running ||
                !(event.target instanceof HTMLCanvasElement)
            ) {
                return;
            }

            const command = event.ctrlKey || event.metaKey;
            let action: () => void;

            if (command && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'c') {
                action = () => editor.copy();
            } else if (command && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'v') {
                action = () => editor.startPaste();
            } else if (!command && (event.key === 'Delete' || event.key === 'Backspace')) {
                action = () => editor.deleteSelection();
            } else if (event.key === 'Escape') {
                action = () => editor.cancel();
            } else {
                return;
            }

            event.preventDefault();
            stopGesture();
            action();
            refresh();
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
    }, [game, editor, refresh, stopGesture]);

    const pointerDown = (event: React.PointerEvent<HTMLElement>) => {
        if (
            event.button !== 0 ||
            gesture.current.pointer ||
            !(event.target instanceof HTMLCanvasElement) ||
            (!gesture.current.space && game.running && !game.blockAt(getCell(event.clientX, event.clientY)))
        ) {
            return;
        }

        event.preventDefault();
        event.target.focus();

        const cell = getCell(event.clientX, event.clientY);

        gesture.current.hover = { x: event.clientX, y: event.clientY };

        if (!gesture.current.space && editor.pasting) {
            if (editor.blockPlacement || editor.movingBlock) {
                editor.placeBlock(cell);
            } else {
                editor.paste(cell);
            }
            refresh();

            return;
        }

        const block = game.blockAt(cell);

        if (!gesture.current.space && block && (editor.tool !== 'measure' || game.running)) {
            editor.selectedBlock = block.id;
            editor.clearSelection();
            refresh();

            return;
        }

        if (!gesture.current.space) {
            editor.selectedBlock = null;
        }

        const mode = gesture.current.space ? 'pan' :
            editor.tool === 'measure' ? 'measure' : editor.tool === 'select' ? 'select' : 'draw';

        gesture.current.pointer = {
            id: event.pointerId,
            mode,
            start: cell,
            x: event.clientX,
            y: event.clientY,
        };
        event.currentTarget.setPointerCapture(event.pointerId);

        if (mode === 'pan') {
            event.currentTarget.style.cursor = 'grabbing';
        } else if (mode === 'measure') {
            editor.measure(cell, event.shiftKey);
            refresh();
        } else if (mode === 'select') {
            editor.select(cell, cell);
            refresh();
        } else {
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
            const to = getCell(event.clientX, event.clientY);

            if (pointer.mode === 'measure') {
                editor.extendMeasure(to);
            } else if (pointer.mode === 'select') {
                editor.select(pointer.start, to);
            } else {
                const from = getCell(pointer.x, pointer.y);

                editor.paint(to.x, to.y, from.x, from.y);
            }
        }

        pointer.x = event.clientX;
        pointer.y = event.clientY;
    };

    return {
        surface,
        camera,
        gesture,
        getCell,
        stopGesture,
        handlers: {
            onPointerDown: pointerDown,
            onPointerMove: pointerMove,
            onPointerUp: (event: React.PointerEvent<HTMLElement>) => {
                if (gesture.current.pointer?.id === event.pointerId) {
                    pointerMove(event);
                    stopGesture();
                    refresh();
                }
            },
            onPointerCancel: stopGesture,
            onLostPointerCapture: stopGesture,
            onPointerLeave: () => {
                gesture.current.hover = null;
            },
        },
    };
}
