
$csvContent = Get-Content "alimentos_COMPLETO_20_paginas.csv" -Encoding UTF8
$headers = $csvContent[0].Split(',')
$json = @{
    version     = "3.0"
    lastUpdated = "2026-02-08"
    note        = "1 RACIÓN = 10g de carbohidratos. Generado desde CSV."
    categories  = @()
}
$categoriesMap = @{}

for ($i = 1; $i -lt $csvContent.Count; $i++) {
    $line = $csvContent[$i]
    if ([string]::IsNullOrWhiteSpace($line)) { continue }
    
    # Simple CSV parse (handling quotes basic)
    $parts = $line -split ',(?=(?:[^"]*"[^"]*")*[^"]*$)'
    
    $catName = $parts[0].Trim('"')
    $foodName = $parts[1].Trim('"')
    if (-not $catName -or -not $foodName) { continue }
    
    $pesoCrudo = $parts[2].Trim('"')
    $pesoCocido = $parts[3].Trim('"')
    $hc = if ($parts[4]) { $parts[4].Trim('"') -replace '[^0-9]', '' } else { 10 }
    $ig = if ($parts[5]) { $parts[5].Trim('"').Split('-')[0] -replace '[^0-9]', '' } else { $null }
    $obs = if ($parts[6]) { $parts[6].Trim('"') } else { "" }
    
    if (-not $categoriesMap.ContainsKey($catName)) {
        $categoriesMap[$catName] = @{
            id        = $catName.ToLower() -replace ' ', '_' -replace 'á', 'a' -replace 'é', 'e' -replace 'í', 'i' -replace 'ó', 'o' -replace 'ú', 'u'
            nombre    = $catName
            alimentos = @()
        }
    }
    
    $foodItem = @{
        nombre          = $foodName
        porcion         = $pesoCrudo
        pesoTotal       = if ($pesoCocido) { $pesoCocido } else { $pesoCrudo }
        carbohidratos   = if ($hc) { [int]$hc } else { 0 }
        indiceGlucemico = if ($ig) { [int]$ig } else { $null }
        observaciones   = $obs
    }
    
    $categoriesMap[$catName].alimentos += $foodItem
}

$json.categories = $categoriesMap.Values | Sort-Object nombre
$json | ConvertTo-Json -Depth 5 -Compress | Set-Content "alimentos_data.json" -Encoding UTF8
Write-Host "JSON generated successfully"
