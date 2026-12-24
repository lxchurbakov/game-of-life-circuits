/**
 * Назначение: инструменты клеток, выделение, вставка, выбор блоков и линейка.
 * Импорты: CircuitSimulation меняет мир на паузе; Pattern описывает копии;
 * circuit-blocks.ts и life-geometry.ts задают порты, координаты и типы.
 * Экспорт: LifeEditor для страницы, ввода и панелей; Point и Region как типы.
 * Состояние инструментов, предпросмотра и измерений хранится вне React.
 */
import CircuitSimulation from './circuit-simulation';
import { BlockKind } from './circuit-blocks';
import { Direction, Point, Region } from './life-geometry';
import { Pattern } from './life-patterns';
export type { Point, Region } from './life-geometry';

type Tool = 'pen' | 'brush' | 'eraser' | 'select' | 'measure';

export default class LifeEditor {
    public tool: Tool = 'pen';
    public brushSize = 5;
    public eraserRadius = 2;
    public selection: Region | null = null;
    public clipboard: Pattern | null = null;
    public placement: Pattern | null = null;

    public selectedBlock: number | null = null;
    public blockPlacement: BlockKind | null = null;
    public movingBlock: number | null = null;
    public measurement: Point[] = [];
    public message = '';

    constructor(private readonly game: CircuitSimulation) {}

    get block() {
        return this.game.blocks.find((block) => block.id === this.selectedBlock);
    }

    startBlock(kind: BlockKind) {
        if (!this.game.running) {
            this.setTool('select');
            this.blockPlacement = kind;
        }
    }

    moveBlock() {
        if (!this.game.running && this.block) {
            this.clearSelection();
            this.movingBlock = this.block.id;
        }
    }

    placeBlock(at: Point) {
        if (this.game.running) {
            return;
        }

        const moving = this.game.blocks.find((block) => block.id === this.movingBlock);
        const block = moving
            ? this.game.moveBlock(moving, at) && moving
            : this.blockPlacement && this.game.addBlock(this.blockPlacement, at);

        this.message = block ? '' : 'Место занято. Выберите свободный участок.';

        if (block) {
            this.selectedBlock = block.id;
            this.blockPlacement = null;
            this.movingBlock = null;
        }
    }

    rotatePlacement() {
        if (!this.game.running && this.placement) {
            const { width, height, cells } = this.placement;

            this.placement = {
                ...this.placement,
                width: height, height: width,
                cells: cells.map(([x, y]) => [height - 1 - y, x]),
                guides: this.placement.guides?.map((guide) => ({
                    ...guide,
                    at: { x: height - 1 - guide.at.y, y: guide.at.x },
                    direction: ((guide.direction + 1) % 4) as Direction,
                })),
            };
        }
    }

    measure(at: Point, append = false) {
        const point = this.game.snap(at);

        this.measurement = append && this.measurement.length > 1
            ? [...this.measurement, point] : [point, point];
    }

    extendMeasure(at: Point) {
        this.measurement[this.measurement.length - 1] = this.game.snap(at);
    }

    get distance() {
        let length = 0;
        let generations = 0;
        let diagonal = true;

        for (let i = 1; i < this.measurement.length; i++) {
            const from = this.measurement[i - 1];
            const to = this.measurement[i];
            const dx = Math.abs(to.x - from.x);
            const dy = Math.abs(to.y - from.y);

            length += Math.hypot(dx, dy);
            diagonal = diagonal && dx === dy;
            generations += dx * 4;
        }

        const first = this.measurement[0];
        const last = this.measurement[this.measurement.length - 1];

        return { length, generations, diagonal, dx: last && first ? last.x - first.x : 0, dy: last && first ? last.y - first.y : 0 };
    }

    setTool(tool: Tool) {
        this.clearSelection();
        this.selectedBlock = null;
        this.message = '';
        this.tool = tool;
    }

    setSize(size: number) {
        if (this.tool === 'brush') {
            this.brushSize = size;
        } else if (this.tool === 'eraser') {
            this.eraserRadius = size;
        }
    }

    get pattern(): [number, number][] {
        if (this.tool === 'select' || this.tool === 'measure') {
            return [];
        }

        const radius = this.tool === 'pen' ? 0 : this.tool === 'brush' ? (this.brushSize - 1) / 2 : this.eraserRadius;
        const offsets: [number, number][] = [];

        for (let y = -radius; y <= radius; y++) {
            for (let x = -radius; x <= radius; x++) {
                if (x * x + y * y <= radius * radius) {
                    offsets.push([x, y]);
                }
            }
        }

        return offsets;
    }

    paint(x: number, y: number, fromX = x, fromY = y) {
        if (this.game.running || (this.tool === 'select' || this.tool === 'measure') || this.pasting) {
            return;
        }

        const steps = Math.max(Math.abs(x - fromX), Math.abs(y - fromY), 1);
        const pattern = this.pattern;

        for (let i = 0; i <= steps; i++) {
            const cx = Math.round(fromX + (x - fromX) * i / steps);
            const cy = Math.round(fromY + (y - fromY) * i / steps);

            for (const [dx, dy] of pattern) {
                this.game.setCell(cx + dx, cy + dy, this.tool !== 'eraser');
            }
        }
    }

    select(from: Point, to: Point) {
        if (this.game.running) {
            return;
        }

        this.selection = {
            x: Math.min(from.x, to.x),
            y: Math.min(from.y, to.y),
            width: Math.abs(to.x - from.x) + 1,
            height: Math.abs(to.y - from.y) + 1,
        };
    }

    private get selectedCells() {
        const region = this.selection;

        if (!region) {
            return [];
        }

        return [...this.game.cells]
            .map(cell => cell.split(',').map(Number))
            .filter(([x, y]) => (
                x >= region.x && x < region.x + region.width &&
                y >= region.y && y < region.y + region.height
            ));
    }

    copy() {
        if (this.game.running || !this.selection) {
            return;
        }

        const { x, y, width, height } = this.selection;

        this.clipboard = {
            width,
            height,
            cells: this.selectedCells.map(([cx, cy]) => [cx - x, cy - y]),
        };
    }

    deleteSelection() {
        if (this.game.running) {
            return;
        }

        if (this.block) {
            this.game.deleteBlock(this.block);
            this.selectedBlock = null;
        } else {
            for (const [x, y] of this.selectedCells) {
                this.game.setCell(x, y, false);
            }
        }
    }

    get pasting() {
        return this.placement !== null || this.blockPlacement !== null || this.movingBlock !== null;
    }

    startPaste(pattern: Pattern | null = this.clipboard) {
        if (this.game.running || !pattern) {
            return;
        }

        this.setTool('select');
        this.placement = pattern;
    }

    paste(at: Point) {
        if (this.game.running || !this.placement) {
            return;
        }

        const { width, height, cells } = this.placement;

        if (cells.some(([x, y]) => this.game.blockAt({ x: at.x + x, y: at.y + y }))) {
            this.message = 'Фигура пересекает источник или приёмник. Выберите свободное место.';

            return;
        }
        this.message = '';

        for (const [x, y] of cells) {
            this.game.setCell(at.x + x, at.y + y, true);
        }

        this.selection = { ...at, width, height };
        this.placement = null;
    }

    cancel() {
        if (this.pasting) {
            this.clearSelection();
        } else {
            this.selection = null;
            this.selectedBlock = null;
            this.measurement = [];
        }
        this.message = '';
    }

    clearSelection() {
        this.selection = null;
        this.placement = null;
        this.blockPlacement = null;
        this.movingBlock = null;
    }
}
