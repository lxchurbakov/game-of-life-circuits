/**
 * Назначение: данные источников и круглых приёмников, их форма и точки привязки.
 * Импорты: life-geometry.ts задаёт координаты; GOSPER_GUN задаёт силуэт источника.
 * Экспорты: типы, bodyCells, occupies, bounds и port для схемы, редактора и canvas.
 */
import { Direction, Point, Region, rotate } from './life-geometry';
import { GOSPER_GUN } from './life-patterns';

export const RECEIVER_RADIUS = 5;
export const BLOCK_NAMES = { source: 'Источник', destination: 'Приёмник' };
export type BlockKind = keyof typeof BLOCK_NAMES;
export type SourceSettings = { mode: 'on' | 'off' | 'pattern'; period: 30 | 60; bits: string };
export type BlockShape = Point & { kind: BlockKind; direction: Direction };
export type CircuitBlock = BlockShape & {
    id: number;
    start: number;
    settings: SourceSettings;
    pending: (SourceSettings & { at: number }) | null;
    offset: number;
    arrivals: number[];
    status: string;
};

export function bodyCells(block: BlockShape): Point[] {
    return GOSPER_GUN.cells.map(([x, y]) => {
        const point = rotate({ x: x - 18, y: y - 4 }, block.direction);

        return { x: block.x + point.x, y: block.y + point.y };
    });
}

export function occupies(block: BlockShape, point: Point) {
    if (block.kind === 'destination') {
        return Math.hypot(point.x - block.x, point.y - block.y) <= RECEIVER_RADIUS;
    }

    return bodyCells(block).some((cell) => Math.abs(cell.x - point.x) <= 1 && Math.abs(cell.y - point.y) <= 1);
}

export function bounds(block: BlockShape): Region {
    if (block.kind === 'destination') {
        return { x: block.x - RECEIVER_RADIUS, y: block.y - RECEIVER_RADIUS, width: 11, height: 11 };
    }

    const points = bodyCells(block);
    const x = Math.min(...points.map((point) => point.x)) - 1;
    const y = Math.min(...points.map((point) => point.y)) - 1;

    return {
        x, y,
        width: Math.max(...points.map((point) => point.x)) - x + 2,
        height: Math.max(...points.map((point) => point.y)) - y + 2,
    };
}

export function port(block: BlockShape): Point {
    if (block.kind === 'destination') {
        return { x: block.x, y: block.y };
    }

    const delta = rotate({ x: 8, y: 9 }, block.direction);

    return { x: block.x + delta.x, y: block.y + delta.y };
}
