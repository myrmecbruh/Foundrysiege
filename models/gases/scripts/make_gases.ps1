# Runs gases.jsx in Photoshop, after gases_bake.py and gases_pack.py. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$js = "var DIR = '" + ((Split-Path $PSScriptRoot) -replace '\\','/') + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'gases.jsx'))
"gases : $($ps.DoJavaScript($js))"
"Documents open after: $($ps.Documents.Count)"
