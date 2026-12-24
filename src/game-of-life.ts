export default class GameOfLife {
    public cells = new Set<string>();
    public running = true;
    public speed = 1;
    private elapsed = 0;

    constructor() {
        this.reset();
    }

    reset() {
        const gun = [
            [24], [22, 24], [12, 13, 20, 21, 34, 35], [11, 15, 20, 21, 34, 35],
            [0, 1, 10, 16, 20, 21], [0, 1, 10, 14, 16, 17, 22, 24],
            [10, 16, 24], [11, 15], [12, 13],
        ];

        this.cells = new Set(gun.flatMap((xs, y) => xs.map(x => `${x},${y}`)));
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
