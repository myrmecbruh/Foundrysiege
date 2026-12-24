# Runs drone.jsx in Photoshop, after drone_bake.py and drone_pack.py. Leaves other open documents alone.
param([string]$Look = 'A')
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$js = "var LOOK = '$Look', DIR = '" + ((Split-Path $PSScriptRoot) -replace '\\','/') + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'drone.jsx'))
"drone : $($ps.DoJavaScript($js))"
"Documents open after: $($ps.Documents.Count)"
