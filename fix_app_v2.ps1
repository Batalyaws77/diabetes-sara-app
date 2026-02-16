$file = 'app.js'
$lines = Get-Content $file
$part1 = $lines[0..226]
# Asegurarse de que el índice final sea válido
$endIndex = $lines.Count - 1
if ($endIndex -ge 560) {
    $part2 = $lines[560..$endIndex]
    $newContent = $part1 + $part2
    $newContent | Set-Content 'app_fixed.js' -Encoding UTF8
    Write-Host "✅ Fixed file created with $($newContent.Count) lines."
}
else {
    Write-Host "❌ Error: File is too short ($($lines.Count) lines)."
}
