# Photoshop part: levels and sharpening, the same for all small parts (equipment/scripts/bit.jsx). Leaves other open documents alone. Writes dnt_c/n/m.jpg into models/dnt/out; copy them to tx/.
$ps = New-Object -ComObject Photoshop.Application
$root = (Split-Path (Split-Path $PSScriptRoot)) -replace '\\','/'
$js = "var DIR = '$root/dnt/out', SET = 'dnt';`n" + (Get-Content -Raw "$root/equipment/scripts/bit.jsx")
"dnt : $($ps.DoJavaScript($js)), documents open after: $($ps.Documents.Count)"
