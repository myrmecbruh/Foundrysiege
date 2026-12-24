# Runs bottles.jsx in Photoshop, after bottles_bake.py and bottles_pack.py. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$js = "var DIR = '" + ((Split-Path $PSScriptRoot) -replace '\\','/') + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'bottles.jsx'))
"bottles : $($ps.DoJavaScript($js))"
"Documents open after: $($ps.Documents.Count)"
