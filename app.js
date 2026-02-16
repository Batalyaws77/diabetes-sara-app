// Estado global de la aplicación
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

    // Mostrar FSI (mg/dL) como en la calculadora
    document.getElementById('fsi-result').textContent = `${fsi.toFixed(0)} mg/dL`;
    document.getElementById('results-card').style.display = 'grid';

}

// Navegación entre páginas
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetPage = item.dataset.page;

            // Actualizar navegación activa
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Mostrar página correspondiente
            pages.forEach(page => page.classList.remove('active'));
            document.getElementById(`${targetPage}-page`).classList.add('active');

            // Cargar alimentos si es la página de alimentos
            if (targetPage === 'foods') {
                loadFoods();
            }
        });
    });
}

// Sistema de edición global
function setupEditMode() {
    const editBtn = document.getElementById('edit-save-btn');
    const lantusInput = document.getElementById('lantus-input');

    editBtn.addEventListener('click', () => {
        if (!isEditMode) {
            // Activar modo edición
            isEditMode = true;
            tempState = JSON.parse(JSON.stringify(appState)); // Copia profunda

            editBtn.innerHTML = '<span>✅ GUARDAR CAMBIOS</span>';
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
                alert('✅ Cambios guardados correctamente');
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
let alimentosData = { "categories": [{ "nombre": "Cereales y derivados", "alimentos": [{ "nombre": "Arroz", "observaciones": "", "pesoTotal": "35 g", "porcion": "13 g", "indiceGlucemico": 70, "carbohidratos": 10 }, { "nombre": "Arroz integral", "observaciones": "", "pesoTotal": "40 g", "porcion": "13 g", "indiceGlucemico": 50, "carbohidratos": 10 }, { "nombre": "Avena", "observaciones": "", "pesoTotal": "34 g", "porcion": "15 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cebada", "observaciones": "", "pesoTotal": "42 g", "porcion": "13 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Centeno", "observaciones": "", "pesoTotal": "13 g", "porcion": "13 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Copos de avena", "observaciones": "", "pesoTotal": "15 g", "porcion": "15 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cus-cus", "observaciones": "", "pesoTotal": "15 g", "porcion": "15 g", "indiceGlucemico": 65, "carbohidratos": 10 }, { "nombre": "Galletas de mantequilla", "observaciones": "", "pesoTotal": "15 g", "porcion": "15 g", "indiceGlucemico": 55, "carbohidratos": 10 }, { "nombre": "Galletas diet-fibra s/azúcar", "observaciones": "", "pesoTotal": "16 g", "porcion": "16 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Galletas tipo María", "observaciones": "3 galletas", "pesoTotal": "14 g", "porcion": "14 g", "indiceGlucemico": 70, "carbohidratos": 10 }, { "nombre": "Harina de arroz", "observaciones": "", "pesoTotal": "13 g", "porcion": "13 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Harina de avena", "observaciones": "", "pesoTotal": "15 g", "porcion": "15 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Harina de cebada", "observaciones": "", "pesoTotal": "13 g", "porcion": "13 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Harina de centeno", "observaciones": "", "pesoTotal": "13 g", "porcion": "13 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Harina de maíz", "observaciones": "", "pesoTotal": "15 g", "porcion": "15 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Harina de soja", "observaciones": "", "pesoTotal": "56 g", "porcion": "56 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Harina de trigo", "observaciones": "", "pesoTotal": "15 g", "porcion": "15 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Macarrones, fideos, etc", "observaciones": "", "pesoTotal": "50 g", "porcion": "15 g", "indiceGlucemico": 46, "carbohidratos": 10 }, { "nombre": "Maíz", "observaciones": "", "pesoTotal": "95 g", "porcion": "50 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Maíz mazorca", "observaciones": "", "pesoTotal": "14 g", "porcion": "14 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Pan de avena", "observaciones": "", "pesoTotal": "25 g", "porcion": "25 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Pan de cebada", "observaciones": "", "pesoTotal": "25 g", "porcion": "25 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Pan de centeno", "observaciones": "", "pesoTotal": "21 g", "porcion": "21 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Pan de maíz", "observaciones": "", "pesoTotal": "21 g", "porcion": "21 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Pan de molde blanco", "observaciones": "1 rebanada", "pesoTotal": "22 g", "porcion": "22 g", "indiceGlucemico": 85, "carbohidratos": 10 }, { "nombre": "Pan de pita", "observaciones": "", "pesoTotal": "20 g", "porcion": "20 g", "indiceGlucemico": 65, "carbohidratos": 10 }, { "nombre": "Pan de trigo blanco", "observaciones": "", "pesoTotal": "20 g", "porcion": "20 g", "indiceGlucemico": 70, "carbohidratos": 10 }, { "nombre": "Pan de trigo integral", "observaciones": "", "pesoTotal": "23 g", "porcion": "23 g", "indiceGlucemico": 45, "carbohidratos": 10 }, { "nombre": "Pan de trigo tostado (biscotes)", "observaciones": "2 rebanadas", "pesoTotal": "15 g", "porcion": "15 g", "indiceGlucemico": 70, "carbohidratos": 10 }, { "nombre": "Pan de Viena", "observaciones": "", "pesoTotal": "18 g", "porcion": "18 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Pan sin gluten", "observaciones": "", "pesoTotal": "20 g", "porcion": "20 g", "indiceGlucemico": 95, "carbohidratos": 10 }, { "nombre": "Pasta al huevo", "observaciones": "", "pesoTotal": "15 g", "porcion": "15 g", "indiceGlucemico": 46, "carbohidratos": 10 }, { "nombre": "Quinua", "observaciones": "", "pesoTotal": "48 g", "porcion": "16 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Sémola", "observaciones": "", "pesoTotal": "14 g", "porcion": "14 g", "indiceGlucemico": 65, "carbohidratos": 10 }, { "nombre": "Tapioca", "observaciones": "", "pesoTotal": "12 g", "porcion": "12 g", "indiceGlucemico": 85, "carbohidratos": 10 }], "id": "cereales_y_derivados" }, { "nombre": "Leguminosas", "alimentos": [{ "nombre": "Garbanzos", "observaciones": "", "pesoTotal": "55 g", "porcion": "20 g", "indiceGlucemico": 30, "carbohidratos": 10 }, { "nombre": "Guisantes frescos", "observaciones": "", "pesoTotal": "95 g", "porcion": "80 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Guisantes secos", "observaciones": "", "pesoTotal": "50 g", "porcion": "18 g", "indiceGlucemico": 25, "carbohidratos": 10 }, { "nombre": "Guisantes en conserva", "observaciones": "", "pesoTotal": "100 g", "porcion": "100 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Guisantes congelados", "observaciones": "", "pesoTotal": "100 g", "porcion": "80 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Habas frescas", "observaciones": "", "pesoTotal": "75 g", "porcion": "90 g", "indiceGlucemico": 40, "carbohidratos": 10 }, { "nombre": "Habas secas", "observaciones": "", "pesoTotal": "50 g", "porcion": "20 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Judías blancas", "observaciones": "", "pesoTotal": "55 g", "porcion": "20 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Judías rojas", "observaciones": "", "pesoTotal": "60 g", "porcion": "20 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Lentejas", "observaciones": "", "pesoTotal": "50 g", "porcion": "20 g", "indiceGlucemico": 30, "carbohidratos": 10 }, { "nombre": "Soja fresca", "observaciones": "", "pesoTotal": "100 g", "porcion": "100 g", "indiceGlucemico": 15, "carbohidratos": 10 }, { "nombre": "Soja seca en grano", "observaciones": "", "pesoTotal": "30 g", "porcion": "30 g", "indiceGlucemico": 15, "carbohidratos": 10 }], "id": "leguminosas" }, { "nombre": "Tubérculos y hortalizas", "alimentos": [{ "nombre": "Acedera", "observaciones": "", "pesoTotal": "312 g", "porcion": "312 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Acelgas", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Achicoria", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Ajo (bulbo)", "observaciones": "", "pesoTotal": "40 g", "porcion": "40 g", "indiceGlucemico": 30, "carbohidratos": 10 }, { "nombre": "Alcachofas", "observaciones": "", "pesoTotal": "345 g", "porcion": "345 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Apio", "observaciones": "", "pesoTotal": "434 g", "porcion": "434 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Batata-Boniato", "observaciones": "", "pesoTotal": "50 g", "porcion": "41 g", "indiceGlucemico": 50, "carbohidratos": 10 }, { "nombre": "Berenjenas", "observaciones": "", "pesoTotal": "300 g", "porcion": "300 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Berros", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Berzas", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Borraja", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Brócoli (Brécol)", "observaciones": "", "pesoTotal": "357 g", "porcion": "357 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Calabaza", "observaciones": "", "pesoTotal": "200 g", "porcion": "200 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Calabacín", "observaciones": "", "pesoTotal": "476 g", "porcion": "476 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cardo", "observaciones": "", "pesoTotal": "300 g", "porcion": "300 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cardillo", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Cebolla", "observaciones": "", "pesoTotal": "172 g", "porcion": "172 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cebolla frita (aros)", "observaciones": "", "pesoTotal": "100 g", "porcion": "100 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cebolleta", "observaciones": "", "pesoTotal": "150 g", "porcion": "150 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Col", "observaciones": "", "pesoTotal": "217 g", "porcion": "217 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Col ácida", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Col rizada", "observaciones": "", "pesoTotal": "416 g", "porcion": "416 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Coles de Bruselas", "observaciones": "", "pesoTotal": "263 g", "porcion": "263 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Champiñón", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Chirivía", "observaciones": "", "pesoTotal": "75 g", "porcion": "75 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Endivias", "observaciones": "", "pesoTotal": "300 g", "porcion": "300 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Escarola", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Espárragos", "observaciones": "8 /10 grandes", "pesoTotal": "454 g", "porcion": "454 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Espinacas", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Espinacas congeladas", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Grelos", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Judías verdes", "observaciones": "", "pesoTotal": "300 g", "porcion": "250 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Lechuga", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Lombarda", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Nabos", "observaciones": "", "pesoTotal": "300 g", "porcion": "300 g", "indiceGlucemico": 30, "carbohidratos": 10 }, { "nombre": "Nabos", "observaciones": "", "pesoTotal": "330 g", "porcion": "", "indiceGlucemico": 85, "carbohidratos": 10 }, { "nombre": "Palmitos naturales", "observaciones": "", "pesoTotal": "200 g", "porcion": "200 g", "indiceGlucemico": 20, "carbohidratos": 10 }, { "nombre": "Patata", "observaciones": "1/2 pequeña", "pesoTotal": "50 g", "porcion": "65 g", "indiceGlucemico": 65, "carbohidratos": 10 }, { "nombre": "Patata asada", "observaciones": "", "pesoTotal": "35 g", "porcion": "", "indiceGlucemico": 90, "carbohidratos": 10 }, { "nombre": "Patata frita (tipo casero)", "observaciones": "", "pesoTotal": "35 g", "porcion": "", "indiceGlucemico": 70, "carbohidratos": 10 }, { "nombre": "Patata frita (tipo inglés o chips)", "observaciones": "", "pesoTotal": "20 g", "porcion": "", "indiceGlucemico": 70, "carbohidratos": 10 }, { "nombre": "Patata en puré", "observaciones": "", "pesoTotal": "73 g", "porcion": "", "indiceGlucemico": 90, "carbohidratos": 10 }, { "nombre": "Patata en copos para puré", "observaciones": "", "pesoTotal": "15 g", "porcion": "15 g", "indiceGlucemico": 85, "carbohidratos": 10 }, { "nombre": "Patata (fécula)", "observaciones": "", "pesoTotal": "12 g", "porcion": "12 g", "indiceGlucemico": 95, "carbohidratos": 10 }, { "nombre": "Pepino", "observaciones": "", "pesoTotal": "476 g", "porcion": "476 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Perejil", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Pimienta", "observaciones": "", "pesoTotal": "24 g (LIBRE)", "porcion": "24 g (LIBRE)", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Pimiento verde o rojo", "observaciones": "", "pesoTotal": "250 g", "porcion": "200 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Puerro", "observaciones": "", "pesoTotal": "250 g", "porcion": "250 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Rábanos", "observaciones": "", "pesoTotal": "300 g", "porcion": "300 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Remolacha", "observaciones": "", "pesoTotal": "150 g", "porcion": "150 g", "indiceGlucemico": 30, "carbohidratos": 10 }, { "nombre": "Remolacha", "observaciones": "", "pesoTotal": "168 g", "porcion": "", "indiceGlucemico": 65, "carbohidratos": 10 }, { "nombre": "Repollo", "observaciones": "", "pesoTotal": "300 g", "porcion": "300 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Ruibarbo", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Setas", "observaciones": "", "pesoTotal": "300 g", "porcion": "300 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Soja en brotes", "observaciones": "", "pesoTotal": "250 g", "porcion": "250 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Tomate", "observaciones": "", "pesoTotal": "300 g", "porcion": "300 g", "indiceGlucemico": 30, "carbohidratos": 10 }, { "nombre": "Tomate frito", "observaciones": "", "pesoTotal": "250 g", "porcion": "250 g", "indiceGlucemico": 45, "carbohidratos": 10 }, { "nombre": "Tomate jugo", "observaciones": "", "pesoTotal": "294 g", "porcion": "294 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Trufa", "observaciones": "", "pesoTotal": "77 g", "porcion": "77 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Trufa seca", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Verduras en juliana", "observaciones": "", "pesoTotal": "200 g", "porcion": "200 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Zanahoria cruda", "observaciones": "", "pesoTotal": "150 g", "porcion": "150 g", "indiceGlucemico": 30, "carbohidratos": 10 }, { "nombre": "Zanahoria cocida", "observaciones": "", "pesoTotal": "200 g", "porcion": "200 g", "indiceGlucemico": 85, "carbohidratos": 10 }], "id": "tubérculos_y_hortalizas" }, { "nombre": "Frutas frescas", "alimentos": [{ "nombre": "Aguacate", "observaciones": "(alto contenido en grasa)", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Albaricoque", "observaciones": "2 medianos", "pesoTotal": "100 g", "porcion": "100 g", "indiceGlucemico": 30, "carbohidratos": 10 }, { "nombre": "Albaricoque en conserva", "observaciones": "", "pesoTotal": "84 g", "porcion": "84 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Albaricoques, jugo de", "observaciones": "", "pesoTotal": "70 g", "porcion": "70 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Arándanos", "observaciones": "", "pesoTotal": "100 g", "porcion": "100 g", "indiceGlucemico": 25, "carbohidratos": 10 }, { "nombre": "Brevas", "observaciones": "1 normal", "pesoTotal": "65 g", "porcion": "65 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Caqui", "observaciones": "1 mediano", "pesoTotal": "65 g", "porcion": "65 g", "indiceGlucemico": 50, "carbohidratos": 10 }, { "nombre": "Castañas", "observaciones": "5 normales", "pesoTotal": "25 g", "porcion": "25 g", "indiceGlucemico": 65, "carbohidratos": 10 }, { "nombre": "Cerezas", "observaciones": "10 grandes", "pesoTotal": "70 g", "porcion": "70 g", "indiceGlucemico": 25, "carbohidratos": 10 }, { "nombre": "Chirimoyas", "observaciones": "", "pesoTotal": "70 g", "porcion": "70 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Ciruela", "observaciones": "2 medianas", "pesoTotal": "75 g", "porcion": "75 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Coco", "observaciones": "Sin cáscara (242 con cáscara)", "pesoTotal": "160 g", "porcion": "160 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Coco leche", "observaciones": "", "pesoTotal": "85 g", "porcion": "85 g", "indiceGlucemico": 40, "carbohidratos": 10 }, { "nombre": "Dátil", "observaciones": "2 normales", "pesoTotal": "15 g (N)", "porcion": "15 g (N)", "indiceGlucemico": 70, "carbohidratos": 10 }, { "nombre": "Frambuesa", "observaciones": "", "pesoTotal": "145 g", "porcion": "145 g", "indiceGlucemico": 25, "carbohidratos": 10 }, { "nombre": "Fresa", "observaciones": "", "pesoTotal": "150 g", "porcion": "150 g", "indiceGlucemico": 25, "carbohidratos": 10 }, { "nombre": "Fresón", "observaciones": "", "pesoTotal": "150 g", "porcion": "150 g", "indiceGlucemico": 25, "carbohidratos": 10 }, { "nombre": "Fresquilla", "observaciones": "", "pesoTotal": "100 g", "porcion": "100 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Granadas", "observaciones": "", "pesoTotal": "62 g", "porcion": "62 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Grosella negra", "observaciones": "", "pesoTotal": "140 g", "porcion": "140 g", "indiceGlucemico": 15, "carbohidratos": 10 }, { "nombre": "Grosella roja", "observaciones": "", "pesoTotal": "200 g", "porcion": "200 g", "indiceGlucemico": 25, "carbohidratos": 10 }, { "nombre": "Guindas en almíbar", "observaciones": "", "pesoTotal": "50 g", "porcion": "50 g", "indiceGlucemico": 65, "carbohidratos": 10 }, { "nombre": "Higos", "observaciones": "1 normal", "pesoTotal": "80 g", "porcion": "80 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Higos secos", "observaciones": "1 normal", "pesoTotal": "15 g", "porcion": "15 g", "indiceGlucemico": 40, "carbohidratos": 10 }, { "nombre": "Kiwi", "observaciones": "", "pesoTotal": "100 g", "porcion": "100 g", "indiceGlucemico": 50, "carbohidratos": 10 }, { "nombre": "Limón", "observaciones": "", "pesoTotal": "125 g", "porcion": "125 g", "indiceGlucemico": 20, "carbohidratos": 10 }, { "nombre": "Mandarina", "observaciones": "1 normal", "pesoTotal": "100 g", "porcion": "100 g", "indiceGlucemico": 30, "carbohidratos": 10 }, { "nombre": "Mango", "observaciones": "1/2 pequeño", "pesoTotal": "70 g", "porcion": "70 g", "indiceGlucemico": 50, "carbohidratos": 10 }, { "nombre": "Manzana", "observaciones": "1 pequeña", "pesoTotal": "80 g", "porcion": "80 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Manzana asada", "observaciones": "", "pesoTotal": "50 g", "porcion": "50 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Manzana, jugo de", "observaciones": "", "pesoTotal": "85 cc", "porcion": "85 cc", "indiceGlucemico": 50, "carbohidratos": 10 }, { "nombre": "Melocotón", "observaciones": "1 mediano", "pesoTotal": "100 g", "porcion": "100 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Melocotón en conserva", "observaciones": "", "pesoTotal": "50 g", "porcion": "50 g", "indiceGlucemico": 55, "carbohidratos": 10 }, { "nombre": "Melocotón, jugo de", "observaciones": "", "pesoTotal": "95 cc", "porcion": "95 cc", "indiceGlucemico": 50, "carbohidratos": 10 }, { "nombre": "Melón", "observaciones": "", "pesoTotal": "150 g", "porcion": "150 g", "indiceGlucemico": 60, "carbohidratos": 10 }, { "nombre": "Membrillo", "observaciones": "", "pesoTotal": "120 g", "porcion": "120 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Membrillo dulce (con azúcar)", "observaciones": "", "pesoTotal": "20 g", "porcion": "20 g", "indiceGlucemico": 60, "carbohidratos": 10 }, { "nombre": "Mermeladas en general", "observaciones": "", "pesoTotal": "20 g", "porcion": "20 g", "indiceGlucemico": 65, "carbohidratos": 10 }, { "nombre": "Moras", "observaciones": "", "pesoTotal": "140 g", "porcion": "140 g", "indiceGlucemico": 25, "carbohidratos": 10 }, { "nombre": "Moras, jugo de", "observaciones": "", "pesoTotal": "200 cc", "porcion": "200 cc", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Naranja", "observaciones": "1 pequeña", "pesoTotal": "100 g", "porcion": "100 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Naranja, zumo de", "observaciones": "", "pesoTotal": "100 cc", "porcion": "100 cc", "indiceGlucemico": 45, "carbohidratos": 10 }, { "nombre": "Nectarina", "observaciones": "", "pesoTotal": "100 g", "porcion": "100 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Nísperos", "observaciones": "", "pesoTotal": "100 g", "porcion": "100 g", "indiceGlucemico": 55, "carbohidratos": 10 }, { "nombre": "Papaya", "observaciones": "", "pesoTotal": "125 g", "porcion": "125 g", "indiceGlucemico": 55, "carbohidratos": 10 }, { "nombre": "Paraguaya", "observaciones": "", "pesoTotal": "100 g", "porcion": "100 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Peras", "observaciones": "1 pequeña", "pesoTotal": "75 g", "porcion": "75 g", "indiceGlucemico": 30, "carbohidratos": 10 }, { "nombre": "Peras asadas", "observaciones": "", "pesoTotal": "66 g", "porcion": "66 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Peras de agua", "observaciones": "", "pesoTotal": "100 g", "porcion": "100 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Peras en conserva", "observaciones": "", "pesoTotal": "53 g", "porcion": "53 g", "indiceGlucemico": 55, "carbohidratos": 10 }, { "nombre": "Peras, jugo de", "observaciones": "", "pesoTotal": "80 cc", "porcion": "80 cc", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Picotas", "observaciones": "", "pesoTotal": "70 g", "porcion": "70 g", "indiceGlucemico": 25, "carbohidratos": 10 }, { "nombre": "Piña", "observaciones": "", "pesoTotal": "100 g", "porcion": "100 g", "indiceGlucemico": 45, "carbohidratos": 10 }, { "nombre": "Piña en conserva", "observaciones": "", "pesoTotal": "65 g", "porcion": "65 g", "indiceGlucemico": 65, "carbohidratos": 10 }, { "nombre": "Piña, jugo de", "observaciones": "", "pesoTotal": "83 cc", "porcion": "83 cc", "indiceGlucemico": 50, "carbohidratos": 10 }, { "nombre": "Plátano (poco/no maduro)", "observaciones": "1/2 pequeño", "pesoTotal": "50 g", "porcion": "50 g", "indiceGlucemico": 45, "carbohidratos": 10 }, { "nombre": "Plátano (maduro)", "observaciones": "", "pesoTotal": "50 g", "porcion": "50 g", "indiceGlucemico": 60, "carbohidratos": 10 }, { "nombre": "Pomelo", "observaciones": "1/2 normal", "pesoTotal": "160 g", "porcion": "160 g", "indiceGlucemico": 30, "carbohidratos": 10 }, { "nombre": "Sandía", "observaciones": "", "pesoTotal": "200 g", "porcion": "200 g", "indiceGlucemico": 75, "carbohidratos": 10 }, { "nombre": "Uvas blancas", "observaciones": "", "pesoTotal": "62 g", "porcion": "62 g", "indiceGlucemico": 45, "carbohidratos": 10 }, { "nombre": "Uvas, jugo fresco de", "observaciones": "", "pesoTotal": "125 cc", "porcion": "125 cc", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Uvas, jugo en conserva de", "observaciones": "", "pesoTotal": "60 cc", "porcion": "60 cc", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Uvas negras", "observaciones": "", "pesoTotal": "65 g", "porcion": "65 g", "indiceGlucemico": 45, "carbohidratos": 10 }], "id": "frutas_frescas" }, { "nombre": "Frutos secos y encurtidos", "alimentos": [{ "nombre": "Aceitunas negras", "observaciones": "", "pesoTotal": "250 g", "porcion": "250 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Albaricoque", "observaciones": "4 mitades", "pesoTotal": "15 g", "porcion": "15 g", "indiceGlucemico": 40, "carbohidratos": 10 }, { "nombre": "Almendra", "observaciones": "(sin cáscara)", "pesoTotal": "150 g", "porcion": "150 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Almendra tostada", "observaciones": "(sin cáscara)", "pesoTotal": "150 g", "porcion": "150 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Anacardos", "observaciones": "", "pesoTotal": "33 g", "porcion": "33 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Avellana", "observaciones": "(sin cáscara)", "pesoTotal": "90 g", "porcion": "90 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cacahuetes", "observaciones": "(sin cáscara)", "pesoTotal": "100 g", "porcion": "100 g", "indiceGlucemico": 14, "carbohidratos": 10 }, { "nombre": "Cacahuetes tostados", "observaciones": "(sin cáscara)", "pesoTotal": "75 g", "porcion": "75 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cacao amargo en polvo", "observaciones": "", "pesoTotal": "26 g", "porcion": "26 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Castañas secas", "observaciones": "", "pesoTotal": "24 g", "porcion": "24 g", "indiceGlucemico": 60, "carbohidratos": 10 }, { "nombre": "Chufas", "observaciones": "", "pesoTotal": "27 g", "porcion": "27 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Ciruela pasa", "observaciones": "", "pesoTotal": "15 g", "porcion": "15 g", "indiceGlucemico": 40, "carbohidratos": 10 }, { "nombre": "Dátiles secos", "observaciones": "", "pesoTotal": "15 g", "porcion": "15 g", "indiceGlucemico": 70, "carbohidratos": 10 }, { "nombre": "Higos secos", "observaciones": "", "pesoTotal": "15 g", "porcion": "15 g", "indiceGlucemico": 40, "carbohidratos": 10 }, { "nombre": "Melocotón seco", "observaciones": "2 mitades", "pesoTotal": "15 g", "porcion": "15 g", "indiceGlucemico": 40, "carbohidratos": 10 }, { "nombre": "Nueces", "observaciones": "(sin cáscara)", "pesoTotal": "83 g", "porcion": "83 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Pipas de calabaza", "observaciones": "", "pesoTotal": "55 g", "porcion": "55 g", "indiceGlucemico": 25, "carbohidratos": 10 }, { "nombre": "Pipas de girasol", "observaciones": "", "pesoTotal": "50 g", "porcion": "50 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Piñones", "observaciones": "(sin cáscara)", "pesoTotal": "49 g", "porcion": "49 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Pistachos", "observaciones": "", "pesoTotal": "60 g", "porcion": "60 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Uvas pasas", "observaciones": "2 cucharadas", "pesoTotal": "14 g", "porcion": "14 g", "indiceGlucemico": 65, "carbohidratos": 10 }], "id": "frutos_secos_y_encurtidos" }, { "nombre": "Lácteos y derivados", "alimentos": [{ "nombre": "Cuajada", "observaciones": "", "pesoTotal": "150 g", "porcion": "150 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Helado crema", "observaciones": "1/2 bola", "pesoTotal": "40 g", "porcion": "40 g", "indiceGlucemico": 60, "carbohidratos": 10 }, { "nombre": "Helado polo", "observaciones": "", "pesoTotal": "50 g", "porcion": "50 g", "indiceGlucemico": 65, "carbohidratos": 10 }, { "nombre": "Kéfir", "observaciones": "", "pesoTotal": "200 g", "porcion": "200 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Leche de almendra", "observaciones": "", "pesoTotal": "300 cc", "porcion": "300 cc", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Leche de almendras en polvo", "observaciones": "", "pesoTotal": "18 g", "porcion": "18 g", "indiceGlucemico": 30, "carbohidratos": 10 }, { "nombre": "Leche de cabra", "observaciones": "", "pesoTotal": "222 cc", "porcion": "222 cc", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Leche de soja", "observaciones": "", "pesoTotal": "340 cc", "porcion": "340 cc", "indiceGlucemico": 30, "carbohidratos": 10 }, { "nombre": "Leche de vaca", "observaciones": "", "pesoTotal": "200 cc", "porcion": "200 cc", "indiceGlucemico": 30, "carbohidratos": 10 }, { "nombre": "Leche de vaca concentrada (evaporada)", "observaciones": "", "pesoTotal": "100 g", "porcion": "100 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Leche de vaca desnatada", "observaciones": "", "pesoTotal": "200 cc", "porcion": "200 cc", "indiceGlucemico": 30, "carbohidratos": 10 }, { "nombre": "Leche de vaca en polvo", "observaciones": "", "pesoTotal": "25 g", "porcion": "25 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Mantequilla y margarina", "observaciones": "", "pesoTotal": "como complemento no más de 15gr/día", "porcion": "como complemento no más de 15gr/día", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Nata fresca sin montar", "observaciones": "", "pesoTotal": "300 g", "porcion": "300 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Petit suisse natural azucarado", "observaciones": "", "pesoTotal": "75 g", "porcion": "75 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Petit suisse sabor chocolate", "observaciones": "", "pesoTotal": "37 g", "porcion": "37 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Petit suisse sabor frutas", "observaciones": "", "pesoTotal": "65 g", "porcion": "65 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Queso de Burgos", "observaciones": "", "pesoTotal": "300 g", "porcion": "300 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Queso de Cabrales", "observaciones": "", "pesoTotal": "476 g", "porcion": "476 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Queso emmental", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Queso gruyere", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Queso gorgonzola", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Quesos grasos en general", "observaciones": "", "pesoTotal": "333 g", "porcion": "333 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Queso gruyere", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Quesos magros en general", "observaciones": "", "pesoTotal": "238 g", "porcion": "238 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Queso manchego", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Queso Roquefort", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Queso semigraso", "observaciones": "", "pesoTotal": "333 g", "porcion": "333 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Queso Villalón", "observaciones": "", "pesoTotal": "526 g", "porcion": "526 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Requesón", "observaciones": "", "pesoTotal": "400 g", "porcion": "400 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Yogur actimel", "observaciones": "1 unidad", "pesoTotal": "95 cc", "porcion": "95 cc", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Yogur actimel sabores frutas", "observaciones": "", "pesoTotal": "79 cc", "porcion": "79 cc", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Yogur desnatado", "observaciones": "1 ¾ unidad", "pesoTotal": "225 g", "porcion": "225 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Yogur desnatado sabor frutas", "observaciones": "1 unidad", "pesoTotal": "125 g", "porcion": "125 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Yogur natural", "observaciones": "2 unidades", "pesoTotal": "250 g", "porcion": "250 g", "indiceGlucemico": 35, "carbohidratos": 10 }, { "nombre": "Yogur natural con frutas", "observaciones": "", "pesoTotal": "78 g", "porcion": "78 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Yogur natural Sveltesse", "observaciones": "", "pesoTotal": "180 g", "porcion": "180 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Yogur sabor frutas", "observaciones": "3/4 unidad", "pesoTotal": "75 g", "porcion": "75 g", "indiceGlucemico": 35, "carbohidratos": 10 }], "id": "lácteos_y_derivados" }, { "nombre": "Bebidas sin alcohol", "alimentos": [{ "nombre": "Gaseosa coloreada (cola", "observaciones": "", "pesoTotal": "90 cc", "porcion": "bitter)", "indiceGlucemico": 10, "carbohidratos": 10 }, { "nombre": "Gaseosa transparente", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Horchata", "observaciones": "", "pesoTotal": "75 cc", "porcion": "75 cc", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Horchata light", "observaciones": "", "pesoTotal": "130 cc", "porcion": "130 cc", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Sodas", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Café, té e infusiones", "observaciones": "", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": null, "carbohidratos": 0 }, { "nombre": "Naranjadas y limonadas", "observaciones": "", "pesoTotal": "80 cc", "porcion": "80 cc", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Mosto", "observaciones": "", "pesoTotal": "75 cc", "porcion": "75 cc", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Agua tónica", "observaciones": "", "pesoTotal": "100 cc", "porcion": "100 cc", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Bebidas isotónicas", "observaciones": "", "pesoTotal": "130 cc", "porcion": "130 cc", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Bebidas energéticas", "observaciones": "", "pesoTotal": "80 cc", "porcion": "80 cc", "indiceGlucemico": null, "carbohidratos": 10 }], "id": "bebidas_sin_alcohol" }, { "nombre": "Precocinados", "alimentos": [{ "nombre": "Albóndigas", "observaciones": "", "pesoTotal": "143 g", "porcion": "143 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Caldo en cubitos", "observaciones": "", "pesoTotal": "75 g", "porcion": "75 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Canelones", "observaciones": "", "pesoTotal": "200 g", "porcion": "200 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Canelones congelados carne", "observaciones": "", "pesoTotal": "77 g", "porcion": "77 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Carnes empanadas", "observaciones": "", "pesoTotal": "280 g", "porcion": "280 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cocido madrileño", "observaciones": "", "pesoTotal": "85 g", "porcion": "85 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Croquetas", "observaciones": "", "pesoTotal": "155 g", "porcion": "155 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Croquetas congeladas", "observaciones": "", "pesoTotal": "50 g", "porcion": "50 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cus Cus cocido", "observaciones": "", "pesoTotal": "65 g", "porcion": "65 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Empanadillas", "observaciones": "", "pesoTotal": "35 g", "porcion": "35 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Fabada de lata", "observaciones": "", "pesoTotal": "75 g", "porcion": "75 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Kebab", "observaciones": "", "pesoTotal": "36 g", "porcion": "36 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Kit Kebab", "observaciones": "", "pesoTotal": "43 g", "porcion": "43 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Lasaña congelada atún", "observaciones": "", "pesoTotal": "80 g", "porcion": "80 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Lasaña congelada boloñesa", "observaciones": "", "pesoTotal": "92 g", "porcion": "92 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Lasaña congelada vegetal", "observaciones": "", "pesoTotal": "65 g", "porcion": "65 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Milanesa", "observaciones": "", "pesoTotal": "75 g", "porcion": "75 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Paella de marisco congelada", "observaciones": "", "pesoTotal": "40 g", "porcion": "40 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Pastel de carne", "observaciones": "", "pesoTotal": "285 g", "porcion": "285 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Pescado empanado", "observaciones": "", "pesoTotal": "65 g", "porcion": "65 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Pizzas", "observaciones": "", "pesoTotal": "40 g", "porcion": "40 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Pollo empanado", "observaciones": "", "pesoTotal": "74 g", "porcion": "74 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Rollitos primavera", "observaciones": "", "pesoTotal": "50 g", "porcion": "50 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "San Jacobo", "observaciones": "", "pesoTotal": "40 g", "porcion": "40 g", "indiceGlucemico": null, "carbohidratos": 10 }], "id": "precocinados" }, { "nombre": "Varios", "alimentos": [{ "nombre": "Bechamel", "observaciones": "", "pesoTotal": "100 g", "porcion": "100 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Bizcochos (soletilla)", "observaciones": "", "pesoTotal": "14 g", "porcion": "14 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Bollicao", "observaciones": "", "pesoTotal": "19 g", "porcion": "19 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Bollo para hamburguesa", "observaciones": "1/3 del bollo", "pesoTotal": "20 g", "porcion": "20 g", "indiceGlucemico": 85, "carbohidratos": 10 }, { "nombre": "Bollo para perritos calientes", "observaciones": "1/2 del bollo", "pesoTotal": "20 g", "porcion": "20 g", "indiceGlucemico": 85, "carbohidratos": 10 }, { "nombre": "Buñuelos", "observaciones": "", "pesoTotal": "20 g", "porcion": "20 g", "indiceGlucemico": 75, "carbohidratos": 10 }, { "nombre": "Cacaolat", "observaciones": "", "pesoTotal": "100 cc", "porcion": "100 cc", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cereales desayuno no dulces", "observaciones": "", "pesoTotal": "12 g", "porcion": "12 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cereales all-bran", "observaciones": "", "pesoTotal": "22 g", "porcion": "22 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cereales cheerios", "observaciones": "", "pesoTotal": "13 g", "porcion": "13 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cereales chocapic", "observaciones": "", "pesoTotal": "14 g", "porcion": "14 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cereales choco-crispies", "observaciones": "", "pesoTotal": "12 g", "porcion": "12 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cereales Corn-flakes", "observaciones": "", "pesoTotal": "12 g", "porcion": "12 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cereales crispies", "observaciones": "", "pesoTotal": "12 g", "porcion": "12 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cereales estrellitas", "observaciones": "", "pesoTotal": "13 g", "porcion": "13 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cereales frosties", "observaciones": "", "pesoTotal": "12 g", "porcion": "12 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cereales golden-grahams", "observaciones": "", "pesoTotal": "12 g", "porcion": "12 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cereales loops", "observaciones": "", "pesoTotal": "13 g", "porcion": "13 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cereales muesli", "observaciones": "", "pesoTotal": "15 g", "porcion": "15 g", "indiceGlucemico": 65, "carbohidratos": 10 }, { "nombre": "Cereales pops", "observaciones": "", "pesoTotal": "11 g", "porcion": "11 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cereales smacks", "observaciones": "", "pesoTotal": "12 g", "porcion": "12 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Cereales media (otros)", "observaciones": "", "pesoTotal": "10 g", "porcion": "10 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Churros", "observaciones": "uno y medio", "pesoTotal": "25 g", "porcion": "25 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Croissant", "observaciones": "", "pesoTotal": "20 g", "porcion": "20 g", "indiceGlucemico": 70, "carbohidratos": 10 }, { "nombre": "Donut bombón", "observaciones": "", "pesoTotal": "26 g", "porcion": "26 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Donut", "observaciones": "", "pesoTotal": "23 g", "porcion": "23 g", "indiceGlucemico": 75, "carbohidratos": 10 }, { "nombre": "Donut mini max", "observaciones": "", "pesoTotal": "24 g", "porcion": "24 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Flan", "observaciones": "", "pesoTotal": "12 g", "porcion": "12 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Ensaimada", "observaciones": "", "pesoTotal": "20 g", "porcion": "20 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Flan de huevo", "observaciones": "", "pesoTotal": "50 g", "porcion": "50 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Flan de vainilla", "observaciones": "", "pesoTotal": "50 g", "porcion": "50 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Fritos de maíz", "observaciones": "", "pesoTotal": "20 g", "porcion": "20 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Ganchitos", "observaciones": "", "pesoTotal": "17 g", "porcion": "17 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Gelatina sabores", "observaciones": "", "pesoTotal": "74 g", "porcion": "74 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Gofres de chocolate", "observaciones": "", "pesoTotal": "18 g", "porcion": "18 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Hojaldre (sólo la base)", "observaciones": "(ya cocinada)", "pesoTotal": "26 g", "porcion": "26 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Kétchup como aderezo", "observaciones": "1 cucharada 1/3 R", "pesoTotal": "46 g", "porcion": "46 g", "indiceGlucemico": 55, "carbohidratos": 10 }, { "nombre": "Kit-kat", "observaciones": "", "pesoTotal": "16 g", "porcion": "16 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Magdalenas", "observaciones": "", "pesoTotal": "20 g", "porcion": "20 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Mayonesa comercial como aderezo", "observaciones": "1 cucharada", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": 60, "carbohidratos": 0 }, { "nombre": "Mostaza como aderezo", "observaciones": "1 cucharada", "pesoTotal": "LIBRE", "porcion": "LIBRE", "indiceGlucemico": 55, "carbohidratos": 0 }, { "nombre": "Natillas", "observaciones": "", "pesoTotal": "65 g", "porcion": "65 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Nesquik brick 100 ml", "observaciones": "", "pesoTotal": "84 cc", "porcion": "84 cc", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Nesquik en polvo", "observaciones": "", "pesoTotal": "12 g", "porcion": "12 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Nocilla", "observaciones": "", "pesoTotal": "17 g", "porcion": "17 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Palomitas de maíz", "observaciones": "", "pesoTotal": "18 g", "porcion": "18 g", "indiceGlucemico": 85, "carbohidratos": 10 }, { "nombre": "Pasta para canelones", "observaciones": "2 obleas", "pesoTotal": "13 g", "porcion": "13 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Pasta para empanadillas", "observaciones": "2 obleas", "pesoTotal": "20 g", "porcion": "20 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Pasta para lasaña", "observaciones": "1 oblea", "pesoTotal": "14 g", "porcion": "14 g", "indiceGlucemico": 75, "carbohidratos": 10 }, { "nombre": "Patatas fritas (tipo inglesa)", "observaciones": "", "pesoTotal": "20 g", "porcion": "20 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Polvorón tradicional", "observaciones": "", "pesoTotal": "20 g", "porcion": "20 g", "indiceGlucemico": 55, "carbohidratos": 10 }, { "nombre": "Roscón", "observaciones": "", "pesoTotal": "20 g", "porcion": "20 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Snickers", "observaciones": "", "pesoTotal": "19 g", "porcion": "19 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Suizo", "observaciones": "", "pesoTotal": "24 g", "porcion": "24 g", "indiceGlucemico": null, "carbohidratos": 10 }, { "nombre": "Turrón y mazapán", "observaciones": "", "pesoTotal": "20 g", "porcion": "20 g", "indiceGlucemico": null, "carbohidratos": 10 }], "id": "varios" }, { "nombre": "Hamburgueserías", "alimentos": [{ "nombre": "Alitas de pollo (4 unidades)", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 14 }, { "nombre": "Aros cebolla bolsa mediano", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 412 }, { "nombre": "Batidos", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 6 }, { "nombre": "BigMac", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 412 }, { "nombre": "Cheese Burguer", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 312 }, { "nombre": "Cono de helado", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 3 }, { "nombre": "Crispy Chicken", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 4 }, { "nombre": "Ensaladas (varias)", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 112 }, { "nombre": "Hamburguesa doble", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 3 }, { "nombre": "Hamburguesa sencilla", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 3 }, { "nombre": "Helado chocolate caliente", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 5 }, { "nombre": "Hot dog", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 23 }, { "nombre": "Mc Pollo", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 4 }, { "nombre": "McNuggets (6 unidades)", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 212 }, { "nombre": "McRoyal Deluxe", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 312 }, { "nombre": "Pastel de manzana", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 212 }, { "nombre": "Patatas fritas grandes", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 512 }, { "nombre": "Patatas fritas mediana", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 312 }, { "nombre": "Patatas fritas pequeñas", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 3 }, { "nombre": "Pescado filete", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 312 }, { "nombre": "Salsa barbacoa", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 1 }, { "nombre": "Salsa curry", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 1 }, { "nombre": "Salsa mostaza", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 34 }, { "nombre": "Salsa queso azul", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 12 }, { "nombre": "Salsa rosa", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 12 }, { "nombre": "Sandy", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 3 }, { "nombre": "Sandy (fresa, caramelo...)", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 4 }, { "nombre": "Whopper", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 4 }, { "nombre": "Whopper doble", "observaciones": "", "pesoTotal": "", "porcion": "", "indiceGlucemico": null, "carbohidratos": 5 }], "id": "hamburgueserías" }], "version": "3.2", "note": "Generado automÃ¡ticamente. CodificaciÃ³n UTF-8." };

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

        // Procesar cada línea (saltar header)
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

            // Crear categoría si no existe
            if (!categoriesMap[categoria]) {
                categoriesMap[categoria] = {
                    id: categoria.toLowerCase()
                        .replace(/ /g, '_')
                        .replace(/á/g, 'a')
                        .replace(/é/g, 'e')
                        .replace(/í/g, 'i')
                        .replace(/ó/g, 'o')
                        .replace(/ú/g, 'u'),
                    nombre: categoria,
                    alimentos: []
                };
            }

            // Añadir alimento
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
        console.log(`✅ Cargados ${alimentosData.categories.length} categorías con ${alimentosData.categories.reduce((sum, cat) => sum + cat.alimentos.length, 0)} alimentos`);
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

    // Filtrar por búsqueda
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
            detallesHTML += `<div class="food-detail-item">📋 Peso crudo: <strong>${food.porcion}</strong></div>`;
        } else if (food.porcion === 'LIBRE') {
            detallesHTML += `<div class="food-detail-item">✅ <strong>LIBRE</strong></div>`;
        }

        // Peso cocido (pesoTotal si es diferente de porcion)
        if (food.pesoTotal && food.pesoTotal !== food.porcion && food.pesoTotal !== 'LIBRE') {
            detallesHTML += `<div class="food-detail-item">🥣 Peso cocido: <strong>${food.pesoTotal}</strong></div>`;
        }

        // Índice glucémico (si existe en observaciones o en un campo específico)
        if (food.indiceGlucemico) {
            const igClass = food.indiceGlucemico < 55 ? 'ig-bajo' : food.indiceGlucemico < 70 ? 'ig-medio' : 'ig-alto';
            detallesHTML += `<div class="food-detail-item">📊 IG: <span class="${igClass}">${food.indiceGlucemico}</span></div>`;
        } else if (food.observaciones && !isNaN(food.observaciones)) {
            // Si observaciones es un número, asumimos que es el IG
            const ig = parseInt(food.observaciones);
            const igClass = ig < 55 ? 'ig-bajo' : ig < 70 ? 'ig-medio' : 'ig-alto';
            detallesHTML += `<div class="food-detail-item">📊 IG: <span class="${igClass}">${ig}</span></div>`;
        }

        // Carbohidratos
        if (food.carbohidratos > 0) {
            detallesHTML += `<div class="food-detail-item">🍞 Carbohidratos: <strong>${food.carbohidratos}g</strong></div>`;
        }

        // Observaciones adicionales (si no es un número)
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

// Setup búsqueda de alimentos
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
    // Calcular DTD automáticamente desde appState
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
        <h3>✅ Resultado:</h3>
        <p class="result-value-large">${fsi.toFixed(1)} mg/dL</p>
        <p class="result-explanation">
            1 unidad de insulina baja tu glucosa aproximadamente <strong>${fsi.toFixed(1)} mg/dL</strong>
        </p>
        <p class="result-example">
            📊 <strong>Cálculo DTD:</strong><br>
            Lantus: ${lantus.toFixed(2)}U + Rápidas (100-200): ${insulinasRapidas.toFixed(2)}U = <strong>${dtd.toFixed(2)}U</strong><br><br>
            💡 Ejemplo: Si tu glucosa es 180 mg/dL y quieres llegar a 100 mg/dL:<br>
            Corrección = (180 - 100) / ${fsi.toFixed(1)} = <strong>${((180 - 100) / fsi).toFixed(2)} unidades</strong>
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
        { id: 'meriendaManana', nombre: 'Merienda Mañana' },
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
                        ${insulin.toFixed(2)}U ÷ ${rations}R = <strong>${ratio.toFixed(2)}</strong>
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

// ========================================
// ADD FOOD FUNCTIONALITY
// ========================================

// Cargar alimentos personalizados desde localStorage
let customFoods = [];

function loadCustomFoods() {
    const saved = localStorage.getItem('customFoods');
    if (saved) {
        customFoods = JSON.parse(saved);
    }
}

// Guardar alimentos personalizados en localStorage
function saveCustomFoods() {
    localStorage.setItem('customFoods', JSON.stringify(customFoods));
}

// Abrir modal de añadir alimento
function openAddFoodModal() {
    const modal = document.getElementById('add-food-modal');
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden'; // Prevenir scroll del body
}

// Cerrar modal de añadir alimento
function closeAddFoodModal() {
    const modal = document.getElementById('add-food-modal');
    const form = document.getElementById('add-food-form');
    modal.style.display = 'none';
    document.body.style.overflow = ''; // Restaurar scroll
    form.reset(); // Limpiar formulario
}

// Guardar nuevo alimento
function saveNewFood(event) {
    event.preventDefault();

    // Obtener valores del formulario
    const nombre = document.getElementById('food-name').value.trim();
    const categoria = document.getElementById('food-category').value;
    const observaciones = document.getElementById('food-observations').value.trim();
    const porcion = document.getElementById('food-raw-weight').value.trim();
    const pesoTotal = document.getElementById('food-cooked-weight').value.trim();
    const indiceGlucemico = document.getElementById('food-gi').value;
    const carbohidratos = document.getElementById('food-carbs').value;

    // Validar campos obligatorios
    if (!nombre || !categoria) {
        alert('Por favor, completa al menos el nombre y la categoría del alimento.');
        return;
    }

    // Crear objeto del nuevo alimento
    const newFood = {
        nombre: nombre,
        categoria: categoria,
        observaciones: observaciones || null,
        porcion: porcion || null,
        pesoTotal: pesoTotal || null,
        indiceGlucemico: indiceGlucemico ? parseInt(indiceGlucemico) : null,
        carbohidratos: carbohidratos ? parseFloat(carbohidratos) : null,
        custom: true, // Marcar como alimento personalizado
        createdAt: new Date().toISOString()
    };

    // Añadir a la lista de alimentos personalizados
    customFoods.push(newFood);

    // Guardar en localStorage
    saveCustomFoods();

    // Cerrar modal
    closeAddFoodModal();

    // Recargar lista de alimentos
    loadFoods();

    // Mostrar mensaje de éxito
    alert(`✅ Alimento "${nombre}" añadido correctamente!`);
}

// Combinar alimentos predefinidos con personalizados
function getAllFoods() {
    const allFoods = [];

    // Añadir alimentos predefinidos
    alimentosData.categories.forEach(category => {
        category.alimentos.forEach(food => {
            allFoods.push({
                ...food,
                categoria: category.nombre,
                custom: false
            });
        });
    });

    // Añadir alimentos personalizados
    customFoods.forEach(food => {
        allFoods.push(food);
    });

    return allFoods;
}

// Modificar la función loadFoods existente para incluir alimentos personalizados
const originalLoadFoods = loadFoods;
loadFoods = function (searchTerm = '') {
    const foodsList = document.getElementById('foods-list');
    foodsList.innerHTML = '';

    const allFoods = getAllFoods();
    const searchLower = searchTerm.toLowerCase();

    // Filtrar alimentos
    const filteredFoods = allFoods.filter(food =>
        food.nombre.toLowerCase().includes(searchLower)
    );

    if (filteredFoods.length === 0) {
        foodsList.innerHTML = '<p style="text-align: center; color: #a0a0a0; padding: 40px;">No se encontraron alimentos</p>';
        return;
    }

    // Renderizar alimentos
    filteredFoods.forEach(food => {
        const foodItem = document.createElement('div');
        foodItem.className = 'food-item';

        let detailsHTML = '<div class="food-details-list">';

        // Categoría
        if (food.categoria) {
            detailsHTML += `<div class="food-detail-item"><strong>Categoría:</strong> ${food.categoria}</div>`;
        }

        // Peso en crudo
        if (food.porcion) {
            detailsHTML += `<div class="food-detail-item">📏 <strong>Peso crudo:</strong> ${food.porcion}</div>`;
        }

        // Peso cocido
        if (food.pesoTotal) {
            detailsHTML += `<div class="food-detail-item">🍳 <strong>Peso cocido:</strong> ${food.pesoTotal}</div>`;
        }

        // Índice Glucémico
        if (food.indiceGlucemico !== null && food.indiceGlucemico !== undefined) {
            let igClass = 'ig-bajo';
            if (food.indiceGlucemico >= 70) igClass = 'ig-alto';
            else if (food.indiceGlucemico >= 56) igClass = 'ig-medio';

            detailsHTML += `<div class="food-detail-item">📊 <strong>IG:</strong> <span class="${igClass}">${food.indiceGlucemico}</span></div>`;
        }

        // Carbohidratos
        if (food.carbohidratos !== null && food.carbohidratos !== undefined) {
            detailsHTML += `<div class="food-detail-item">🍞 <strong>Carbohidratos:</strong> <span class="food-carbs">${food.carbohidratos} g</span></div>`;
        }

        detailsHTML += '</div>';

        // Observaciones
        let observacionesHTML = '';
        if (food.observaciones) {
            observacionesHTML = `<div class="food-note">${food.observaciones}</div>`;
        }

        // Badge personalizado
        let customBadge = '';
        if (food.custom) {
            customBadge = '<span style="display: inline-block; padding: 2px 8px; background: rgba(0, 255, 136, 0.2); border-radius: 4px; font-size: 11px; color: #00ff88; margin-left: 8px;">PERSONALIZADO</span>';
        }

        foodItem.innerHTML = `
            <div class="food-name">${food.nombre}${customBadge}</div>
            ${detailsHTML}
            ${observacionesHTML}
        `;

        foodsList.appendChild(foodItem);
    });
};

// ========================================
// RECIPES FUNCTIONALITY
// ========================================

let recipes = [];
let currentRecipeImage = null;
let recognition = null;
let isRecording = false;

// Cargar recetas desde localStorage
function loadRecipes() {
    const saved = localStorage.getItem('recipes');
    if (saved) {
        recipes = JSON.parse(saved);
    }
    displayRecipes();
}

// Guardar recetas en localStorage
function saveRecipes() {
    localStorage.setItem('recipes', JSON.stringify(recipes));
}

// Mostrar recetas en el grid
function displayRecipes() {
    const grid = document.getElementById('recipes-grid');
    if (!grid) return;

    grid.innerHTML = '';

    if (recipes.length === 0) {
        grid.innerHTML = '<p style="text-align: center; color: #a0a0a0; padding: 40px; grid-column: 1 / -1;">No hay recetas guardadas. ¡Añade tu primera receta!</p>';
        return;
    }

    recipes.forEach(recipe => {
        const card = document.createElement('div');
        card.className = 'recipe-card';
        card.onclick = () => viewRecipeDetail(recipe.id);

        let imageHTML = '';
        if (recipe.imagen) {
            imageHTML = `<img src="${recipe.imagen}" alt="${recipe.nombre}" class="recipe-image">`;
        } else {
            imageHTML = '<div class="recipe-image"></div>';
        }

        let nutritionHTML = '';
        if (recipe.racionesHidratos || recipe.pesoPorRacion) {
            nutritionHTML = '<div class="recipe-nutrition-badges">';
            if (recipe.racionesHidratos) {
                nutritionHTML += `<span class="nutrition-badge">🍞 ${recipe.racionesHidratos} raciones</span>`;
            }
            if (recipe.pesoPorRacion) {
                nutritionHTML += `<span class="nutrition-badge">⚖️ ${recipe.pesoPorRacion} = 1 ración</span>`;
            }
            nutritionHTML += '</div>';
        }

        card.innerHTML = `
            ${imageHTML}
            <div class="recipe-card-content">
                <div class="recipe-card-title">${recipe.nombre}</div>
                ${nutritionHTML}
            </div>
        `;

        grid.appendChild(card);
    });
}

// Ver detalle de receta
function viewRecipeDetail(recipeId) {
    const recipe = recipes.find(r => r.id === recipeId);
    if (!recipe) return;

    let detailHTML = `
        <div class="modal-overlay" style="display: flex;" id="recipe-detail-modal">
            <div class="modal-content glass recipe-modal">
                <div class="modal-header">
                    <h2>${recipe.nombre}</h2>
                    <button class="modal-close" onclick="closeRecipeDetail()">✕</button>
                </div>
                <div style="padding: 24px; max-height: 70vh; overflow-y: auto;">
    `;

    if (recipe.imagen) {
        detailHTML += `<img src="${recipe.imagen}" style="width: 100%; border-radius: 12px; margin-bottom: 20px;" alt="${recipe.nombre}">`;
    }

    if (recipe.racionesHidratos || recipe.pesoPorRacion) {
        detailHTML += '<div class="nutrition-section"><h3>🍞 Información Nutricional</h3>';
        if (recipe.racionesHidratos) {
            detailHTML += `<p><strong>Raciones totales:</strong> ${recipe.racionesHidratos}</p>`;
        }
        if (recipe.pesoPorRacion) {
            detailHTML += `<p><strong>Peso por ración:</strong> ${recipe.pesoPorRacion}</p>`;
        }
        detailHTML += '</div>';
    }

    if (recipe.ingredientes) {
        detailHTML += `<h3 style="color: #ff6b6b; margin-top: 20px;">📝 Ingredientes</h3><pre style="white-space: pre-wrap; font-family: inherit; color: #e0e0e0; line-height: 1.6;">${recipe.ingredientes}</pre>`;
    }

    if (recipe.elaboracion) {
        detailHTML += `<h3 style="color: #ff6b6b; margin-top: 20px;">👨‍🍳 Elaboración</h3><pre style="white-space: pre-wrap; font-family: inherit; color: #e0e0e0; line-height: 1.6;">${recipe.elaboracion}</pre>`;
    }

    detailHTML += `
                    <button onclick="deleteRecipe('${recipe.id}')" style="margin-top: 20px; padding: 10px 20px; background: rgba(239, 68, 68, 0.2); border: 1px solid #ef4444; border-radius: 8px; color: #ef4444; cursor: pointer;">🗑️ Eliminar Receta</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', detailHTML);
}

// Cerrar detalle de receta
function closeRecipeDetail() {
    const modal = document.getElementById('recipe-detail-modal');
    if (modal) modal.remove();
}

// Eliminar receta
function deleteRecipe(recipeId) {
    if (confirm('¿Estás seguro de que quieres eliminar esta receta?')) {
        recipes = recipes.filter(r => r.id !== recipeId);
        saveRecipes();
        closeRecipeDetail();
        displayRecipes();
    }
}

// Abrir modal de añadir receta
function openRecipeModal() {
    const modal = document.getElementById('add-recipe-modal');
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    currentRecipeImage = null;
}

// Cerrar modal de añadir receta
function closeRecipeModal() {
    const modal = document.getElementById('add-recipe-modal');
    const form = document.getElementById('add-recipe-form');
    modal.style.display = 'none';
    document.body.style.overflow = '';
    form.reset();
    currentRecipeImage = null;

    // Reset image preview
    document.getElementById('upload-placeholder').style.display = 'block';
    document.getElementById('image-preview').style.display = 'none';

    // Stop voice recognition if active
    if (isRecording) {
        stopVoiceRecognition();
    }
}

// Manejar carga de imagen
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        alert('Por favor selecciona un archivo de imagen válido.');
        return;
    }

    const reader = new FileReader();
    reader.onload = function (e) {
        compressImage(e.target.result, (compressedImage) => {
            currentRecipeImage = compressedImage;
            showImagePreview(compressedImage);
        });
    };
    reader.readAsDataURL(file);
}

// Comprimir imagen para no exceder límites de localStorage
function compressImage(dataUrl, callback) {
    const img = new Image();
    img.onload = function () {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Redimensionar si es muy grande
        const maxSize = 800;
        if (width > maxSize || height > maxSize) {
            if (width > height) {
                height = (height / width) * maxSize;
                width = maxSize;
            } else {
                width = (width / height) * maxSize;
                height = maxSize;
            }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Comprimir a JPEG con calidad 0.7
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
        callback(compressedDataUrl);
    };
    img.src = dataUrl;
}

// Mostrar preview de imagen
function showImagePreview(dataUrl) {
    document.getElementById('upload-placeholder').style.display = 'none';
    document.getElementById('image-preview').style.display = 'block';
    document.getElementById('preview-img').src = dataUrl;
}

// Inicializar Web Speech API
function initSpeechRecognition() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        console.log('Web Speech API no soportada');
        return false;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.lang = 'es-ES';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = function () {
        isRecording = true;
        const voiceBtn = document.getElementById('voice-btn');
        const voiceStatus = document.getElementById('voice-status');
        voiceBtn.classList.add('recording');
        voiceStatus.textContent = 'Grabando...';
    };

    recognition.onresult = function (event) {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript + ' ';
            } else {
                interimTranscript += transcript;
            }
        }

        const textarea = document.getElementById('recipe-preparation');
        if (finalTranscript) {
            // Añadir el texto final al textarea
            const currentText = textarea.value;
            textarea.value = currentText + (currentText ? ' ' : '') + finalTranscript;
        }
    };

    recognition.onerror = function (event) {
        console.error('Error de reconocimiento de voz:', event.error);
        if (event.error === 'no-speech') {
            // No hacer nada, es normal
        } else {
            alert('Error al reconocer voz: ' + event.error);
        }
        stopVoiceRecognition();
    };

    recognition.onend = function () {
        if (isRecording) {
            // Si se detuvo inesperadamente, reiniciar
            try {
                recognition.start();
            } catch (e) {
                stopVoiceRecognition();
            }
        }
    };

    return true;
}

// Iniciar reconocimiento de voz
function startVoiceRecognition() {
    if (!recognition) {
        if (!initSpeechRecognition()) {
            alert('Tu navegador no soporta reconocimiento de voz. Por favor usa Chrome o Edge.');
            return;
        }
    }

    try {
        recognition.start();
    } catch (e) {
        console.error('Error al iniciar reconocimiento:', e);
    }
}

// Detener reconocimiento de voz
function stopVoiceRecognition() {
    if (recognition && isRecording) {
        isRecording = false;
        recognition.stop();
        const voiceBtn = document.getElementById('voice-btn');
        const voiceStatus = document.getElementById('voice-status');
        voiceBtn.classList.remove('recording');
        voiceStatus.textContent = 'Dictar';
    }
}

// Guardar nueva receta
function saveNewRecipe(event) {
    event.preventDefault();

    const nombre = document.getElementById('recipe-name').value.trim();
    if (!nombre) {
        alert('Por favor ingresa un nombre para la receta.');
        return;
    }

    const newRecipe = {
        id: Date.now().toString(),
        nombre: nombre,
        imagen: currentRecipeImage || null,
        racionesHidratos: document.getElementById('recipe-rations').value ? parseFloat(document.getElementById('recipe-rations').value) : null,
        pesoPorRacion: document.getElementById('recipe-portion').value.trim() || null,
        ingredientes: document.getElementById('recipe-ingredients').value.trim() || null,
        elaboracion: document.getElementById('recipe-preparation').value.trim() || null,
        createdAt: new Date().toISOString()
    };

    recipes.push(newRecipe);
    saveRecipes();
    closeRecipeModal();
    displayRecipes();
    alert(`✅ Receta "${nombre}" guardada correctamente!`);
}

// Inicializar aplicación
document.addEventListener('DOMContentLoaded', () => {
    loadState();
    loadCustomFoods(); // Cargar alimentos personalizados
    loadRecipes(); // Cargar recetas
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

    // Event listeners para el modal de añadir alimento
    document.getElementById('add-food-btn').addEventListener('click', openAddFoodModal);
    document.getElementById('close-modal-btn').addEventListener('click', closeAddFoodModal);
    document.getElementById('cancel-food-btn').addEventListener('click', closeAddFoodModal);
    document.getElementById('add-food-form').addEventListener('submit', saveNewFood);

    // Cerrar modal al hacer clic fuera del contenido
    document.getElementById('add-food-modal').addEventListener('click', (e) => {
        if (e.target.id === 'add-food-modal') {
            closeAddFoodModal();
        }
    });

    // Event listeners para recetas
    document.getElementById('add-recipe-btn').addEventListener('click', openRecipeModal);
    document.getElementById('close-recipe-modal-btn').addEventListener('click', closeRecipeModal);
    document.getElementById('cancel-recipe-btn').addEventListener('click', closeRecipeModal);
    document.getElementById('add-recipe-form').addEventListener('submit', saveNewRecipe);

    // Cerrar modal de receta al hacer clic fuera
    document.getElementById('add-recipe-modal').addEventListener('click', (e) => {
        if (e.target.id === 'add-recipe-modal') {
            closeRecipeModal();
        }
    });

    // Event listeners para imagen
    document.getElementById('image-upload-area').addEventListener('click', () => {
        document.getElementById('recipe-image').click();
    });
    document.getElementById('recipe-image').addEventListener('change', handleImageUpload);
    document.getElementById('change-image-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('recipe-image').click();
    });

    // Event listener para voz
    const voiceBtn = document.getElementById('voice-btn');
    voiceBtn.addEventListener('click', () => {
        if (isRecording) {
            stopVoiceRecognition();
        } else {
            startVoiceRecognition();
        }
    });
});
