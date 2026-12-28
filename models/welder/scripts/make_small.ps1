# Runs small.jsx in Photoshop, after weld_bake.py and weld_pack.py. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$js = "var DIR = '" + ((Split-Path $PSScriptRoot) -replace '\\','/') + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'small.jsx'))
"small : $($ps.DoJavaScript($js))"
"Documents open after: $($ps.Documents.Count)"
