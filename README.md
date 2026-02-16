# 💉 Proyecto Sara - Diabetes Control App

Aplicación Web Progresiva (PWA) para el control personalizado de diabetes.

## 🎯 Funcionalidades Implementadas

- ✅ **Calculadora de Insulina Rápida**: Basada en niveles de glucosa y momento del día
- ✅ **Recomendación de Raciones**: Según pautas personalizadas
- ✅ **Recordatorio de Lantus**: Dosis diaria de insulina basal
- ✅ **Base de Alimentos Completa**: Más de 300 alimentos con información detallada:
  - 📏 Peso en crudo por ración
  - 🍳 Peso cocido (si aplica)
  - 📊 Índice glucémico (IG) con código de colores
  - 🍞 Información de carbohidratos
- ✅ **Añadir Alimentos Personalizados**: Formulario para crear nuevos alimentos con campos opcionales
- ✅ **Recetas Personalizadas**: Sección completa para guardar recetas con:
  - 📸 Carga de imágenes desde dispositivo móvil
  - 🍞 Información nutricional (raciones de hidratos y peso por ración)
  - 📝 Ingredientes y elaboración de texto libre
  - 🎤 **Voz a texto** para dictar la elaboración (Web Speech API)
- ✅ **Guías de Glucagón**: Acceso rápido a guías de aplicación de glucagón inyectado y nasal
- ✅ **Sistema de Edición Global**: Modo vista/edición para configurar pautas
- ✅ **Persistencia de Datos**: Guardado automático en localStorage
- ✅ **Diseño Responsive**: Funciona en móvil, tablet y desktop

## 🚀 Estado del Proyecto

**Fase actual:** ✅ Implementación completada (v2.4)  
**Fecha:** 16 de febrero de 2026  
**Estado:** Aplicación funcional con sección de recetas y voz a texto

## 📂 Archivos del Proyecto

### Archivos de la Aplicación

- `index.html` - Estructura completa de la aplicación (3 páginas)
- `styles.css` - Diseño con glassmorphism y gradientes
- `app.js` - Lógica completa (calculadora, edición, búsqueda, persistencia)
- `alimentos-database.json` - Base de datos de alimentos (archivo de respaldo)

### Documentación

Ver carpeta: `C:\Users\Kini\.gemini\antigravity\brain\ad11e230-db15-466c-b77d-d30ce2b2eab7`

- `PROYECTO_SARA.md` - Documento maestro del proyecto
- `walkthrough.md` - Guía completa de uso
- `implementation_plan.md` - Plan de implementación v4.0
- `app_preview.md` - Vista previa visual de pantallas
- `edit_modes.md` - Documentación de modos de edición

## 🎨 Características Técnicas

### Stack Tecnológico

- HTML5 + CSS3 + JavaScript Vanilla
- Sin dependencias externas (funciona sin Node.js)
- LocalStorage para persistencia de datos
- Diseño responsive con CSS Grid y Flexbox

### Base de Datos de Alimentos

- **14 categorías completas**
- **Más de 300 alimentos**
- Detalles de peso crudo/cocido
- Información de carbohidratos por ración

## 🚀 Cómo Usar la Aplicación

### Opción 1: Abrir Directamente

1. Navega a: `C:\Users\Kini\.gemini\antigravity\scratch\sara-diabetes-app`
2. Haz **doble click** en `index.html`
3. La aplicación se abrirá en tu navegador

### Opción 2: Desde el Navegador

1. Abre tu navegador (Chrome, Edge, Firefox)
2. Presiona `Ctrl + O`
3. Selecciona `index.html` de la carpeta del proyecto

## 📱 Funcionalidades por Pantalla

### 1. Dashboard (Inicio)

- Recordatorio de Lantus siempre visible
- Calculadora de insulina y raciones
- Resultados en tiempo real

### 2. Base de Alimentos

- Buscador en tiempo real
- Más de 300 alimentos organizados por categorías
- Información de peso crudo/cocido
- **Botón "Añadir Alimento"** para crear alimentos personalizados
- Formulario con campos opcionales (nombre, categoría, pesos, IG, carbohidratos)
- Los alimentos personalizados se guardan en localStorage
- Badge "PERSONALIZADO" para identificar alimentos custom

### 3. Recetas

- Grid de recetas con imágenes
- **Botón "Añadir Receta"** para crear recetas personalizadas
- Formulario completo con:
  - Carga de imagen desde dispositivo
  - Información nutricional (raciones y peso por ración)
  - Ingredientes (texto libre)
  - Elaboración (texto libre)
  - **Botón de voz a texto** para dictar la elaboración
- Ver detalle completo de cada receta
- Eliminar recetas
- Persistencia en localStorage

### 3. Calculadora de Sensibilidad

- Cálculo automático del Factor de Sensibilidad a la Insulina (FSI)
- Ratios por comida calculados automáticamente
- Información detallada de cada parámetro

### 4. Guías de Glucagón

- Acceso rápido a guías de aplicación de glucagón
- Dos tipos: Inyectado y Nasal
- PDFs descargables para consulta offline
- Información de emergencia para familiares

### 5. Configuración

- Sistema de edición global (modo vista/edición)
- Configuración de dosis Lantus
- Tabla integrada de raciones y matriz de insulina
- Guardado automático

## 📊 Datos Incluidos

### Categorías de Alimentos

1. Cereales y derivados (28)
2. Leguminosas (10)
3. Verduras y hortalizas (24)
4. Tubérculos (6)
5. Frutas frescas (24)
6. Frutos secos (12)
7. Lácteos (27)
8. Bebidas (11)
9. Precocinados (23)
10. Varios (12)
11. Hamburgueserías (9)
12. Pescados y mariscos (12)
13. Carnes y embutidos (13)
14. Azúcares y dulces (14)

## 🔄 Próximos Pasos Opcionales

- [ ] Agregar más alimentos de las fotografías restantes
- [ ] Implementar historial de mediciones
- [ ] Agregar gráficas de glucosa
- [ ] Convertir a PWA con Service Worker
- [ ] Agregar exportar/importar configuración

## 📝 Notas Importantes

- **Persistencia**: Todos los datos se guardan automáticamente en el navegador
- **Formato decimal**: Los valores de insulina usan 2 decimales (ej. 6.25 U)
- **Validación**: Todos los valores se validan antes de guardar
- **Alimentos LIBRE**: Alimentos sin carbohidratos significativos

---

**Última actualización:** 16 de febrero de 2026, 18:00h  
**Versión:** 2.4 - Aplicación con recetas personalizadas y voz a texto

**📍 Ubicación del proyecto:**

```
C:\Users\Kini\.gemini\antigravity\scratch\sara-diabetes-app
```

**📄 Documentación completa:**

```
C:\Users\Kini\.gemini\antigravity\brain\ad11e230-db15-466c-b77d-d30ce2b2eab7\PROYECTO_SARA.md
```
