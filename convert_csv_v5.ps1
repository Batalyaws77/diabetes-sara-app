
Add-Type -AssemblyName Microsoft.VisualBasic

$csvFile = "alimentos_COMPLETO_20_paginas.csv"
# Force UTF8 reading
$encoding = [System.Text.Encoding]::UTF8
$parser = New-Object Microsoft.VisualBasic.FileIO.TextFieldParser $csvFile, $encoding
$parser.TextFieldType = "Delimited"
$parser.SetDelimiters(",")

$json = @{
    version     = "3.2"
    lastUpdated = "2026-02-08"
    note        = "1 RACION = 10g de carbohidratos. Generado desde CSV con codificación UTF-8."
    categories  = @()
}

$categoriesMap = [System.Collections.Specialized.OrderedDictionary]::new()

if (-not $parser.EndOfData) {
    $header = $parser.ReadFields()
}

while (-not $parser.EndOfData) {
    $fields = $parser.ReadFields()
    if ($fields.Count -lt 2) { continue }

    $catName = $fields[0].Trim()
    $foodName = $fields[1].Trim()
    
    if ([string]::IsNullOrWhiteSpace($catName) -or [string]::IsNullOrWhiteSpace($foodName)) { continue }

    $pesoCrudo = if ($fields.Count -gt 2) { $fields[2].Trim() } else { "" }
    $pesoCocido = if ($fields.Count -gt 3) { $fields[3].Trim() } else { "" }
    
    $hcStr = if ($fields.Count -gt 4) { $fields[4] } else { "10" }
    $hc = $hcStr -replace '[^0-9]', ''
    if ([string]::IsNullOrWhiteSpace($hc)) { $hc = 10 } else { $hc = [int]$hc }

    $igStr = if ($fields.Count -gt 5) { $fields[5] } else { "" }
    $ig = $null
    if (-not [string]::IsNullOrWhiteSpace($igStr)) {
        $igPart = $igStr.Split('-')[0]
        $igClean = $igPart -replace '[^0-9]', ''
        if (-not [string]::IsNullOrWhiteSpace($igClean)) {
            $ig = [int]$igClean
        }
    }

    $obs = if ($fields.Count -gt 6) { $fields[6].Trim() } else { "" }

    if (-not $categoriesMap.Contains($catName)) {
        $cleanId = $catName.ToLower()
        $cleanId = $cleanId.Replace(' ', '_').Replace('á', 'a').Replace('é', 'e').Replace('í', 'i').Replace('ó', 'o').Replace('ú', 'u').Replace('ñ', 'n')
        
        $categoriesMap[$catName] = @{
            id        = $cleanId
            nombre    = $catName
            alimentos = @()
        }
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

$json.categories = $categoriesMap.Values
$jsonContent = $json | ConvertTo-Json -Depth 5 -Compress
# Write with BOM to ensure subsequent reads detect UTF8 correctly if standard tools are used,
# or just standard UTF8. PowerShell Set-Content defaults vary. 
# Using [System.IO.File]::WriteAllText to be absolutely sure.
[System.IO.File]::WriteAllText("$PWD/alimentos_data.json", $jsonContent, [System.Text.Encoding]::UTF8)
Write-Host "JSON generated successfully with maintained order and UTF-8"
