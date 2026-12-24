/**
 * Назначение: общий такт схемы, источники и история приёмников.
 * Импорты: GameOfLife считает клетки; circuit-blocks.ts задаёт блоки и порты;
 * receive-gliders.ts поглощает глайдеры; glider-stream.ts задаёт выпуск; life-geometry.ts проверяет размещение.
 * Экспорт: CircuitSimulation для страницы, редактора и панелей управления.
 * Каждый шаг выпускает сигналы, считает поколение и проверяет реальные клетки.
 */
import GameOfLife from './game-of-life';
import { BlockKind, CircuitBlock, SourceSettings, BlockShape, bounds, occupies, port } from './circuit-blocks';
import { Direction, Point, overlaps } from './life-geometry';
import { gliderCells, isolated } from './glider-stream';
import receiveGliders from './receive-gliders';

export default class CircuitSimulation {
    public readonly life = new GameOfLife();
    public blocks: CircuitBlock[] = [];
    public generation = 0;
    public running = true;
    public speed = 1;
    private elapsed = 0;
    private nextId = 1;

    get cells() {
        return this.life.cells;
    }

    togglePause() {
        this.running = !this.running;
        this.elapsed = 0;
    }

    setSpeed(speed: number) {
        if ([1, 2, 5, 10, 50].includes(speed)) {
            this.speed = speed;
            this.elapsed = 0;
        }
    }

    setCell(x: number, y: number, alive: boolean) {
        if (!this.running && !this.blockAt({ x, y })) {
            this.life.setCell(x, y, alive);
        }
    }

    blockAt(point: Point) {
        return this.blocks.find((block) => occupies(block, point));
    }

    canPlace(shape: BlockShape, excludedId?: number) {
        const region = bounds(shape);

        return !this.blocks.some((block) => block.id !== excludedId && overlaps(region, bounds(block))) &&
            ![...this.cells].some((cell) => {
                const [x, y] = cell.split(',').map(Number);

                return occupies(shape, { x, y });
            });
    }

    addBlock(kind: BlockKind, point: Point) {
        if (this.running || !this.canPlace({ ...point, kind, direction: 0 })) {
            return null;
        }

        const block: CircuitBlock = {
            ...point, id: this.nextId++, kind, direction: 0,
            start: Math.ceil(this.generation / 30) * 30,
            settings: { mode: 'pattern', period: 30, bits: '100' },
            pending: null, offset: this.generation, arrivals: [], status: '',
        };

        this.blocks.push(block);

        return block;
    }

    moveBlock(block: CircuitBlock, point: Point) {
        if (this.running || !this.canPlace({ ...block, ...point }, block.id)) {
            return false;
        }

        Object.assign(block, point);
        block.status = '';

        return true;
    }

    rotateBlock(block: CircuitBlock) {
        const direction = ((block.direction + 1) % 4) as Direction;

        if (!this.running && this.canPlace({ ...block, direction }, block.id)) {
            block.direction = direction;
            block.status = '';
        } else if (!this.running) {
            block.status = 'Не хватает места для поворота.';
        }
    }

    deleteBlock(block: CircuitBlock) {
        if (!this.running) {
            this.blocks = this.blocks.filter((item) => item !== block);
        }
    }

    configureSource(block: CircuitBlock, settings: SourceSettings) {
        if (
            this.running || block.kind !== 'source' ||
            !['on', 'off', 'pattern'].includes(settings.mode) ||
            ![30, 60].includes(settings.period) || !/^[01]{1,256}$/.test(settings.bits)
        ) {
            return false;
        }

        block.pending = { ...settings, at: Math.ceil((this.generation + 1) / 30) * 30 };

        return true;
    }

    configureDestination(block: CircuitBlock, offset: number) {
        if (!this.running && block.kind === 'destination' && Number.isSafeInteger(offset) && offset >= 0) {
            block.offset = offset;
        }
    }

    snap(point: Point) {
        return this.blocks.map(port).find((candidate) => (
            Math.abs(candidate.x - point.x) <= 2 && Math.abs(candidate.y - point.y) <= 2
        )) ?? point;
    }

    history(block: CircuitBlock, limit = 64) {
        const count = Math.max(0, Math.floor((this.generation - block.offset) / 30) + 1);
        const first = Math.max(0, count - limit);
        const slots = Array.from({ length: count - first }, (_, index) => {
            const start = block.offset + (first + index) * 30;
            const arrivals = block.arrivals.filter((at) => at >= start && at < start + 30).length;

            return start + 30 > this.generation ? '·' : arrivals > 1 ? '!' : String(arrivals);
        });

        return { first, text: slots.join('') || '·' };
    }

    private emit(block: CircuitBlock) {
        const points = gliderCells(port(block), block.direction);

        if (
            !isolated(this.cells, points, false) ||
            points.some((point) => this.blockAt(point))
        ) {
            block.status = `Выход занят · поколение ${this.generation}`;
        } else {
            for (const { x, y } of points) {
                this.life.setCell(x, y, true);
            }
            block.status = `Выпуск · поколение ${this.generation}`;
        }
    }

    step() {
        for (const block of this.blocks) {
            if (block.kind !== 'source') {
                continue;
            }
            if (block.pending && block.pending.at <= this.generation) {
                block.settings = block.pending;
                block.pending = null;
            }

            const age = this.generation - block.start;
            const { period, mode, bits } = block.settings;

            if (
                age >= 0 && age % period === 0 &&
                (mode === 'on' || (mode === 'pattern' && bits[(age / period) % bits.length] === '1'))
            ) {
                this.emit(block);
            }
        }

        this.life.step();
        this.generation++;

        for (const block of this.blocks.filter((item) => item.kind === 'destination')) {
            const count = receiveGliders(this.life, block);

            for (let i = 0; i < count; i++) {
                block.arrivals.push(this.generation);
            }
            if (count) {
                block.status = `Приход · поколение ${this.generation}`;
            }
        }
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
