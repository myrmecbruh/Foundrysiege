# Runs fluid.jsx in Photoshop, after fluid_bake.py and fluid_pack.py. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$js = "var DIR = '" + ((Split-Path $PSScriptRoot) -replace '\\','/') + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'fluid.jsx'))
"fluid : $($ps.DoJavaScript($js))"
"Documents open after: $($ps.Documents.Count)"
