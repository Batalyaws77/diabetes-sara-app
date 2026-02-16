
$jsonContent = Get-Content "alimentos_data.json" -Raw -Encoding UTF8
$appContent = Get-Content "app.js" -Raw -Encoding UTF8

$startMarker = "let alimentosData = "
$endMarker = "let csvLoaded ="

$startIndex = $appContent.IndexOf($startMarker)
$endIndex = $appContent.IndexOf($endMarker)

if ($startIndex -ge 0 -and $endIndex -gt $startIndex) {
    $prefix = $appContent.Substring(0, $startIndex)
    $suffix = $appContent.Substring($endIndex)
    
    # Construct new content: prefix + variable declaration + suffix
    # Note: jsonContent might result in "let alimentosData = { ... }" 
    # We need to make sure we add the semicolon and newlines if they aren't part of suffix start
    
    $newContent = $prefix + "let alimentosData = " + $jsonContent + ";" + [Environment]::NewLine + [Environment]::NewLine + $suffix
    
    $newContent | Set-Content "app.js" -Encoding UTF8
    Write-Host "Successfully updated JSON data in app.js"
}
else {
    Write-Host "Could not find markers in app.js"
    Write-Host "Start Index: $startIndex"
    Write-Host "End Index: $endIndex"
}
