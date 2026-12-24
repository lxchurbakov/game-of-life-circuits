/**
 * Назначение: настройки выбранного блока, живая история и результат измерения.
 * Импорты: CircuitSimulation и LifeEditor хранят состояние; circuit-blocks.ts
 * задаёт подписи; life-measurement.ts рассчитывает время касания круга;
 * ControlSurface оформляет React-панель.
 * Экспорт: CircuitControls для life-page.tsx. Изменения разрешены на паузе.
 */
import React from 'react';
import styled from 'styled-components';
import CircuitSimulation from './circuit-simulation';
import LifeEditor from './life-editor';
import { BLOCK_NAMES, SourceSettings } from './circuit-blocks';
import ControlSurface from './control-surface';
import receiverOffset from './life-measurement';

const Inspector = styled(ControlSurface)`
    position: absolute;
    top: 12px;
    right: 12px;
    width: min(340px, calc(100vw - 24px));
    max-height: calc(55vh - 28px);
    overflow-y: auto;
    background: rgba(255, 255, 255, 0.96);
    padding: 12px;
    border-radius: 8px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 8px;

    form, section { display: flex; flex-direction: column; gap: 8px; }
    [role="status"] { font-size: 13px; }
    h2 { margin: 0; font-size: 16px; }
    input[type="number"] { width: 100px; }
    input[name="bits"] { width: 100%; box-sizing: border-box; }
`;

type Props = { game: CircuitSimulation; editor: LifeEditor; onChange: () => void };
const DIRECTIONS = ['↘', '↙', '↖', '↗'];

export default function CircuitControls({ game, editor, onChange }: Props) {
    const block = editor.block;
    const settings = block?.pending ?? block?.settings;
    const distance = editor.distance;
    const offset = receiverOffset(editor.measurement, game.blocks, block);
    const history = block && game.history(block);
    const changeSource = (patch: Partial<SourceSettings>) => {
        if (block && settings) {
            game.configureSource(block, { ...settings, ...patch });
            onChange();
        }
    };
    const saveBits = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        changeSource({ bits: String(new FormData(event.currentTarget).get('bits')) });
    };
    const saveOffset = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (block) {
            const offset = Number(new FormData(event.currentTarget).get('offset'));

            game.configureDestination(block, offset);
            onChange();
        }
    };

    if (!block && !editor.measurement.length && !editor.message && !editor.placement?.note && !game.blocks.length) {
        return null;
    }

    return (
        <Inspector aria-label="Настройки схемы">
            {editor.placement?.note && <p>{editor.placement.note}</p>}
            {game.blocks.length > 0 && (
                <div role="group" aria-label="Блоки на поле">
                    {game.blocks.map((item) => (
                        <button
                            key={item.id}
                            aria-pressed={block === item}
                            onClick={() => {
                                editor.clearSelection();
                                editor.selectedBlock = item.id;
                                onChange();
                            }}
                        >
                            {BLOCK_NAMES[item.kind]} #{item.id}
                        </button>
                    ))}
                </div>
            )}
            {block && settings && (
                <section key={block.id}>
                    <h2>{BLOCK_NAMES[block.kind]} #{block.id} {block.kind === 'source' ? DIRECTIONS[block.direction] : ''}</h2>
                    <p>Поколение {game.generation}</p>
                    <div role="group" aria-label="Положение блока">
                        <button
                            disabled={game.running}
                            onClick={() => {
                                editor.moveBlock();
                                onChange();
                            }}
                        >
                            Переместить
                        </button>
                        {block.kind === 'source' && (
                            <button
                                disabled={game.running}
                                onClick={() => {
                                    game.rotateBlock(block);
                                    onChange();
                                }}
                            >
                                Повернуть
                            </button>
                        )}
                        <button
                            disabled={game.running}
                            onClick={() => {
                                editor.deleteSelection();
                                onChange();
                            }}
                        >
                            Удалить блок
                        </button>
                        <button
                            onClick={() => {
                                editor.selectedBlock = null;
                                onChange();
                            }}
                        >
                            Закрыть
                        </button>
                    </div>
                    {block.kind === 'source' && (
                        <>
                            <fieldset disabled={game.running} aria-label="Режим источника">
                                {([['on', 'Включён'], ['off', 'Выключен'], ['pattern', 'По шаблону']] as const).map(([mode, label]) => (
                                    <button key={mode} aria-pressed={settings.mode === mode} onClick={() => changeSource({ mode })}>
                                        {label}
                                    </button>
                                ))}
                            </fieldset>
                            <fieldset disabled={game.running} aria-label="Интервал источника">
                                {[30, 60].map((period: 30 | 60) => (
                                    <button key={period} aria-pressed={settings.period === period} onClick={() => changeSource({ period })}>
                                        {period} поколений
                                    </button>
                                ))}
                            </fieldset>
                            <form onSubmit={saveBits}>
                                <label>
                                    Повторяемый шаблон 1/0
                                    <input
                                        name="bits"
                                        aria-label="Шаблон источника"
                                        defaultValue={settings.bits}
                                        pattern="[01]{1,256}"
                                        maxLength={256}
                                        required
                                        disabled={game.running}
                                    />
                                </label>
                                <button disabled={game.running}>Применить шаблон</button>
                            </form>
                            <p>1 выпускает глайдер, 0 пропускает такт. Начало: {block.start}.</p>
                            {block.pending && <p>Настройки вступят в силу с поколения {block.pending.at}.</p>}
                        </>
                    )}
                    {block.kind === 'destination' && (
                        <>
                            <form onSubmit={saveOffset}>
                                <label>
                                    Начало отсчёта
                                    <input
                                        key={block.offset}
                                        name="offset"
                                        type="number"
                                        min="0"
                                        step="1"
                                        max={Number.MAX_SAFE_INTEGER}
                                        defaultValue={block.offset}
                                        required
                                        disabled={game.running}
                                    />
                                </label>
                                <button disabled={game.running}>Выровнять историю</button>
                            </form>
                            <p>Поглощает глайдеры с любой стороны круга. Внутри показаны последние 10 тактов.</p>
                            <p>История по 30 поколений · со слота {history?.first}</p>
                            <code aria-label="История приёмника">{history?.text}</code>
                            <p>0 — нет, 1 — один, ! — несколько, · — текущий такт.</p>
                            <p>Приходы: {block.arrivals.slice(-16).join(', ') || 'пока нет'}</p>
                        </>
                    )}
                    {block.status && <p role="status">{block.status}</p>}
                    {game.running && <p>Поставьте на паузу, чтобы изменить блок.</p>}
                </section>
            )}
            {editor.measurement.length > 0 && (
                <section aria-label="Измерение расстояния">
                    <h2>Линейка</h2>
                    <p>Δx {distance.dx}, Δy {distance.dy} · {distance.length.toFixed(1)} клетки</p>
                    <p>{distance.diagonal ? `${distance.generations} поколений · ${Math.floor(distance.generations / 30)} тактов + ${distance.generations % 30}` : 'Есть участок вне диагонали глайдера. Время не определено.'}</p>
                    <p>Перетащите между клетками или портами. Shift продолжает маршрут. Время указано для свободного полёта; задержку клеточного отражателя измеряйте по приходам.</p>
                    {offset !== null && <p>Первое касание круга: поколение {offset}, если путь свободен.</p>}
                    {block?.kind === 'destination' && (
                        <button
                            disabled={game.running || offset === null}
                            onClick={() => {
                                if (offset !== null) {
                                    game.configureDestination(block, offset);
                                }
                                onChange();
                            }}
                        >
                            Учесть касание границы приёмника
                        </button>
                    )}
                    <button
                        onClick={() => {
                            editor.measurement = [];
                            onChange();
                        }}
                    >
                        Убрать измерение
                    </button>
                </section>
            )}
            {editor.message && <p role="status">{editor.message}</p>}
        </Inspector>
    );
}
