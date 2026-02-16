$file = 'app.js'
$lines = Get-Content $file
$count = $lines.Count
$keepLines = @()

# Mantener líneas 0 a 226 (índices 0-based, así que 0..226 son líneas 1..227)
for ($i = 0; $i -le 226; $i++) {
    $keepLines += $lines[$i]
}

# Mantener líneas desde 560 hasta el final (línea 561 en adelante, índice 560)
# Verificar si el índice 560 corresponde a "// Cargar y buscar alimentos desde CSV"
if ($lines[560] -match "Cargar y buscar") {
    Write-Host "Found start of valid code at index 560"
}
else {
    # Buscar el índice correcto
    for ($i = 550; $i -lt $lines.Count; $i++) {
        if ($lines[$i] -match "Cargar y buscar alimentos desde CSV") {
            Write-Host "Found start of valid code at index $i"
            $startIndex = $i
            break
        }
    }
}

if ($startIndex) {
    for ($i = $startIndex; $i -lt $lines.Count; $i++) {
        $keepLines += $lines[$i]
    }
    
    $keepLines | Set-Content 'app_fixed.js' -Encoding UTF8
    Write-Host "File fixed successfully"
}
else {
    Write-Host "Could not find start index"
}
