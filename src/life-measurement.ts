/**
 * Назначение: точное время первого касания приёмника для прямого глайдерного пути.
 * Импорты: CircuitBlock и геометрия круга, gliderCells для четырёх фаз полёта;
 * Point и rotate задают направление. Состояние схемы не меняется.
 * Экспорт: receiverOffset для настроек приёмника в circuit-controls.tsx.
 */
import { CircuitBlock, port, occupies, RECEIVER_RADIUS } from './circuit-blocks';
import { gliderCells } from './glider-stream';
import { Point, rotate } from './life-geometry';

export default function receiverOffset(points: Point[], blocks: CircuitBlock[], receiver?: CircuitBlock) {
    if (points.length !== 2 || receiver?.kind !== 'destination') {
        return null;
    }

    const [from, to] = points;
    const source = blocks.find((block) => (
        block.kind === 'source' && port(block).x === from.x && port(block).y === from.y
    ));

    if (!source || to.x !== receiver.x || to.y !== receiver.y) {
        return null;
    }

    const delta = rotate({ x: 1, y: 1 }, source.direction);
    const distance = (to.x - from.x) * delta.x;

    if (distance < 0 || (to.y - from.y) * delta.y !== distance) {
        return null;
    }

    for (let time = Math.max(1, (distance - RECEIVER_RADIUS - 3) * 4); time <= distance * 4; time++) {
        const anchor = {
            x: from.x + Math.floor(time / 4) * delta.x,
            y: from.y + Math.floor(time / 4) * delta.y,
        };
        const points = gliderCells(anchor, source.direction, time % 4);

        if (points.some((point) => occupies(receiver, point))) {
            return source.start + time;
        }
    }

    return null;
}
