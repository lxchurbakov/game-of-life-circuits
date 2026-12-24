/**
 * Назначение: настоящие клеточные отражатели Snark, поворачивающие поток на 90°.
 * Импорты: отсутствуют. Все клетки живут по B3/S23, без программного выпуска.
 * Экспорт: REFLECTORS для каталога life-patterns.ts.
 * Основа: Mike Playle, 2013; спокойная фаза верхнего отражателя из схемы Golly.
 * Источник: github.com/AlephAlpha/golly, Patterns/Life/Guns/p59-gun-with-Snark-reflectors.rle.
 */
const REFLECTOR_ROWS = [
    [6, 7, 11, 12],
    [6, 7, 10, 12, 13, 14],
    [10, 15],
    [6, 7, 8, 9, 11, 12, 15],
    [6, 9, 11, 13, 15, 16],
    [9, 11, 13, 15],
    [10, 11, 13, 15],
    [14],
    [],
    [0, 1],
    [1, 9, 10],
    [1, 3, 9, 10],
    [2, 3],
    [],
    [],
    [],
    [],
    [],
    [],
    [12, 13],
    [12],
    [13, 14, 15],
    [15],
];
const SNARK_CELLS: [number, number][] = REFLECTOR_ROWS.flatMap((xs, y) => xs.map((x): [number, number] => [x, y]));

const REFLECTOR_NOTE = 'Snark — живые клетки. Направьте поток по метке входа; оставьте выход свободным. Используйте интервал 60 или шаблон 100 при интервале 30.';

export const REFLECTORS = [
    {
        name: 'Поворот вправо (Snark)', width: 17, height: 23,
        cells: SNARK_CELLS, note: REFLECTOR_NOTE,
        guides: [
            { at: { x: -4, y: 28 }, direction: 3 as const, label: 'вход' },
            { at: { x: 25, y: 23 }, direction: 0 as const, label: 'выход' },
        ],
    },
    {
        name: 'Поворот влево (Snark)', width: 17, height: 23, note: REFLECTOR_NOTE,
        cells: SNARK_CELLS.map(([x, y]): [number, number] => [16 - x, y]),
        guides: [
            { at: { x: 20, y: 29 }, direction: 2 as const, label: 'вход' },
            { at: { x: -8, y: 23 }, direction: 1 as const, label: 'выход' },
        ],
    },
];
