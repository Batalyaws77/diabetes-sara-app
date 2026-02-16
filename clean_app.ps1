# Script para limpiar app.js eliminando el código hardcodeado roto
$content = Get-Content 'app.js' -Raw -Encoding UTF8

# Encontrar la línea donde empieza el código bueno (CSV loader)
$startMarker = '// Cargar y buscar alimentos desde CSV'
$startIndex = $content.IndexOf($startMarker)

if ($startIndex -gt 0) {
    # Encontrar donde termina la función validateState
    $endValidateMarker = 'return true;'
    $endValidateIndex = $content.LastIndexOf($endValidateMarker, $startIndex)
    
    if ($endValidateIndex -gt 0) {
        # Tomar todo hasta el final de validateState
        $beforeBroken = $content.Substring(0, $endValidateIndex + $endValidateMarker.Length + 4)  # +4 para }\r\n
        
        # Tomar todo desde el CSV loader hasta el final
        $afterBroken = $content.Substring($startIndex)
        
        # Unir con comentario limpio
        $cleanContent = $beforeBroken + "`r`n`r`n// Base de datos de alimentos - CARGADA DESDE CSV`r`n`r`n" + $afterBroken
        
        # Guardar backup
        Copy-Item 'app.js' 'app.js.backup'
        
        # Guardar archivo limpio
        $cleanContent | Out-File -FilePath 'app_clean.js' -Encoding UTF8 -NoNewline
        
        Write-Host "✅ Archivo limpio creado: app_clean.js"
        Write-Host "📦 Backup guardado: app.js.backup"
    }
}
