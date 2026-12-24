/**
 * Назначение: рисование, выделение, копирование и размещение готовых фигур.
 * Импорты: GameOfLife из game-of-life.ts как тип игры; Pattern
 * из life-patterns.ts задаёт общий формат копии и размещаемой фигуры.
 * Редактор читает running/cells и меняет клетки через setCell только на паузе.
 * Экспорт по умолчанию: LifeEditor для страницы, панелей и use-life-input.ts.
 * Предоставляет инструменты, выделение, копирование, вставку и удаление.
 * placement хранит предпросмотр отдельно от clipboard; pasting сообщает о нём.
 * Типы Point и Region описывают клетки и прямоугольники для ввода и отрисовки.
 */
import GameOfLife from './game-of-life';
import { Pattern } from './life-patterns';

export type Point = { x: number; y: number };
export type Region = Point & { width: number; height: number };
type Tool = 'pen' | 'brush' | 'eraser' | 'select';

export default class LifeEditor {
    public tool: Tool = 'pen';
    public brushSize = 5;
    public eraserRadius = 2;
    public selection: Region | null = null;
    public clipboard: Pattern | null = null;
    public placement: Pattern | null = null;

    constructor(private readonly game: GameOfLife) {}

    setTool(tool: Tool) {
        this.clearSelection();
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
        if (this.tool === 'select') {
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
        if (this.game.running || this.tool === 'select' || this.pasting) {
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

        for (const [x, y] of this.selectedCells) {
            this.game.setCell(x, y, false);
        }
    }

    get pasting() {
        return this.placement !== null;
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

        for (const [x, y] of cells) {
            this.game.setCell(at.x + x, at.y + y, true);
        }

        this.selection = { ...at, width, height };
        this.placement = null;
    }

    cancel() {
        if (this.pasting) {
            this.placement = null;
        } else {
            this.selection = null;
        }
    }

    clearSelection() {
        this.selection = null;
        this.placement = null;
    }
}
