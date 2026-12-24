/**
 * Назначение: координаты клеток, прямоугольники и четвертьобороты.
 * Импорты: отсутствуют.
 * Экспорты: Point, Region, Direction и функции для схемы, редактора и отрисовки.
 */
export const CELL_SIZE = 10;

export type Point = { x: number; y: number };
export type Region = Point & { width: number; height: number };
export type Direction = 0 | 1 | 2 | 3;

export function rotate(point: Point, direction: number): Point {
    const turns = ((direction % 4) + 4) % 4;
    let { x, y } = point;

    for (let i = 0; i < turns; i++) {
        [x, y] = [-y, x];
    }

    return { x, y };
}

export function overlaps(a: Region, b: Region) {
    return a.x < b.x + b.width && a.x + a.width > b.x &&
        a.y < b.y + b.height && a.y + a.height > b.y;
}
