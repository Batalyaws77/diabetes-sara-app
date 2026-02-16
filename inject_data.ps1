
$jsonContent = Get-Content "alimentos_data.json" -Raw -Encoding UTF8
$appContent = Get-Content "app.js" -Raw -Encoding UTF8

# Construct the JS assignment string from the JSON
$jsData = "let alimentosData = $jsonContent;"

# Regex to find the existing alimentosData declaration
# It looks like: let alimentosData = { ... };
# We'll use a specific marker if possible, or a regex
$pattern = 'let alimentosData = \{[\s\S]*?categories:\s*\[\]\s*\};'

if ($appContent -match $pattern) {
    $newAppContent = $appContent -replace $pattern, $jsData
    
    # Also set csvLoaded to true so it doesn't try to fetch
    $newAppContent = $newAppContent -replace 'let csvLoaded = false;', 'let csvLoaded = true;'
    
    $newAppContent | Set-Content "app.js" -Encoding UTF8
    Write-Host "Successfully injected JSON data into app.js"
}
else {
    Write-Host "Could not find alimentosData placeholder to replace"
}
