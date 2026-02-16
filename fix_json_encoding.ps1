
$path = "alimentos_data.json"
if (-not (Test-Path $path)) { Write-Error "File not found: $path"; exit 1 }

# Read bytes
$bytes = [System.IO.File]::ReadAllBytes("$PWD/$path")
# Decode as UTF-8 to check for corruption patterns
$text = [System.Text.Encoding]::UTF8.GetString($bytes)

# Check for "Ã" (U+00C3) which is a common artifact of Double Encoding
# e.g. "ó" (C3 B3) -> read as 1252 -> "Ã" + "³" -> saved as UTF8 -> "Ã³" (C3 83 C2 B3)
if ($text.Contains([char]0x00C3)) {
    Write-Host "Double encoding detected. Fixing..."
    
    # The 'text' variable contains the corrupted string (e.g. "PurÃ©").
    # We want to get the bytes of this string as if it were Windows-1252.
    # This reverses the wrong decoding that happened previously.
    $originalBytes = [System.Text.Encoding]::GetEncoding(1252).GetBytes($text)
    
    # Save these bytes directly. These are the valid UTF-8 bytes of the original content.
    [System.IO.File]::WriteAllBytes("$PWD/$path", $originalBytes)
    Write-Host "Fixed $path encoding."
}
else {
    Write-Host "No double encoding pattern detected in $path."
}
