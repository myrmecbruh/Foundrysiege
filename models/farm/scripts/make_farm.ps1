# Runs farm.jsx in Photoshop, after farm_bake.py and farm_pack.py. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$js = "var DIR = '" + ((Split-Path $PSScriptRoot) -replace '\\','/') + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'farm.jsx'))
"farm : $($ps.DoJavaScript($js))"
"Documents open after: $($ps.Documents.Count)"
