/**
 * Назначение: общие стили панелей, кнопок и полей управления.
 * Импорты: styled-components создаёт контейнер.
 * Экспорт: ControlSurface для life-controls.tsx и circuit-controls.tsx.
 */
import styled from 'styled-components';

const ControlSurface = styled.div`
    nav {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 6px;
        max-width: 100%;
        padding: 10px;
        background: rgba(255, 255, 255, 0.96);
        border: 1px solid #bbb;
        border-radius: 8px;
    }
    button {
        font: inherit;
        padding: 8px 10px;
        border: 0;
        border-radius: 6px;
        background: #eee;
        color: #111;
        cursor: pointer;
    }
    button:disabled { opacity: 0.4; cursor: default; }
    button:hover:enabled { background: #ddd; }
    button[aria-pressed="true"], button[aria-pressed="true"]:hover { background: #111; color: #fff; }
    button:focus-visible { outline: 2px solid #555; outline-offset: 2px; }
    fieldset, [role="group"] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-width: 0;
        margin: 0;
        padding: 0;
        border: 0;
    }
    input {
        font: inherit;
        padding: 6px;
        border: 1px solid #bbb;
        border-radius: 6px;
        min-width: 0;
        max-width: 100%;
    }
    label { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
    p { margin: 4px 0; }
    code { overflow-wrap: anywhere; }
`;

export default ControlSurface;
