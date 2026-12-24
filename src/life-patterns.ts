/**
 * Назначение: готовые фигуры игры «Жизнь», их названия, размеры и живые клетки.
 * Импорты: REFLECTORS из life-reflectors.ts добавляет настоящие отражатели Snark.
 * Экспорты: Pattern задаёт формат для буфера и размещения в life-editor.ts;
 * PATTERNS наполняет каталог в life-controls.tsx; GOSPER_GUN используется
 * при сбросе игры в game-of-life.ts и настройке камеры в use-life-input.ts.
 */
import { Direction, Point } from './life-geometry';
import { REFLECTORS } from './life-reflectors';

export type PatternGuide = { at: Point; direction: Direction; label: string };
export type Pattern = {
    width: number;
    height: number;
    cells: [number, number][];
    note?: string;
    guides?: PatternGuide[];
};

function pattern(name: string, rows: number[][]) {
    const cells = rows.flatMap((xs, y) => xs.map((x): [number, number] => [x, y]));

    return { name, width: Math.max(...rows.flat()) + 1, height: rows.length, cells };
}

export const GOSPER_GUN = pattern('Пушка Госпера', [
    [24], [22, 24], [12, 13, 20, 21, 34, 35], [11, 15, 20, 21, 34, 35],
    [0, 1, 10, 16, 20, 21], [0, 1, 10, 14, 16, 17, 22, 24],
    [10, 16, 24], [11, 15], [12, 13],
]);

export const PATTERNS: (Pattern & { name: string })[] = [
    ...REFLECTORS,
    pattern('Глайдер', [[1], [2], [0, 1, 2]]),
    GOSPER_GUN,
    pattern('Лёгкий корабль', [[1, 4], [0], [0, 4], [0, 1, 2, 3]]),
    pattern('Мигалка', [[0, 1, 2]]),
    pattern('Пульсар', [
        [2, 3, 4, 8, 9, 10], [],
        [0, 5, 7, 12], [0, 5, 7, 12], [0, 5, 7, 12],
        [2, 3, 4, 8, 9, 10], [], [2, 3, 4, 8, 9, 10],
        [0, 5, 7, 12], [0, 5, 7, 12], [0, 5, 7, 12], [],
        [2, 3, 4, 8, 9, 10],
    ]),
    pattern('Блок', [[0, 1], [0, 1]]),
    pattern('Поглотитель', [[0, 1], [0, 2], [2], [2, 3]]),
];
