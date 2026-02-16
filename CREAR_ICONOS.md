# Crear Iconos para Sara Diabetes App

## Opción 1: Usar un Generador Online (Más Fácil)

### Favicon.io (Recomendado)

1. Ve a: **<https://favicon.io/favicon-generator/>**
2. Configura:
   - **Text**: `SD` (Sara Diabetes)
   - **Background**: `Rounded`
   - **Font Family**: `Roboto` o similar
   - **Font Size**: `110`
   - **Font Color**: `#00f5ff` (cyan)
   - **Background Color**: `#1a0b2e` (morado oscuro)
   - **Shape**: `Rounded`
3. Clic en **"Download"**
4. Extrae el ZIP
5. Renombra los archivos:
   - `android-chrome-192x192.png` → `icon-192.png`
   - `android-chrome-512x512.png` → `icon-512.png`
6. Copia ambos a la carpeta del proyecto

### Canva (Alternativa)

1. Ve a: **<https://www.canva.com/>**
2. Crea diseño personalizado de 512x512 px
3. Usa plantilla de "App Icon"
4. Personaliza con:
   - Símbolo médico (cruz, corazón)
   - Colores: cyan (#00f5ff) y morado (#1a0b2e)
   - Texto "SD" o símbolo de diabetes
5. Descarga como PNG
6. Redimensiona a 192x192 para el segundo icono

---

## Opción 2: Crear con Emoji (Rápido)

Si solo quieres algo funcional rápido, puedes usar un emoji:

### Usar Emoji to PNG

1. Ve a: **<https://emoji.gg/>** o **<https://emojipedia.org/>**
2. Busca: "medical" o "health" o "syringe"
3. Descarga el emoji en alta resolución
4. Redimensiona a 512x512 y 192x192
5. Guarda como `icon-512.png` e `icon-192.png`

---

## Opción 3: Usar PowerShell para Crear Icono Simple

He creado un script que genera un icono básico usando SVG:

```powershell
# Guardar como: crear-iconos.ps1
# Ejecutar: .\crear-iconos.ps1

$svgContent = @"
<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#a855f7;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#1a0b2e;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="80" fill="url(#grad1)"/>
  <circle cx="256" cy="256" r="140" fill="none" stroke="#00f5ff" stroke-width="20"/>
  <rect x="236" y="156" width="40" height="200" fill="#00f5ff" rx="10"/>
  <rect x="156" y="236" width="200" height="40" fill="#00f5ff" rx="10"/>
  <circle cx="256" cy="256" r="30" fill="#00f5ff"/>
</svg>
"@

# Guardar SVG
$svgContent | Out-File -FilePath "icon.svg" -Encoding UTF8

Write-Host "✅ SVG creado: icon.svg" -ForegroundColor Green
Write-Host ""
Write-Host "Ahora convierte el SVG a PNG usando:" -ForegroundColor Cyan
Write-Host "1. https://cloudconvert.com/svg-to-png" -ForegroundColor Yellow
Write-Host "2. Sube icon.svg" -ForegroundColor Yellow
Write-Host "3. Descarga como PNG de 512x512" -ForegroundColor Yellow
Write-Host "4. Usa https://www.iloveimg.com/resize-image para crear versión 192x192" -ForegroundColor Yellow
"@

# Guardar script
$scriptContent | Out-File -FilePath "C:\Users\Kini\.gemini\antigravity\scratch\sara-diabetes-app\crear-iconos.ps1" -Encoding UTF8
