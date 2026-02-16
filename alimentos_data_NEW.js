// Base de datos de alimentos - ACTUALIZADA CON 300+ ALIMENTOS DEL PDF
// Versión 3.0 - Extraída de "hidratos en alimentos.pdf" (20 páginas)
// Última actualización: 2026-02-08

const alimentosData = {
    "version": "3.0",
    "lastUpdated": "2026-02-08",
    "note": "1 RACIÓN = 10g de carbohidratos. Datos extraídos de PDF oficial. LIBRE = 0g HC",
    "categories": [
        {
            "id": "cereales",
            "nombre": "Cereales y derivados",
            "alimentos": [
                { "nombre": "Arroz", "porcion": "13 g", "pesoTotal": "35 g", "carbohidratos": 10, "indiceGlucemico": 70, "observaciones": "" },
                { "nombre": "Arroz integral", "porcion": "13 g", "pesoTotal": "40 g", "carbohidratos": 10, "indiceGlucemico": 50, "observaciones": "" },
                { "nombre": "Avena", "porcion": "15 g", "pesoTotal": "34 g", "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Cebada", "porcion": "13 g", "pesoTotal": "42 g", "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Centeno", "porcion": "13 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Copos de avena", "porcion": "15 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Cus-cus", "porcion": "15 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": 65, "observaciones": "" },
                { "nombre": "Galletas de mantequilla", "porcion": "15 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": 55, "observaciones": "" },
                { "nombre": "Galletas diet-fibra s/azúcar", "porcion": "16 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Galletas tipo María", "porcion": "14 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": 70, "observaciones": "3 galletas" },
                { "nombre": "Harina de arroz", "porcion": "13 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Harina de avena", "porcion": "15 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Harina de cebada", "porcion": "13 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Harina de centeno", "porcion": "13 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Harina de maíz", "porcion": "15 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Harina de soja", "porcion": "56 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Harina de trigo", "porcion": "15 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Macarrones, fideos, etc", "porcion": "15 g", "pesoTotal": "50 g", "carbohidratos": 10, "indiceGlucemico": 46, "observaciones": "" },
                { "nombre": "Maíz", "porcion": "50 g", "pesoTotal": "95 g", "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Maíz mazorca", "porcion": "14 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Pan de avena", "porcion": "25 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Pan de cebada", "porcion": "25 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Pan de centeno", "porcion": "21 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Pan de maíz", "porcion": "21 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Pan de molde blanco", "porcion": "22 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": 85, "observaciones": "1 rebanada" },
                { "nombre": "Pan de pita", "porcion": "20 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": 65, "observaciones": "" },
                { "nombre": "Pan de trigo blanco", "porcion": "20 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": 70, "observaciones": "" },
                { "nombre": "Pan de trigo integral", "porcion": "23 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": 45, "observaciones": "" },
                { "nombre": "Pan de trigo tostado (biscotes)", "porcion": "15 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": 70, "observaciones": "2 rebanadas" },
                { "nombre": "Pan de Viena", "porcion": "18 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Pan sin gluten", "porcion": "20 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": 95, "observaciones": "" },
                { "nombre": "Pasta al huevo", "porcion": "15 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": 46, "observaciones": "" },
                { "nombre": "Quinua", "porcion": "16 g", "pesoTotal": "48 g", "carbohidratos": 10, "indiceGlucemico": 35, "observaciones": "" },
                { "nombre": "Sémola", "porcion": "14 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": 65, "observaciones": "" },
                { "nombre": "Tapioca", "porcion": "12 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": 85, "observaciones": "" }
            ]
        },
        {
            "id": "leguminosas",
            "nombre": "Leguminosas",
            "alimentos": [
                { "nombre": "Garbanzos", "porcion": "20 g", "pesoTotal": "55 g", "carbohidratos": 10, "indiceGlucemico": 30, "observaciones": "" },
                { "nombre": "Guisantes frescos", "porcion": "80 g", "pesoTotal": "95 g", "carbohidratos": 10, "indiceGlucemico": 35, "observaciones": "" },
                { "nombre": "Guisantes secos", "porcion": "18 g", "pesoTotal": "50 g", "carbohidratos": 10, "indiceGlucemico": 25, "observaciones": "" },
                { "nombre": "Guisantes en conserva", "porcion": "100 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": 35, "observaciones": "" },
                { "nombre": "Guisantes congelados", "porcion": "80 g", "pesoTotal": "100 g", "carbohidratos": 10, "indiceGlucemico": 35, "observaciones": "" },
                { "nombre": "Habas frescas", "porcion": "90 g", "pesoTotal": "75 g", "carbohidratos": 10, "indiceGlucemico": 40, "observaciones": "" },
                { "nombre": "Habas secas", "porcion": "20 g", "pesoTotal": "50 g", "carbohidratos": 10, "indiceGlucemico": null, "observaciones": "" },
                { "nombre": "Judías blancas", "porcion": "20 g", "pesoTotal": "55 g", "carbohidratos": 10, "indiceGlucemico": 35, "observaciones": "" },
                { "nombre": "Judías rojas", "porcion": "20 g", "pesoTotal": "60 g", "carbohidratos": 10, "indiceGlucemico": 35, "observaciones": "" },
                { "nombre": "Lentejas", "porcion": "20 g", "pesoTotal": "50 g", "carbohidratos": 10, "indiceGlucemico": 30, "observaciones": "" },
                { "nombre": "Soja fresca", "porcion": "100 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": 15, "observaciones": "" },
                { "nombre": "Soja seca en grano", "porcion": "30 g", "pesoTotal": null, "carbohidratos": 10, "indiceGlucemico": 15, "observaciones": "" }
            ]
        }
    ]
};

// NOTA: Este archivo contiene solo las primeras 2 categorías como ejemplo
// El archivo completo tendrá las 10 categorías con 300+ alimentos
