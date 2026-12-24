/**
 * Назначение: бесконечное поле и один шаг по правилам Конвея.
 * Импорты: Pattern и GOSPER_GUN из life-patterns.ts задают начальные клетки.
 * Экспорт: GameOfLife для circuit-simulation.ts и построения фаз глайдера.
 * Не знает о времени, инструментах, специальных блоках, React и canvas.
 */
import { GOSPER_GUN, Pattern } from './life-patterns';

export default class GameOfLife {
    public cells = new Set<string>();

    constructor(pattern: Pattern = GOSPER_GUN) {
        this.cells = new Set(pattern.cells.map(([x, y]) => `${x},${y}`));
    }

    setCell(x: number, y: number, alive: boolean) {
        const key = `${x},${y}`;

        if (alive) {
            this.cells.add(key);
        } else {
            this.cells.delete(key);
        }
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

}
