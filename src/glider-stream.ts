/**
 * Назначение: фазы настоящего глайдера, выпуск и проверка его движения.
 * Импорты: GameOfLife строит четыре фазы; life-geometry.ts поворачивает клетки.
 * Экспорты: gliderCells, isGlider, isolated для симуляции специальных блоков.
 */
import GameOfLife from './game-of-life';
import { Direction, Point, rotate } from './life-geometry';

const glider = new GameOfLife({
    width: 3,
    height: 3,
    cells: [[0, -1], [1, 0], [-1, 1], [0, 1], [1, 1]],
});
const PHASES = Array.from({ length: 4 }, () => {
    const cells = [...glider.cells].map((cell) => {
        const [x, y] = cell.split(',').map(Number);

        return { x, y };
    });

    glider.step();

    return cells;
});

export function gliderCells(at: Point, direction: Direction, phase = 0): Point[] {
    return PHASES[phase].map((cell) => {
        const { x, y } = rotate(cell, direction);

        return { x: at.x + x, y: at.y + y };
    });
}

export function isolated(cells: Set<string>, points: Point[], occupied = true) {
    const expected = new Set(points.map(({ x, y }) => `${x},${y}`));
    const minX = Math.min(...points.map((point) => point.x)) - 1;
    const maxX = Math.max(...points.map((point) => point.x)) + 1;
    const minY = Math.min(...points.map((point) => point.y)) - 1;
    const maxY = Math.max(...points.map((point) => point.y)) + 1;

    for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
            const key = `${x},${y}`;

            if (cells.has(key) !== (occupied && expected.has(key))) {
                return false;
            }
        }
    }

    return true;
}

const SHAPES = new Set(
    ([0, 1, 2, 3] as Direction[]).flatMap((direction) => (
        PHASES.map((_, phase) => signature(gliderCells({ x: 0, y: 0 }, direction, phase)))
    ))
);

function signature(points: Point[]) {
    const minX = Math.min(...points.map((point) => point.x));
    const minY = Math.min(...points.map((point) => point.y));

    return points.map(({ x, y }) => `${x - minX},${y - minY}`).sort().join(';');
}

export function isGlider(points: Point[]) {
    return points.length === 5 && SHAPES.has(signature(points));
}
