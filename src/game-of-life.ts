/**
 * Назначение: бесконечное поле игры «Жизнь», пушка Госпера и смена поколений.
 * Импорты: GOSPER_GUN из life-patterns.ts для начального поля;
 * для клеток и соседей используются встроенные Set и Map.
 * Экспорт по умолчанию: GameOfLife. life-page.tsx создаёт экземпляр, читает
 * cells и вызывает advance; life-editor.ts использует тип, running и setCell;
 * life-controls.tsx использует тип, running, speed, togglePause, step и setSpeed.
 * use-life-input.ts читает running для обработки ввода.
 * Класс хранит клетки, паузу и скорость, предоставляет reset для сброса.
 */
import { GOSPER_GUN } from './life-patterns';

export default class GameOfLife {
    public cells = new Set<string>();
    public running = true;
    public speed = 1;
    private elapsed = 0;

    constructor() {
        this.reset();
    }

    reset() {
        this.cells = new Set(GOSPER_GUN.cells.map(([x, y]) => `${x},${y}`));
        this.elapsed = 0;
        this.running = true;
    }

    togglePause() {
        this.running = !this.running;
        this.elapsed = 0;
    }

    setSpeed(speed: number) {
        this.speed = speed;
        this.elapsed = 0;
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

    advance(delta: number) {
        if (!this.running) {
            return;
        }

        const interval = 160 / this.speed;

        this.elapsed = Math.min(this.elapsed + Math.min(delta, 100), interval * 10);

        while (this.elapsed >= interval) {
            this.step();
            this.elapsed -= interval;
        }
    }
}
