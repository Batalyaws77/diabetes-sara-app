
$path = "app.js"
if (-not (Test-Path $path)) {
    Write-Error "File not found: $path"
    exit 1
}

# Read bytes directly
$bytes = [System.IO.File]::ReadAllBytes("$PWD/$path")

# Decode as UTF-8 (interpreting the file content as UTF-8 text)
# This gives us the string with the "Garbage" characters (Ã³, etc.)
$garbageString = [System.Text.Encoding]::UTF8.GetString($bytes)

# Encode this string back to bytes using Windows-1252.
# This reverses the double-encoding, recovering the original UTF-8 bytes of the intended characters.
# E.g. Ã³ (C3 83 C2 B3 in hex if viewed as UTF8 bytes of the garbage) -> Windows-1252 -> C3 B3 (which is Ã³ in UTF-8)
# Wait.
# If "ó" (C3 B3) was read as Windows-1252, it became "Ã³" (C3 83 C2 B3 as UTF8).
# So we have "Ã³" characters.
# We want to turn "Ã³" characters back to bytes C3 B3.
# Windows-1252 maps "Ã" to C3 and "³" to B3.
# So yes, getting bytes of "Ã³" via 1252 gives C3 B3.

$fixedBytes = [System.Text.Encoding]::GetEncoding(1252).GetBytes($garbageString)

# Write these bytes back to file
[System.IO.File]::WriteAllBytes("$PWD/$path", $fixedBytes)

Write-Host "File encoding fixed."
