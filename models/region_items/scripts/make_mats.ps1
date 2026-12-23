# Runs mats.jsx in Photoshop, after mats_icons.py, mats_bake.py and mats_pack.py. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$js = "var DIR = '" + ((Split-Path $PSScriptRoot) -replace '\\','/') + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'mats.jsx'))
"mats : $($ps.DoJavaScript($js))"
"Documents open after: $($ps.Documents.Count)"
