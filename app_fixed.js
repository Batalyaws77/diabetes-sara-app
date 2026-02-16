// Estado global de la aplicaciÃ³n
let appState = {
    lantusUnits: 15.00,
    rations: {
        desayuno: 3,
        meriendaManana: 2,
        almuerzo: 4,
        meriendaTarde: 2,
        cena: 3
    },
    insulinMatrix: {
        range0: { desayuno: 4.50, meriendaManana: 3.00, almuerzo: 5.50, meriendaTarde: 3.00, cena: 4.50 },
        range1: { desayuno: 6.25, meriendaManana: 4.75, almuerzo: 7.25, meriendaTarde: 4.75, cena: 6.25 },
        range2: { desayuno: 8.00, meriendaManana: 6.50, almuerzo: 9.00, meriendaTarde: 6.50, cena: 8.00 },
        range3: { desayuno: 10.00, meriendaManana: 8.25, almuerzo: 11.50, meriendaTarde: 8.25, cena: 10.00 }
    }
};

let isEditMode = false;
let tempState = null;

// Cargar estado desde localStorage al iniciar
function loadState() {
    const saved = localStorage.getItem('saraAppState');
    if (saved) {
        appState = JSON.parse(saved);
    }
    updateUI();
}

// Guardar estado en localStorage
function saveState() {
    localStorage.setItem('saraAppState', JSON.stringify(appState));
}

// Actualizar UI con el estado actual
function updateUI() {
    // Actualizar Lantus en dashboard
    document.getElementById('lantus-display').textContent = `${appState.lantusUnits.toFixed(2)} unidades`;

    // Actualizar Lantus en settings
    document.getElementById('lantus-input').value = appState.lantusUnits.toFixed(2);

    // Actualizar tabla de pautas
    updateTable();
}

// Actualizar tabla de pautas
function updateTable() {
    const cells = document.querySelectorAll('.cell-value');
    cells.forEach(cell => {
        const type = cell.dataset.type;
        const meal = cell.dataset.meal;
        const range = cell.dataset.range;

        if (type === 'ration') {
            cell.textContent = appState.rations[meal];
        } else if (type === 'insulin') {
            cell.textContent = appState.insulinMatrix[range][meal].toFixed(2);
        }
    });
}

// Determinar rango de glucosa
function getGlucoseRange(glucose) {
    if (glucose < 100) return 'range0';
    if (glucose <= 200) return 'range1';
    if (glucose <= 300) return 'range2';
    return 'range3';
}

// Calcular dosis
function calculateDose() {
    const glucose = parseFloat(document.getElementById('glucose-input').value);
    const meal = document.getElementById('meal-select').value;

    if (!glucose || !meal) {
        alert('Por favor, ingresa la glucosa y selecciona una comida');
        return;
    }

    if (glucose < 20 || glucose > 600) {
        alert('El valor de glucosa debe estar entre 20 y 600 mg/dL');
        return;
    }

    const range = getGlucoseRange(glucose);
    const insulin = appState.insulinMatrix[range][meal];
    const rations = appState.rations[meal];

    // Calcular ratio (Insulina / Raciones)
    const ratio = insulin / rations;

    // Calcular FSI (Factor de Sensibilidad a la Insulina)
    const lantus = appState.lantusUnits;
    const insulinasRapidas =
        appState.insulinMatrix.range1.desayuno +
        appState.insulinMatrix.range1.meriendaManana +
        appState.insulinMatrix.range1.almuerzo +
        appState.insulinMatrix.range1.meriendaTarde +
        appState.insulinMatrix.range1.cena;
    const dtd = lantus + insulinasRapidas;
    const fsi = 1800 / dtd;

    // Mostrar resultados
    document.getElementById('insulin-result').textContent = `${insulin.toFixed(2)} U`;
    document.getElementById('rations-result').textContent = rations;
    document.getElementById('ratio-result').textContent = ratio.toFixed(2);
    document.getElementById('fsi-result').textContent = `${fsi.toFixed(1)} mg/dL`;
    document.getElementById('results-card').style.display = 'flex';
}

// NavegaciÃ³n entre pÃ¡ginas
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetPage = item.dataset.page;

            // Actualizar navegaciÃ³n activa
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Mostrar pÃ¡gina correspondiente
            pages.forEach(page => page.classList.remove('active'));
            document.getElementById(`${targetPage}-page`).classList.add('active');

            // Cargar alimentos si es la pÃ¡gina de alimentos
            if (targetPage === 'foods') {
                loadFoods();
            }
        });
    });
}

// Sistema de ediciÃ³n global
function setupEditMode() {
    const editBtn = document.getElementById('edit-save-btn');
    const lantusInput = document.getElementById('lantus-input');

    editBtn.addEventListener('click', () => {
        if (!isEditMode) {
            // Activar modo ediciÃ³n
            isEditMode = true;
            tempState = JSON.parse(JSON.stringify(appState)); // Copia profunda

            editBtn.innerHTML = '<span>âœ… GUARDAR CAMBIOS</span>';
            editBtn.classList.add('save-mode');

            lantusInput.disabled = false;

            // Hacer celdas editables
            const cells = document.querySelectorAll('.cell-value');
            cells.forEach(cell => {
                cell.classList.add('editable');
                const currentValue = cell.textContent;
                cell.innerHTML = `<input type="number" step="0.01" value="${currentValue}" />`;

                const input = cell.querySelector('input');
                input.addEventListener('change', (e) => {
                    const type = cell.dataset.type;
                    const meal = cell.dataset.meal;
                    const range = cell.dataset.range;
                    const value = parseFloat(e.target.value);

                    if (type === 'ration') {
                        tempState.rations[meal] = Math.round(value);
                    } else if (type === 'insulin') {
                        tempState.insulinMatrix[range][meal] = value;
                    }
                });
            });

        } else {
            // Guardar cambios
            tempState.lantusUnits = parseFloat(lantusInput.value);

            // Validar
            if (validateState(tempState)) {
                appState = tempState;
                saveState();

                isEditMode = false;
                editBtn.innerHTML = '<span>âœï¸ EDITAR PAUTAS</span>';
                editBtn.classList.remove('save-mode');

                lantusInput.disabled = true;

                // Restaurar celdas a modo lectura
                updateTable();
                const cells = document.querySelectorAll('.cell-value');
                cells.forEach(cell => {
                    cell.classList.remove('editable');
                });

                updateUI();
                alert('âœ… Cambios guardados correctamente');
            } else {
                alert('âŒ Hay errores en los valores ingresados');
            }
        }
    });
}

// Validar estado
function validateState(state) {
    // Validar Lantus
    if (state.lantusUnits < 0 || state.lantusUnits > 50) return false;

    // Validar raciones
    for (let meal in state.rations) {
        if (state.rations[meal] < 0 || state.rations[meal] > 20) return false;
    }

    // Validar insulina
    for (let range in state.insulinMatrix) {
        for (let meal in state.insulinMatrix[range]) {
            if (state.insulinMatrix[range][meal] < 0 || state.insulinMatrix[range][meal] > 50) return false;
        }
    }

    return true;
}


// Cargar y buscar alimentos desde CSV
let alimentosData = {
    version: "3.0",
    lastUpdated: "2026-02-08",
    note: "1 RACIÃ“N = 10g de carbohidratos. Cargado desde CSV.",
    categories: []
};

let csvLoaded = false;

// Parsear CSV
function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current.trim());
    return result;
}

async function loadCSVData() {
    if (csvLoaded) return;

    try {
        const response = await fetch('alimentos_COMPLETO_20_paginas.csv');
        const csvText = await response.text();
        const lines = csvText.split('\n').filter(line => line.trim());

        const categoriesMap = {};

        // Procesar cada lÃ­nea (saltar header)
        for (let i = 1; i < lines.length; i++) {
            const values = parseCSVLine(lines[i]);

            if (values.length < 2) continue;

            const categoria = values[0];
            const alimento = values[1];
            const pesoCrudo = values[2] || null;
            const pesoCocido = values[3] || null;
            const hc = values[4] ? parseInt(values[4]) : 10;
            const igStr = values[5] || '';
            const ig = igStr && igStr !== '' ? parseInt(igStr.split('-')[0]) : null;
            const observaciones = values[6] || '';

            if (!categoria || !alimento) continue;

            // Crear categorÃ­a si no existe
            if (!categoriesMap[categoria]) {
                categoriesMap[categoria] = {
                    id: categoria.toLowerCase()
                        .replace(/ /g, '_')
                        .replace(/Ã¡/g, 'a')
                        .replace(/Ã©/g, 'e')
                        .replace(/Ã­/g, 'i')
                        .replace(/Ã³/g, 'o')
                        .replace(/Ãº/g, 'u'),
                    nombre: categoria,
                    alimentos: []
                };
            }

            // AÃ±adir alimento
            categoriesMap[categoria].alimentos.push({
                nombre: alimento,
                porcion: pesoCrudo,
                pesoTotal: pesoCocido || pesoCrudo,
                carbohidratos: hc,
                indiceGlucemico: ig,
                observaciones: observaciones
            });
        }

        alimentosData.categories = Object.values(categoriesMap);
        csvLoaded = true;
        console.log(`âœ… Cargados ${alimentosData.categories.length} categorÃ­as con ${alimentosData.categories.reduce((sum, cat) => sum + cat.alimentos.length, 0)} alimentos`);
    } catch (error) {
        console.error('Error cargando CSV:', error);
        csvLoaded = true; // Marcar como cargado para no reintentar
    }
}

function loadFoods(searchTerm = '') {
    const foodsList = document.getElementById('foods-list');
    foodsList.innerHTML = '';

    let allFoods = [];
    alimentosData.categories.forEach(category => {
        category.alimentos.forEach(food => {
            allFoods.push({
                ...food,
                categoria: category.nombre
            });
        });
    });

    // Filtrar por bÃºsqueda
    if (searchTerm) {
        allFoods = allFoods.filter(food =>
            food.nombre.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }

    // Mostrar alimentos
    allFoods.forEach(food => {
        const foodItem = document.createElement('div');
        foodItem.className = 'food-item';

        // Construir detalles del alimento
        let detallesHTML = '<div class="food-details-list">';

        // Peso crudo (porcion es el peso crudo)
        if (food.porcion && food.porcion !== 'LIBRE') {
            detallesHTML += `<div class="food-detail-item">ðŸ“ Peso crudo: <strong>${food.porcion}</strong></div>`;
        } else if (food.porcion === 'LIBRE') {
            detallesHTML += `<div class="food-detail-item">âœ… <strong>LIBRE</strong></div>`;
        }

        // Peso cocido (pesoTotal si es diferente de porcion)
        if (food.pesoTotal && food.pesoTotal !== food.porcion && food.pesoTotal !== 'LIBRE') {
            detallesHTML += `<div class="food-detail-item">ðŸ³ Peso cocido: <strong>${food.pesoTotal}</strong></div>`;
        }

        // Ãndice glucÃ©mico (si existe en observaciones o en un campo especÃ­fico)
        if (food.indiceGlucemico) {
            const igClass = food.indiceGlucemico < 55 ? 'ig-bajo' : food.indiceGlucemico < 70 ? 'ig-medio' : 'ig-alto';
            detallesHTML += `<div class="food-detail-item">ðŸ“Š IG: <span class="${igClass}">${food.indiceGlucemico}</span></div>`;
        } else if (food.observaciones && !isNaN(food.observaciones)) {
            // Si observaciones es un nÃºmero, asumimos que es el IG
            const ig = parseInt(food.observaciones);
            const igClass = ig < 55 ? 'ig-bajo' : ig < 70 ? 'ig-medio' : 'ig-alto';
            detallesHTML += `<div class="food-detail-item">ðŸ“Š IG: <span class="${igClass}">${ig}</span></div>`;
        }

        // Carbohidratos
        if (food.carbohidratos > 0) {
            detallesHTML += `<div class="food-detail-item">ðŸž Carbohidratos: <strong>${food.carbohidratos}g</strong></div>`;
        }

        // Observaciones adicionales (si no es un nÃºmero)
        if (food.observaciones && isNaN(food.observaciones) && food.observaciones !== '') {
            detallesHTML += `<div class="food-detail-item food-note">â„¹ï¸ ${food.observaciones}</div>`;
        }

        detallesHTML += '</div>';

        foodItem.innerHTML = `
            <div class="food-name">${food.nombre}</div>
            ${detallesHTML}
        `;
        foodsList.appendChild(foodItem);
    });

    if (allFoods.length === 0) {
        foodsList.innerHTML = '<p style="text-align: center; color: #a0a0a0;">No se encontraron alimentos</p>';
    }
}

// Setup bÃºsqueda de alimentos
function setupFoodSearch() {
    const searchInput = document.getElementById('food-search');
    let searchTimeout;

    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            loadFoods(e.target.value);
        }, 300);
    });
}

// ========================================
// CALCULADORA DE SENSIBILIDAD Y RATIOS
// ========================================

// Calcular Factor de Sensibilidad a la Insulina (FSI)
function calcularFSI() {
    // Calcular DTD automÃ¡ticamente desde appState
    // DTD = Lantus + suma de todas las insulinas del rango 100-200 (range1)
    const lantus = appState.lantusUnits;
    const insulinasRapidas =
        appState.insulinMatrix.range1.desayuno +
        appState.insulinMatrix.range1.meriendaManana +
        appState.insulinMatrix.range1.almuerzo +
        appState.insulinMatrix.range1.meriendaTarde +
        appState.insulinMatrix.range1.cena;

    const dtd = lantus + insulinasRapidas;

    // FSI = 1800 / DTD (siempre usa regla 1800)
    const fsi = 1800 / dtd;

    // Mostrar resultado
    const resultBox = document.getElementById('resultado-fsi');
    resultBox.innerHTML = `
        <h3>âœ… Resultado:</h3>
        <p class="result-value-large">${fsi.toFixed(1)} mg/dL</p>
        <p class="result-explanation">
            1 unidad de insulina baja tu glucosa aproximadamente <strong>${fsi.toFixed(1)} mg/dL</strong>
        </p>
        <p class="result-example">
            ðŸ“Š <strong>CÃ¡lculo DTD:</strong><br>
            Lantus: ${lantus.toFixed(2)}U + RÃ¡pidas (100-200): ${insulinasRapidas.toFixed(2)}U = <strong>${dtd.toFixed(2)}U</strong><br><br>
            ðŸ’¡ Ejemplo: Si tu glucosa es 180 mg/dL y quieres llegar a 100 mg/dL:<br>
            CorrecciÃ³n = (180 - 100) / ${fsi.toFixed(1)} = <strong>${((180 - 100) / fsi).toFixed(2)} unidades</strong>
        </p>
    `;
    resultBox.style.display = 'block';

    // Guardar en localStorage
    const calculatorData = JSON.parse(localStorage.getItem('calculatorData') || '{}');
    calculatorData.fsi = {
        dtd: dtd,
        lantus: lantus,
        insulinasRapidas: insulinasRapidas,
        resultado: fsi,
        fecha: new Date().toISOString()
    };
    localStorage.setItem('calculatorData', JSON.stringify(calculatorData));
}

// Calcular Ratios por Comida
function calcularRatios() {
    const meals = [
        { id: 'desayuno', nombre: 'Desayuno' },
        { id: 'meriendaManana', nombre: 'Merienda MaÃ±ana' },
        { id: 'almuerzo', nombre: 'Almuerzo' },
        { id: 'meriendaTarde', nombre: 'Merienda Tarde' },
        { id: 'cena', nombre: 'Cena' }
    ];

    const ranges = [
        { id: 'range0', nombre: '< 100 mg/dL', color: '#4CAF50' },
        { id: 'range1', nombre: '100-200 mg/dL', color: '#2196F3' },
        { id: 'range2', nombre: '200-300 mg/dL', color: '#FF9800' },
        { id: 'range3', nombre: '> 300 mg/dL', color: '#F44336' }
    ];

    let html = '<div class="ratios-grid">';

    meals.forEach(meal => {
        const rations = appState.rations[meal.id];

        html += `
            <div class="meal-ratios-card">
                <h3>${meal.nombre}</h3>
                <div class="rations-info">
                    <span class="rations-badge">${rations} raciones</span>
                </div>
                <div class="ratios-list">
        `;

        ranges.forEach(range => {
            const insulin = appState.insulinMatrix[range.id][meal.id];
            const ratio = insulin / rations;

            html += `
                <div class="ratio-item">
                    <span class="range-label" style="color: ${range.color}">
                        ${range.nombre}
                    </span>
                    <span class="ratio-value">
                        ${insulin.toFixed(2)}U Ã· ${rations}R = <strong>${ratio.toFixed(2)}</strong>
                    </span>
                </div>
            `;
        });

        html += `
                </div>
            </div>
        `;
    });

    html += '</div>';

    const resultBox = document.getElementById('resultado-ratios');
    resultBox.innerHTML = html;
    resultBox.style.display = 'block';

    // Guardar en localStorage
    const calculatorData = JSON.parse(localStorage.getItem('calculatorData') || '{}');
    calculatorData.ratios = {
        calculatedAt: new Date().toISOString(),
        data: {}
    };

    meals.forEach(meal => {
        calculatorData.ratios.data[meal.id] = {};
        ranges.forEach(range => {
            const insulin = appState.insulinMatrix[range.id][meal.id];
            const rations = appState.rations[meal.id];
            calculatorData.ratios.data[meal.id][range.id] = {
                insulin: insulin,
                rations: rations,
                ratio: insulin / rations
            };
        });
    });

    localStorage.setItem('calculatorData', JSON.stringify(calculatorData));
}

// Cargar datos guardados de calculadora
function loadCalculatorData() {
    const data = JSON.parse(localStorage.getItem('calculatorData') || '{}');

    if (data.fsi && document.getElementById('dtd-input')) {
        document.getElementById('dtd-input').value = data.fsi.dtd;
    }
}

// Inicializar aplicaciÃ³n
document.addEventListener('DOMContentLoaded', () => {
    loadState();
    setupNavigation();
    setupEditMode();
    setupFoodSearch();
    loadCalculatorData();

    // Event listener para calcular
    document.getElementById('calculate-btn').addEventListener('click', calculateDose);

    // Permitir calcular con Enter
    document.getElementById('glucose-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') calculateDose();
    });
});

