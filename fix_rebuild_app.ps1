
Add-Type -AssemblyName Microsoft.VisualBasic

$csvFile = "$PWD/alimentos_COMPLETO_20_paginas.csv"
$sourceApp = "$PWD/app_fixed.js"
$targetApp = "$PWD/app.js"

Write-Host "Iniciando Reconstrucción..."

# --- 1. PARSE CSV (UTF-8) ---
if (-not (Test-Path $csvFile)) { Write-Error "CSV no encontrado"; exit 1 }
$enc = [System.Text.Encoding]::UTF8
$parser = New-Object Microsoft.VisualBasic.FileIO.TextFieldParser $csvFile, $enc
$parser.TextFieldType = "Delimited"
$parser.SetDelimiters(",")

$categoriesMap = [System.Collections.Specialized.OrderedDictionary]::new()

# Skip header
if (-not $parser.EndOfData) { $null = $parser.ReadFields() }

while (-not $parser.EndOfData) {
    try {
        $fields = $parser.ReadFields()
    }
    catch { continue }
    
    if ($fields.Count -lt 2) { continue }
    $catName = $fields[0].Trim()
    $foodName = $fields[1].Trim()
    if ([string]::IsNullOrWhiteSpace($catName)) { continue }

    # Parse logic from previous verified script
    $pesoCrudo = if ($fields.Count -gt 2) { $fields[2].Trim() } else { "" }
    $pesoCocido = if ($fields.Count -gt 3) { $fields[3].Trim() } else { "" }
    $hcStr = if ($fields.Count -gt 4) { $fields[4] } else { "10" }
    $hc = ($hcStr -replace '[^0-9]', '')
    if ([string]::IsNullOrWhiteSpace($hc)) { $hc = 10 } else { $hc = [int]$hc }

    $igStr = if ($fields.Count -gt 5) { $fields[5] } else { "" }
    $ig = $null
    if (-not [string]::IsNullOrWhiteSpace($igStr)) {
        $igClean = $igStr.Split('-')[0] -replace '[^0-9]', ''
        if ($igClean) { $ig = [int]$igClean }
    }
    
    $obs = if ($fields.Count -gt 6) { $fields[6].Trim() } else { "" }

    if (-not $categoriesMap.Contains($catName)) {
        $cleanId = $catName.ToLower()
        # Simple Replace chain for ID
        $cleanId = $cleanId.Replace(' ', '_').Replace('á', 'a').Replace('é', 'e').Replace('í', 'i').Replace('ó', 'o').Replace('ú', 'u').Replace('ñ', 'n')
        $categoriesMap[$catName] = @{ id = $cleanId; nombre = $catName; alimentos = @() }
    }

    $foodItem = @{
        nombre          = $foodName
        porcion         = $pesoCrudo
        pesoTotal       = if ($pesoCocido) { $pesoCocido } else { $pesoCrudo }
        carbohidratos   = $hc
        indiceGlucemico = $ig
        observaciones   = $obs
    }
    $categoriesMap[$catName].alimentos += $foodItem
}

$startJson = @{
    version    = "3.2"
    note       = "Generado automáticamente. Codificación UTF-8."
    categories = $categoriesMap.Values
}

# Generate JSON string
$jsonString = $startJson | ConvertTo-Json -Depth 5 -Compress
Write-Host "Datos procesados. Tamaño JSON: $($jsonString.Length) chars."

# --- 2. READ SOURCE APP ---
$code = [System.IO.File]::ReadAllText($sourceApp, $enc)

# Remove BOM artifacts if any at start
$code = $code.TrimStart([char]0xFEFF) 

# --- 3. FIX EMOJIS (Using Verified Regex) ---
# Accents Code
$AE = [char]0xC3 
$code = $code.Replace($AE + [char]0xB3, "$([char]0x00F3)") 
$code = $code.Replace($AE + [char]0xA1, "$([char]0x00E1)") 
$code = $code.Replace($AE + [char]0xA9, "$([char]0x00E9)") 
$code = $code.Replace($AE + [char]0xAD, "$([char]0x00ED)") 
$code = $code.Replace($AE + [char]0xBA, "$([char]0x00FA)") 
$code = $code.Replace($AE + [char]0xB1, "$([char]0x00F1)") 
$code = $code.Replace($AE + [char]0x2018, "$([char]0x00D1)") 
$code = $code.Replace($AE + [char]0x201C, "$([char]0x00D3)") 

$code = $code -replace "\u00C3[\s\S]ndice", "$([char]0x00CD)ndice"

# Emojis regex
$code = $code -replace "\u00F0\u0178[\s\S]{0,3}\s*Peso crudo", "$([char]0xD83D)$([char]0xDCCB) Peso crudo"
$code = $code -replace "\u00E2\u0153\u2026", "$([char]0x2705)"
$code = $code -replace 'food-detail-item">\s*\u00E2[\s\S]{0,4}\s*<strong>LIBRE', 'food-detail-item">✅ <strong>LIBRE'
$code = $code -replace "\u00F0\u0178[\s\S]{0,3}\s*Peso cocido", "$([char]0xD83E)$([char]0xDD63) Peso cocido"
$code = $code -replace "\u00F0\u0178[\s\S]{0,3}\s*IG:", "$([char]0xD83D)$([char]0xDCCA) IG:"
$code = $code -replace "\u00F0\u0178[\s\S]{0,3}\s*Carbohidratos", "$([char]0xD83C)$([char]0xDF5E) Carbohidratos"
# Info Emoji: Replace full line
$code = $code -replace 'detallesHTML \+= `<div class="food-detail-item food-note">.*?</div>`;', 'detallesHTML += `<div class="food-detail-item food-note">ℹ️ ${food.observaciones}</div>`;'

# Sensitivity Calculator Fixes
$code = $code -replace "\u00F0\u0178\u201C\u0160", "$([char]0xD83D)$([char]0xDCCA)" # Bar Chart
$code = $code -replace "\u00F0\u0178\u2019\u00A1", "$([char]0xD83D)$([char]0xDCA1)" # Bulb
$code = $code -replace "$([char]0x00C3)\u00B7", "$([char]0x00F7)" # Division Sign




# Logic Fix (calculateDose)
$markerStart = "// Mostrar resultados"
$markerEnd = "document.getElementById('results-card').style.display = 'flex';"
$newLogic = @'
// Mostrar resultados
    document.getElementById('insulin-result').textContent = `${insulin.toFixed(2)} U`;
    document.getElementById('rations-result').textContent = rations;
    document.getElementById('ratio-result').textContent = ratio.toFixed(2);

    // Calcular Correccion (si glucosa > 100)
    let correction = 0;
    if (glucose > 100) {
        correction = (glucose - 100) / fsi;
    }
    // Mostrar Correccion (Unidades) en lugar de FSI (mg/dL)
    document.getElementById('fsi-result').textContent = `${correction.toFixed(2)} U`;
    document.getElementById('results-card').style.display = 'grid';
'@
$sIdx = $code.IndexOf($markerStart)
if ($sIdx -ge 0) {
    $eIdx = $code.IndexOf($markerEnd, $sIdx)
    if ($eIdx -ge 0) {
        $code = $code.Substring(0, $sIdx) + $newLogic + $code.Substring($eIdx + $markerEnd.Length)
    }
}

# --- 4. INJECT DATA ---
# Using Replace with Placeholder to avoid regex/substitution issues
$placeholder = "let alimentosData = PLACEHOLDER_JSON;"
$code = $code -replace 'let alimentosData = \{[\s\S]*?\}\s*;', $placeholder

if ($code.Contains($placeholder)) {
    # Replace literal placeholder with literal JSON + semicolon
    $code = $code.Replace($placeholder, "let alimentosData = $jsonString;")
}
else {
    Write-Warning "Could not find data injection point"
}

# --- 5. WRITE ---
[System.IO.File]::WriteAllText($targetApp, $code, $enc)
Write-Host "Reconstrucción Completa EXITOSA."
