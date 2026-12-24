/**
 * Назначение: canvas-отрисовка специальных блоков, портов и линейки.
 * Импорты: схема и редактор дают состояние; circuit-blocks.ts задаёт геометрию;
 * gliderCells рисует подсказки входа и выхода отражателя; bodyCells даёт силуэт пушки; life-geometry.ts задаёт масштаб и координаты.
 * Экспорт: renderCircuit для life-page.tsx. Не меняет состояние симуляции.
 */
import CircuitSimulation from './circuit-simulation';
import LifeEditor from './life-editor';
import { BlockShape, bodyCells, bounds, port, RECEIVER_RADIUS } from './circuit-blocks';
import { CELL_SIZE, Point, rotate } from './life-geometry';
import { gliderCells } from './glider-stream';

function drawBlock(context: CanvasRenderingContext2D, block: BlockShape, selected: boolean, history = '··········') {
    context.strokeStyle = selected ? '#111' : '#888';
    context.lineWidth = (selected ? 2 : 1) / CELL_SIZE;
    context.textAlign = 'center';

    if (block.kind === 'destination') {
        context.fillStyle = '#fafafa';
        context.beginPath();
        context.arc(block.x + 0.5, block.y + 0.5, RECEIVER_RADIUS + 0.5, 0, Math.PI * 2);
        context.fill();
        context.stroke();
        context.fillStyle = '#555';
        context.font = '1px sans-serif';
        context.fillText('Приёмник', block.x + 0.5, block.y - 1.4);
        context.fillStyle = '#111';
        context.font = 'bold 1.2px monospace';
        context.fillText(history.padStart(10, '·'), block.x + 0.5, block.y + 1);

        return;
    }

    const cells = bodyCells(block);

    context.fillStyle = selected ? '#c3c6c8' : '#dde0e2';
    for (const cell of cells) {
        context.fillRect(cell.x - 0.35, cell.y - 0.35, 1.7, 1.7);
    }
    context.fillStyle = '#111';
    for (const cell of cells) {
        context.fillRect(cell.x, cell.y, 1, 1);
    }

    const region = bounds(block);
    const output = port(block);

    context.font = '1.1px sans-serif';
    context.fillText('Источник', block.x + 0.5, region.y - 0.6);
    context.beginPath();
    context.arc(output.x + 0.5, output.y + 0.5, 0.6, 0, Math.PI * 2);
    context.stroke();
    context.font = '0.95px sans-serif';
    context.fillText('выход', output.x + 0.5, output.y + 2.2);
}

export default function renderCircuit(
    context: CanvasRenderingContext2D,
    game: CircuitSimulation,
    editor: LifeEditor,
    camera: Point,
    hover: Point | null,
    space: boolean,
) {
    context.save();
    context.translate(Math.round(camera.x), Math.round(camera.y));
    context.scale(CELL_SIZE, CELL_SIZE);

    for (const block of game.blocks) {
        drawBlock(context, block, block.id === editor.selectedBlock, block.kind === 'destination' ? game.history(block, 10).text : '');
    }

    if (hover && !space && !game.running && (editor.blockPlacement || editor.movingBlock)) {
        const moving = game.blocks.find((block) => block.id === editor.movingBlock);
        const kind = moving?.kind ?? editor.blockPlacement!;

        const shape = { ...hover, kind, direction: moving?.direction ?? 0 };

        context.globalAlpha = 0.5;
        drawBlock(context, shape, false);
        context.globalAlpha = 1;
        context.font = '1.2px sans-serif';
        context.fillStyle = '#111';
        context.fillText(game.canPlace(shape, moving?.id) ? 'Щёлкните для размещения' : 'Место занято', hover.x, hover.y + 11);
    }

    if (hover && !space && !game.running && editor.placement?.guides) {
        for (const guide of editor.placement.guides) {
            const at = { x: hover.x + guide.at.x, y: hover.y + guide.at.y };
            const delta = rotate({ x: 1, y: 1 }, guide.direction);

            context.fillStyle = '#777';
            for (const cell of gliderCells(at, guide.direction)) {
                context.fillRect(cell.x, cell.y, 1, 1);
            }
            context.strokeStyle = '#777';
            context.lineWidth = 1 / CELL_SIZE;
            context.beginPath();
            context.moveTo(at.x + 0.5, at.y + 0.5);
            context.lineTo(at.x + 0.5 + delta.x * 4, at.y + 0.5 + delta.y * 4);
            context.stroke();
            context.font = '1.1px sans-serif';
            context.fillText(guide.label, at.x + 0.5, at.y + 3);
        }
    }

    if (editor.measurement.length > 1) {
        context.strokeStyle = '#555';
        context.lineWidth = 2 / CELL_SIZE;
        context.setLineDash([0.6, 0.4]);
        context.beginPath();

        editor.measurement.forEach((point, index) => {
            if (index === 0) {
                context.moveTo(point.x + 0.5, point.y + 0.5);
            } else {
                context.lineTo(point.x + 0.5, point.y + 0.5);
            }
        });
        context.stroke();
        context.setLineDash([]);

        for (const point of editor.measurement) {
            context.fillStyle = '#111';
            context.fillRect(point.x + 0.25, point.y + 0.25, 0.5, 0.5);
        }
    }

    context.restore();
}
