console.log('script.js подключен');

const button   = document.getElementById("check-btn");
const clearBtn = document.getElementById("clear-btn");

function toNumber(str) {
    if (str == null) return NaN;
    const s = String(str).trim().replace(",", ".");
    // пусто, знак, точка - не считем числом
    if (s === "" || s === "." || s === "-" || s === "-.") return NaN;
    const n = Number(s);
    return Number.isFinite(n) ? n : NaN;
}

let resultCounter = 0;

//function addResultRow(data) {
//    const tbody = document.getElementById("results-body");
//    const row = document.createElement("tr");
//    const hitText = data.hit ? 'Попал' : 'Не попал';
//
//    resultCounter++;
//    row.innerHTML = `
//        <td>${resultCounter}</td>
//        <td>${data.now}</td>
//        <td>${data.x}</td>
//        <td>${data.y}</td>
//        <td>${data.r}</td>
//        <td>${hitText}</td>
//        <td>${data.execTimeMs}</td>
//    `;
//    tbody.appendChild(row);
//}

function clearResultsTable() {
    const tbody = document.getElementById("results-body");
    tbody.innerHTML = "";
    resultCounter = 0;
}

//КАНВАС: размеры и масштаб
let SCALE = 40;   // размер одной клетки в пикселях
let canvas, ctx;
let CANVAS_W = 0, CANVAS_H = 0, CX = 0, CY = 0;

function syncCanvasMetrics() {
    // берем актуальные размеры
    CANVAS_W = canvas.width;
    CANVAS_H = canvas.height;
    CX = CANVAS_W / 2;
    CY = CANVAS_H / 2;
}

function toCanvasX(x) { return CX + x * SCALE; }
function toCanvasY(y) { return CY - y * SCALE; }


const COLORS = {
    grid:      '#f7d9e6',
    axes:      '#8a6272',
    labels:    '#8a6272',
    area:      'rgba(255,105,180,.22)',
    areaLine:  '#e48ab1',
    point:     '#b0005c',
    pointMiss: '#7d7d7d'
};

function crisp(x) { return Math.round(x) + 0.5; }

function clearCanvas() {
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
}

function drawGrid() {
    ctx.save();
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();

    // сетка от центра: линии на CX + k*SCALE и CY + k*SCALE
    const kxMin = Math.ceil(-CX / SCALE);
    const kxMax = Math.floor((CANVAS_W - CX) / SCALE);
    for (let k = kxMin; k <= kxMax; k++) {
        const x = CX + k * SCALE;
        ctx.moveTo(crisp(x), 0);
        ctx.lineTo(crisp(x), CANVAS_H);
    }

    const kyMin = Math.ceil(-CY / SCALE);
    const kyMax = Math.floor((CANVAS_H - CY) / SCALE);
    for (let k = kyMin; k <= kyMax; k++) {
        const y = CY + k * SCALE;
        ctx.moveTo(0, crisp(y));
        ctx.lineTo(CANVAS_W, crisp(y));
    }

    ctx.stroke();
    ctx.restore();
}

let currentR = null; // подтвержденный R

function drawAxes(rVal) {
    ctx.save();
    ctx.strokeStyle = COLORS.axes;
    ctx.fillStyle   = COLORS.labels;
    ctx.lineWidth   = 1.5;
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    // Ось X + стрелка
    ctx.beginPath();
    ctx.moveTo(0, crisp(CY));
    ctx.lineTo(CANVAS_W, crisp(CY));
    ctx.lineTo(CANVAS_W - 10, CY - 4);
    ctx.moveTo(CANVAS_W, crisp(CY));
    ctx.lineTo(CANVAS_W - 10, CY + 4);
    // Ось Y + стрелка
    ctx.moveTo(crisp(CX), CANVAS_H);
    ctx.lineTo(crisp(CX), 0);
    ctx.lineTo(CX - 4, 10);
    ctx.moveTo(crisp(CX), 0);
    ctx.lineTo(CX + 4, 10);
    ctx.stroke();

    // Засечки
    ctx.beginPath();
    const minor = 4;
    for (let dx = -5 * SCALE; dx <= 5 * SCALE; dx += SCALE / 2) {
        const x = CX + dx;
        ctx.moveTo(crisp(x), CY - minor);
        ctx.lineTo(crisp(x), CY + minor);
    }
    for (let dy = -5 * SCALE; dy <= 5 * SCALE; dy += SCALE / 2) {
        const y = CY + dy;
        ctx.moveTo(CX - minor, crisp(y));
        ctx.lineTo(CX + minor, crisp(y));
    }
    ctx.stroke();

    // ⬇️ НОВОЕ: если R нет — завершаемся, НЕ рисуем подписи
    if (!Number.isFinite(rVal) || rVal <= 0) {
        ctx.restore();
        return;
    }

    // Подписи
    const labels = [
        [-rVal,  '-R'],
        [-rVal/2,'-R/2'],
        [ rVal/2,'R/2'],
        [ rVal,  'R']
    ];
    // по X
    for (const [vx, text] of labels) {
        const px = toCanvasX(vx);
        ctx.fillText(text, px, CY + 6);
    }
    // по Y
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const [vy, text] of labels) {
        const py = toCanvasY(vy);
        ctx.fillText(text, CX - 6, py);
    }
    ctx.restore();
}

function drawArea(r) {
    if (!ctx) return;
    syncCanvasMetrics();
    clearCanvas();
    drawGrid();

    // приводим к числу
    const R = typeof r === 'number' ? r : Number(String(r).replace(',', '.'));
    if (!Number.isFinite(R) || R <= 0) {
        // R ещ5е не задан - оси с подписью на 1
        drawAxes(null);
        return;
    }

    ctx.save();
    ctx.fillStyle   = COLORS.area;
    ctx.strokeStyle = COLORS.areaLine;
    ctx.lineWidth   = 1.5;

    // круг
    ctx.beginPath();
    ctx.moveTo(CX, CY);
    ctx.arc(CX, CY, (R / 2) * SCALE, Math.PI, 1.5 * Math.PI, false);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // треугольник
    ctx.beginPath();
    ctx.moveTo(toCanvasX(0), toCanvasY(0));
    ctx.lineTo(toCanvasX(0), toCanvasY(R / 2));
    ctx.lineTo(toCanvasX(R), toCanvasY(0));
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // квадрат
    const x0 = toCanvasX(0);
    const y0 = toCanvasY(0);
    const w  = R * SCALE;
    const h  = R * SCALE;
    ctx.beginPath();
    ctx.rect(x0, y0, w, h);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.restore();

    // оси и подписи под текущее R
    drawAxes(R);
}

function drawPoint(x, y, hit = true) {
    if (!ctx) return;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.15)';
    ctx.shadowBlur  = 4;
    ctx.fillStyle   = hit ? COLORS.point : COLORS.pointMiss;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth   = 1.25;
    ctx.beginPath();
    ctx.arc(toCanvasX(x), toCanvasY(y), 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
}

// восстановление последней точки
function drawLastPoint() {
    if (!ctx) return;
    const c = document.getElementById("plot");
    if (!c) return;

    const xAttr  = c.dataset.lastX;
    const yAttr  = c.dataset.lastY;
    const hitStr = c.dataset.lastHit;

    if (xAttr == null || yAttr == null) return; // сервер не передал — нечего рисовать
    const x = Number(xAttr);
    const y = Number(yAttr);
    const hit = String(hitStr) === "true";

    drawPoint(x, y, hit);
}

// канвас
window.addEventListener("DOMContentLoaded", () => {
    canvas = document.getElementById("plot");
    if (!canvas) return;

    ctx = canvas.getContext("2d");
    syncCanvasMetrics();
    clearCanvas();

});

// область и точка при загрузке
window.addEventListener("DOMContentLoaded", () => {
    const rInput = document.querySelector('input[name="r"]');

    // читаем текущее значение R из поля
    currentR = toNumber(rInput ? rInput.value : null);

    // если R не введкн или не подходит - оси без области
    if (!Number.isFinite(currentR) || currentR <= 0) {
        currentR = null;
        drawArea(null);
    } else {
        drawArea(currentR);
    }

    // рисуем последнюю точку если сервер передал ее
    drawLastPoint();
});



// контроль ввода для Y и R
window.addEventListener("DOMContentLoaded", () => {
    const yInput = document.querySelector('input[name="y"]');
    const rInput = document.querySelector('input[name="r"]');
    const inputs = [yInput, rInput].filter(Boolean);

    inputs.forEach((input) => {
        input.addEventListener("keydown", (e) => {
            const allowedKeys = [
                "Backspace","Delete","ArrowLeft","ArrowRight","ArrowUp",
                "ArrowDown","Tab","Enter","Escape","Home","End"
            ];
            if (allowedKeys.includes(e.key)) return;

            const val  = input.value;
            const key  = e.key;
            const isY  = input.name === "y"; // минус только у y

            // буквы запрещаем
            if (/^[a-zA-Zа-яА-ЯёЁ]$/.test(key)) { e.preventDefault(); return; }

            // один разделитель
            if (key === "." || key === ",") {
                if (val.includes(".") || val.includes(",")) e.preventDefault();
                return;
            }

            // - только в начале
            if (key === "-") {
                if (!isY || input.selectionStart !== 0 || val.includes("-")) e.preventDefault();
                return;
            }

            // ограничение до 8 знаков после запятой
            if (/[0-9]/.test(key)) {
                const sepIndex = Math.max(val.indexOf("."), val.indexOf(","));
                if (sepIndex >= 0) {
                    const after = val.length - sepIndex - 1;
                    if (after >= 8 && input.selectionStart > sepIndex) e.preventDefault();
                }
                return;
            }

            // остальное запрещаем
            e.preventDefault();
        });

        // меняе запятую на точку
        input.addEventListener("input", () => {
            if (input.value.includes(",")) {
                input.value = input.value.replace(",", ".");
            }
        });
    });
});


// выбор X кнопкой -> в hidden input + подсветка
window.addEventListener("DOMContentLoaded", () => {
    const xBox = document.getElementById("x-buttons");
    const xHidden = document.getElementById("x-input");
    if (!xBox || !xHidden) return;

    xBox.addEventListener("click", (e) => {
        if (e.target.tagName !== "BUTTON") return;
        // убрать прошлую подсветку
        xBox.querySelectorAll("button").forEach(b => b.classList.remove("active"));
        // подсветить текущую и записать значение
        e.target.classList.add("active");
        xHidden.value = e.target.dataset.x;
    });
});


function canvasToCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const px = clientX - rect.left - CX;
    const py = clientY - rect.top  - CY;
    const x = +(px / SCALE).toFixed(3);
    const y = +(-py / SCALE).toFixed(3);
    return { x, y };
}

//клик по канвасу в координаты
window.addEventListener("DOMContentLoaded", () => {
    if (!canvas) return;
    const form   = document.getElementById("hit-form");
    const xHidden = document.getElementById("x-input");
    const yInput  = document.querySelector('input[name="y"]');
    const rInput  = document.querySelector('input[name="r"]');
    const errors  = document.getElementById("errors");

    canvas.addEventListener("click", (e) => {
        // R должен быть валиден
        const r = toNumber(rInput?.value);
        if (!Number.isFinite(r) || r < 2 || r > 5) {
            if (errors) errors.textContent = "Сначала введите корректный R (2–5).";
            return;
        }
        const { x, y } = canvasToCoords(e.clientX, e.clientY);
        // заполняем форму и отправляем
        if (xHidden) xHidden.value = x;
        if (yInput)  yInput.value  = y;
        currentR = r;
        drawArea(currentR);  // визуально обновим область
        form.requestSubmit(); // уйдёт POST в controller
    });
});

// при вводе R сразу перерисовываем область
window.addEventListener("DOMContentLoaded", () => {
    const rInput = document.querySelector('input[name="r"]');
    if (!rInput) return;
    rInput.addEventListener("input", () => {
        currentR = toNumber(rInput.value);
        drawArea(currentR);
    });
});

// Проверка и отправка формы (один X, пост)
button.addEventListener("click", () => {
    const form    = document.getElementById("hit-form");
    const xBox    = document.getElementById("x-buttons");     // контейнер с кнопками X
    const xHidden = document.getElementById("x-input");        // скрытый input name="x"
    const yInput  = document.querySelector('input[name="y"]');
    const rInput  = document.querySelector('input[name="r"]');
    const errors  = document.getElementById("errors");

    // сброс индикации ошибок
    xBox?.classList.remove('invalid');
    yInput?.classList.remove('invalid');
    rInput?.classList.remove('invalid');
    if (errors) errors.textContent = "";


    if (!xHidden || xHidden.value === "") {
        xBox?.classList.add('invalid');
        if (errors) errors.textContent = "Выберите X кнопкой.";
        console.error("Нужно выбрать X");
        return;
    }


    const y = toNumber(yInput?.value);
    if (Number.isNaN(y) || y < -3 || y > 5) {
        yInput?.classList.add('invalid');
        if (errors) errors.textContent = "Y должен быть числом в диапазоне [-3; 5].";
        console.error("Y должен быть в диапазоне [-3; 5]");
        return;
    }


    const r = toNumber(rInput?.value);
    if (Number.isNaN(r) || r < 2 || r > 5) {
        rInput?.classList.add('invalid');
        if (errors) errors.textContent = "R должен быть числом в диапазоне [2; 5].";
        console.error("R должен быть в диапазоне [2; 5]");
        return;
    }

    //перерисуем область под R
    currentR = r;
    drawArea(currentR);

    // отправляем форму пост -> контроллер
    form.requestSubmit();
});

//восстановление таблицы
// window.addEventListener("DOMContentLoaded", () => {
//     const saved = JSON.parse(localStorage.getItem("results") || "[]");
//     for (const item of saved) addResultRow(item);
// });


// очистка истории
if (clearBtn) {
    clearBtn.addEventListener("click", () => {
        const form = document.getElementById("hit-form");
        if (!form) return;

        // скрытое поле action=clear
        const hidden = document.createElement("input");
        hidden.type = "hidden";
        hidden.name = "action";
        hidden.value = "clear";
        form.appendChild(hidden);


        clearResultsTable();
        drawArea(currentR);

        // отправляем пост -> контроллер
        form.requestSubmit();
    });
}
