# Runs water.jsx in Photoshop, after water_tiles.py. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$js = "var DIR = '" + ((Split-Path $PSScriptRoot) -replace '\\','/') + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'water.jsx'))
"water : $($ps.DoJavaScript($js))"
"Documents open after: $($ps.Documents.Count)"
