// Script auxiliar para formatear datos del PDF
// Uso: Copia texto del PDF y pégalo en la función parseFromPDF()

function parseFromPDF(textoPDF) {
    // Este script ayuda a convertir texto copiado del PDF en formato JSON
    // Ejemplo de uso:
    // const texto = "Arroz 11.5g 35g 70";
    // parseFromPDF(texto);

    console.log("Texto a parsear:", textoPDF);

    // Aquí puedes agregar lógica para parsear el texto
    // según el formato específico del PDF

    return {
        nombre: "",
        porcion: "",
        pesoTotal: "",
        indiceGlucemico: null,
        carbohidratos: 10
    };
}

// Ejemplo de uso:
// parseFromPDF("Arroz 11.5g 35g IG:70");
