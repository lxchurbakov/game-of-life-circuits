import GameOfLife from './game-of-life';

type Tool = 'pen' | 'brush' | 'eraser';

export default class LifeEditor {
    public tool: Tool = 'pen';
    public brushSize = 5;
    public eraserRadius = 2;

    constructor(private readonly game: GameOfLife) {}

    setTool(tool: Tool) {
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
        if (this.game.running) {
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
}
