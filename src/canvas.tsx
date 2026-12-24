/**
 * Назначение: canvas с размером по контейнеру, учётом плотности пикселей
 * и циклом кадров; наблюдение за размером и кадры очищаются при размонтировании.
 * Импорты: React, useEffect и useRef из react для JSX и жизненного цикла.
 * Другие файлы проекта не используются; размеры и кадры обслуживают API браузера.
 * Экспорт по умолчанию: Canvas для life-page.tsx. Принимает render(context, delta)
 * и вызывает его каждый кадр; содержимым кадра управляет страница.
 */
import React, { useEffect, useRef } from 'react';

export default function Canvas({ render }: { render: (context: CanvasRenderingContext2D, delta: number) => void }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const callback = useRef(render);

    useEffect(() => {
        callback.current = render;
    }, [render]);

    useEffect(() => {
        const element = canvas.current!;
        const context = element.getContext('2d');

        if (!context) {
            return;
        }

        const resize = () => {
            element.width = Math.round(element.clientWidth * window.devicePixelRatio);
            element.height = Math.round(element.clientHeight * window.devicePixelRatio);
        };

        const observer = new ResizeObserver(resize);

        observer.observe(element);

        resize();

        let frame = 0;
        let previous = performance.now();

        const draw = (now: number) => {
            context.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
            callback.current(context, now - previous);

            previous = now;
            frame = requestAnimationFrame(draw);
        };

        frame = requestAnimationFrame(draw);

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    }, []);

    return (
        <canvas ref={canvas} tabIndex={0} aria-label="Поле игры «Жизнь»">
            Ваш браузер не поддерживает canvas.
        </canvas>
    );
}
