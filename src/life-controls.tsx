import React from 'react';
import styled from 'styled-components';
import GameOfLife from './game-of-life';
import LifeEditor from './life-editor';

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
    button { font: inherit; padding: 8px 10px; cursor: pointer; }
    button:disabled { cursor: default; }
    button[aria-pressed="true"] { background: #111; color: #fff; border-color: #111; }
    fieldset {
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
    label { display: flex; align-items: center; gap: 6px; }
    select { font: inherit; padding: 8px; }
`;

type Props = {
    game: GameOfLife;
    editor: LifeEditor;
    onChange: () => void;
};

export default function LifeControls({ game, editor, onChange }: Props) {
    return (
        <Panels>
            <nav aria-label="Рисование">
                <fieldset disabled={game.running} aria-label="Рисование на паузе">
                    {([
                        ['pen', 'Карандаш'],
                        ['brush', 'Кисть'],
                        ['eraser', 'Ластик'],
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

                    {editor.tool !== 'pen' && (
                        <label>
                            {editor.tool === 'brush' ? 'Размер' : 'Радиус'}
                            <select
                                value={editor.tool === 'brush' ? editor.brushSize : editor.eraserRadius}
                                onChange={(event) => {
                                    editor.setSize(Number(event.target.value));
                                    onChange();
                                }}
                            >
                                {(editor.tool === 'brush' ? [3, 5, 9] : Array.from({ length: 11 }, (_, i) => i)).map((size) => (
                                    <option key={size} value={size}>
                                        {editor.tool === 'brush' ? `${size}×${size}` : size}
                                    </option>
                                ))}
                            </select>
                        </label>
                    )}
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
