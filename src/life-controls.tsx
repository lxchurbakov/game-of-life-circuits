/**
 * Назначение: нижние панели готовых фигур, редактирования и симуляции.
 * Импорты: React для JSX, styled для стилей; GameOfLife и LifeEditor
 * из game-of-life.ts и life-editor.ts задают типы переданных экземпляров.
 * PATTERNS из life-patterns.ts задаёт кнопки каталога; они вызывают startPaste.
 * Вызывает методы игры и редактора, затем onChange для обновления страницы.
 * Экспорт по умолчанию: LifeControls для life-page.tsx с game, editor и onChange.
 * Размеры выбираются кнопками; редактирование доступно только на паузе.
 */
import React from 'react';
import styled from 'styled-components';
import GameOfLife from './game-of-life';
import LifeEditor from './life-editor';
import { PATTERNS } from './life-patterns';

const Panels = styled.div`
    position: absolute;
    bottom: max(16px, env(safe-area-inset-bottom));
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    width: max-content;
    max-width: calc(100vw - 24px);
    cursor: auto;

    nav {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 6px;
        max-width: 100%;
        padding: 10px;
        background: rgba(255, 255, 255, 0.96);
        border: 1px solid #bbb;
        border-radius: 8px;
    }
    button {
        font: inherit;
        padding: 8px 10px;
        border: 0;
        border-radius: 6px;
        background: #eee;
        color: #111;
        cursor: pointer;
    }
    button:disabled { opacity: 0.4; cursor: default; }
    button:hover:enabled { background: #ddd; }
    button[aria-pressed="true"], button[aria-pressed="true"]:hover { background: #111; color: #fff; }
    button:focus-visible { outline: 2px solid #555; outline-offset: 2px; }
    fieldset, [role="group"] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-width: 0;
        margin: 0;
        padding: 0;
        border: 0;
    }
`;

type Props = {
    game: GameOfLife;
    editor: LifeEditor;
    onChange: () => void;
};

export default function LifeControls({ game, editor, onChange }: Props) {
    return (
        <Panels>
            <nav aria-label="Компоненты">
                <fieldset disabled={game.running} aria-label="Готовые фигуры на паузе">
                    {PATTERNS.map((pattern) => (
                        <button
                            key={pattern.name}
                            aria-pressed={editor.placement === pattern}
                            onClick={() => {
                                editor.startPaste(pattern);
                                onChange();
                            }}
                        >
                            {pattern.name}
                        </button>
                    ))}
                </fieldset>
            </nav>

            <nav aria-label="Редактирование">
                <fieldset disabled={game.running} aria-label="Редактирование на паузе">
                    {([
                        ['pen', 'Карандаш'],
                        ['brush', 'Кисть'],
                        ['eraser', 'Ластик'],
                        ['select', 'Выделение'],
                    ] as const).map(([tool, label]) => (
                        <button
                            key={tool}
                            aria-pressed={editor.tool === tool}
                            onClick={() => {
                                editor.setTool(tool);
                                onChange();
                            }}
                        >
                            {label}
                        </button>
                    ))}

                    {(editor.tool === 'brush' || editor.tool === 'eraser') && (
                        <div role="group" aria-label={editor.tool === 'brush' ? 'Размер кисти' : 'Радиус ластика'}>
                            <span>{editor.tool === 'brush' ? 'Размер' : 'Радиус'}</span>

                            {(editor.tool === 'brush' ? [3, 5, 9] : [0, 1, 2, 5, 10]).map((size) => (
                                <button
                                    key={size}
                                    aria-pressed={(editor.tool === 'brush' ? editor.brushSize : editor.eraserRadius) === size}
                                    onClick={() => {
                                        editor.setSize(size);
                                        onChange();
                                    }}
                                >
                                    {editor.tool === 'brush' ? `${size}×${size}` : size}
                                </button>
                            ))}
                        </div>
                    )}

                    {([
                        ['Копировать', !editor.selection, () => editor.copy()],
                        ['Вставить', !editor.clipboard, () => editor.startPaste()],
                        ['Удалить', !editor.selection, () => editor.deleteSelection()],
                    ] as const).map(([label, disabled, action]) => (
                        <button
                            key={label}
                            disabled={disabled}
                            onClick={() => {
                                action();
                                onChange();
                            }}
                        >
                            {label}
                        </button>
                    ))}
                </fieldset>
            </nav>

            <nav aria-label="Управление симуляцией">
                <button
                    onClick={() => {
                        game.togglePause();
                        onChange();
                    }}
                >
                    {game.running ? 'Пауза' : 'Запустить'}
                </button>

                <button
                    disabled={game.running}
                    onClick={() => {
                        game.step();
                        onChange();
                    }}
                >
                    Шаг
                </button>

                {[1, 2, 5, 10, 50].map((speed) => (
                    <button
                        key={speed}
                        aria-pressed={game.speed === speed}
                        aria-label={`Скорость ${speed}×`}
                        onClick={() => {
                            game.setSpeed(speed);
                            onChange();
                        }}
                    >
                        {speed}×
                    </button>
                ))}
            </nav>
        </Panels>
    );
}
