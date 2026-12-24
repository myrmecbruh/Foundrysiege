# Runs flame.jsx in Photoshop, after flame_bake.py and flame_pack.py. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$js = "var DIR = '" + ((Split-Path $PSScriptRoot) -replace '\\','/') + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'flame.jsx'))
"flame : $($ps.DoJavaScript($js))"
"Documents open after: $($ps.Documents.Count)"
