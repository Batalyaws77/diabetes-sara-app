# Script PowerShell para convertir CSV a JSON
$csv = Import-Csv -Path 'alimentos_COMPLETO_20_paginas.csv' -Encoding UTF8

# Agrupar por categoría
$categories = @{}

foreach ($row in $csv) {
    $categoria = $row.'Categoría'
    $alimento = $row.'Alimento'
    $pesoCrudo = $row.'Peso Crudo'
    $pesoCocido = $row.'Peso Cocido'
    $hc = if ($row.'HC (g)') { [int]$row.'HC (g)' } else { 10 }
    $ig = if ($row.'IG' -and $row.'IG' -ne '') { [int]($row.'IG' -replace '-.*','') } else { $null }
    $obs = $row.'Observaciones'
    
    if (-not $categories.ContainsKey($categoria)) {
        $catId = $categoria.ToLower() -replace ' ','_' -replace 'á','a' -replace 'é','e' -replace 'í','i' -replace 'ó','o' -replace 'ú','u'
        $categories[$categoria] = @{
            id = $catId
            nombre = $categoria
            alimentos = @()
        }
    }
    
    $alimentoObj = @{
        nombre = $alimento
        porcion = $pesoCrudo
        pesoTotal = if ($pesoCocido) { $pesoCocido } else { $pesoCrudo }
        carbohidratos = $hc
        indiceGlucemico = $ig
        observaciones = $obs
    }
    
    $categories[$categoria].alimentos += $alimentoObj
}

# Crear estructura final
$alimentosData = @{
    version = "3.0"
    lastUpdated = (Get-Date -Format "yyyy-MM-dd")
    note = "1 RACIÓN = 10g de carbohidratos. Datos extraídos de PDF oficial. LIBRE = 0g HC"
    categories = @($categories.Values)
}

# Convertir a JSON y guardar
$json = $alimentosData | ConvertTo-Json -Depth 10
$json | Out-File -FilePath 'alimentos.json' -Encoding UTF8

Write-Host "✅ Archivo generado: alimentos.json"
Write-Host "📊 Total categorías: $($categories.Count)"
Write-Host "📊 Total alimentos: $(($categories.Values | ForEach-Object { $_.alimentos.Count } | Measure-Object -Sum).Sum)"
