# Runs steel.jsx in Photoshop, after steel_bake.py and steel_paint.py. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$js = "var DIR = '" + ($PSScriptRoot -replace '\\','/') + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'steel.jsx'))
"steel : $($ps.DoJavaScript($js))"
"Documents open after: $($ps.Documents.Count)"
