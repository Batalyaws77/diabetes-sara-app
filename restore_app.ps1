
# Validar archivos
if (-not (Test-Path "app_fixed.js")) { Write-Error "app_fixed.js faltante"; exit 1 }
if (-not (Test-Path "alimentos_data.json")) { Write-Error "alimentos_data.json faltante"; exit 1 }

# Leer contenido original
$content = [System.IO.File]::ReadAllText("$PWD/app_fixed.js", [System.Text.Encoding]::UTF8)

# --- 1. Fix Accents (Latin1/Win1252 Artifacts) ---
$AE = [char]0xC3 # Ã
$content = $content.Replace($AE + [char]0xB3, "$([char]0x00F3)") # ó
$content = $content.Replace($AE + [char]0xA1, "$([char]0x00E1)") # á
$content = $content.Replace($AE + [char]0xA9, "$([char]0x00E9)") # é
$content = $content.Replace($AE + [char]0xAD, "$([char]0x00ED)") # í
$content = $content.Replace($AE + [char]0xBA, "$([char]0x00FA)") # ú
$content = $content.Replace($AE + [char]0xB1, "$([char]0x00F1)") # ñ
$content = $content.Replace($AE + [char]0x2018, "$([char]0x00D1)") # Ñ
$content = $content.Replace($AE + [char]0x201C, "$([char]0x00D3)") # Ó

# Fix "Ã ndice" (Comment) via Regex
$content = $content -replace "\u00C3[\s\S]ndice", "$([char]0x00CD)ndice"

# --- 2. Fix Emojis (Regex Contextual) ---

# 📋 Peso crudo
$content = $content -replace "\u00F0\u0178[\s\S]{0,3}\s*Peso crudo", "$([char]0xD83D)$([char]0xDCCB) Peso crudo"

# ✅ LIBRE
# Mojibake: âœ... (E2 9C 85 -> E2 153 2026)
$content = $content -replace "\u00E2\u0153\u2026", "$([char]0x2705)"

# 🥣 Peso cocido
$content = $content -replace "\u00F0\u0178[\s\S]{0,3}\s*Peso cocido", "$([char]0xD83E)$([char]0xDD63) Peso cocido"

# 📊 IG
$content = $content -replace "\u00F0\u0178[\s\S]{0,3}\s*IG:", "$([char]0xD83D)$([char]0xDCCA) IG:"

# 🍞 Carbohidratos
$BreadEmoji = "$([char]0xD83C)$([char]0xDF5E)"
$content = $content -replace "\u00F0\u0178[\s\S]{0,3}\s*Carbohidratos", "$BreadEmoji Carbohidratos"

# ℹ️ Observaciones
# Mojibake: â „ ¹ ï ¸ ? (E2 201E B9 EF B8 8F?)
$InfoEmoji = "$([char]0x2139)$([char]0xFE0F)"
$content = $content -replace "\u00E2\u201E\u00B9\u00EF\u00B8[\s\S]?", "$InfoEmoji"


# --- 3. Fix Logic Logic (calculateDose) ---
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

$startIndex = $content.IndexOf($markerStart)
if ($startIndex -ge 0) {
    $endIndex = $content.IndexOf($markerEnd, $startIndex)
    if ($endIndex -ge 0) {
        $part1 = $content.Substring(0, $startIndex)
        $part2 = $content.Substring($endIndex + $markerEnd.Length)
        $content = $part1 + $newLogic + $part2
    }
}
else { Write-Warning "Logic block not found" }

# --- 4. Inject Data ---
$jsonData = [System.IO.File]::ReadAllText("$PWD/alimentos_data.json", [System.Text.Encoding]::UTF8)
$dataRegex = 'let alimentosData = \{[\s\S]*?\}\s*;'
$content = $content -replace $dataRegex, "let alimentosData = $jsonData;"

# --- 5. Save ---
[System.IO.File]::WriteAllText("$PWD/app.js", $content, [System.Text.Encoding]::UTF8)
Write-Host "Restaurado con Regex Emojis FINAL v2 OK"
