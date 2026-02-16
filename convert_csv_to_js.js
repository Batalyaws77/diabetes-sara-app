// Script para convertir CSV de alimentos a formato JavaScript
const fs = require('fs');

// Leer CSV
const csvContent = fs.readFileSync('alimentos_COMPLETO_20_paginas.csv', 'utf8');
const lines = csvContent.split('\n').filter(line => line.trim());

// Saltar header
const dataLines = lines.slice(1);

// Agrupar por categoría
const categoriesMap = {};

dataLines.forEach(line => {
    // Parse CSV line (manejo básico de comillas)
    const match = line.match(/^"?([^",]+)"?,("?[^",]*"?),("?[^",]*"?),("?[^",]*"?),("?[^",]*"?),("?[^",]*"?),("?[^",]*"?)/);

    if (!match) return;

    const [_, categoria, alimento, pesoCrudo, pesoCocido, hc, ig, observaciones] = match.map(s => s.replace(/^"|"$/g, '').trim());

    if (!categoria || !alimento) return;

    // Crear categoría si no existe
    if (!categoriesMap[categoria]) {
        categoriesMap[categoria] = {
            nombre: categoria,
            alimentos: []
        };
    }

    // Parsear valores
    const carbohidratos = hc ? parseInt(hc) : 10;
    const indiceGlucemico = ig && ig !== '' ? (ig.includes('-') ? parseInt(ig.split('-')[0]) : parseInt(ig)) : null;

    // Determinar peso cocido (puede ser null o vacío)
    let pesoTotalFinal = pesoCocido && pesoCocido !== '' ? pesoCocido : pesoCrudo;

    // Crear objeto alimento
    const alimentoObj = {
        nombre: alimento,
        porcion: pesoCrudo || '',
        pesoTotal: pesoTotalFinal || '',
        carbohidratos: carbohidratos,
        indiceGlucemico: indiceGlucemico,
        observaciones: observaciones || ''
    };

    categoriesMap[categoria].alimentos.push(alimentoObj);
});

// Mapeo de categorías a IDs
const categoryIdMap = {
    'Cereales y derivados': 'cereales',
    'Leguminosas': 'leguminosas',
    'Tubérculos y hortalizas': 'tuberculos',
    'Frutas frescas': 'frutas',
    'Frutos secos y encurtidos': 'frutos_secos',
    'Lácteos y derivados': 'lacteos',
    'Bebidas sin alcohol': 'bebidas',
    'Precocinados': 'precocinados',
    'Varios': 'varios',
    'Hamburgueserías': 'hamburgueserias'
};

// Convertir a array de categorías
const categories = Object.keys(categoriesMap).map(catName => {
    return {
        id: categoryIdMap[catName] || catName.toLowerCase().replace(/ /g, '_'),
        nombre: catName,
        alimentos: categoriesMap[catName].alimentos
    };
});

// Crear estructura final
const alimentosData = {
    version: '3.0',
    lastUpdated: new Date().toISOString().split('T')[0],
    note: '1 RACIÓN = 10g de carbohidratos. Datos extraídos de PDF oficial.',
    categories: categories
};

// Generar código JavaScript
const jsCode = `// Base de datos de alimentos - ACTUALIZADA CON 300+ ALIMENTOS
const alimentosData = ${JSON.stringify(alimentosData, null, 4)};`;

// Guardar
fs.writeFileSync('alimentos_data_generated.js', jsCode, 'utf8');

console.log('✅ Archivo generado: alimentos_data_generated.js');
console.log(`📊 Total categorías: ${categories.length}`);
console.log(`📊 Total alimentos: ${categories.reduce((sum, cat) => sum + cat.alimentos.length, 0)}`);
