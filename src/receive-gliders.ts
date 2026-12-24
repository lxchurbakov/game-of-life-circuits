/**
 * Назначение: приём глайдеров со всей границы круга и поглощение клеток внутри.
 * Импорты: GameOfLife хранит клетки; circuit-blocks.ts задаёт круг;
 * isGlider из glider-stream.ts узнаёт все фазы и направления глайдера.
 * Экспорт: receiveGliders возвращает число поглощённых глайдеров для истории.
 */
import GameOfLife from './game-of-life';
import { CircuitBlock, RECEIVER_RADIUS, occupies } from './circuit-blocks';
import { Point } from './life-geometry';
import { isGlider } from './glider-stream';

export default function receiveGliders(life: GameOfLife, block: CircuitBlock) {
    const visited = new Set<string>();
    const radius = RECEIVER_RADIUS + 2;
    let received = 0;

    for (let y = block.y - radius; y <= block.y + radius; y++) {
        for (let x = block.x - radius; x <= block.x + radius; x++) {
            const key = `${x},${y}`;

            if (!life.cells.has(key) || visited.has(key)) {
                continue;
            }

            const group: Point[] = [{ x, y }];
            const keys = new Set([key]);

            for (let i = 0; i < group.length && group.length <= 5; i++) {
                const cell = group[i];

                for (let dy = -1; dy <= 1; dy++) {
                    for (let dx = -1; dx <= 1; dx++) {
                        const point = { x: cell.x + dx, y: cell.y + dy };
                        const neighbor = `${point.x},${point.y}`;

                        if (life.cells.has(neighbor) && !keys.has(neighbor)) {
                            keys.add(neighbor);
                            group.push(point);
                        }
                    }
                }
            }

            keys.forEach((cell) => visited.add(cell));

            if (group.some((point) => occupies(block, point)) && isGlider(group)) {
                for (const point of group) {
                    life.setCell(point.x, point.y, false);
                }
                received++;
            }
        }
    }

    // Обломки тоже поглощаются, но не считаются целыми глайдерами.
    for (let y = block.y - RECEIVER_RADIUS; y <= block.y + RECEIVER_RADIUS; y++) {
        for (let x = block.x - RECEIVER_RADIUS; x <= block.x + RECEIVER_RADIUS; x++) {
            if (occupies(block, { x, y })) {
                life.setCell(x, y, false);
            }
        }
    }

    return received;
}
