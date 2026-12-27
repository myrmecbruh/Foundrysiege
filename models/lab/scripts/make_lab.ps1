# Runs lab.jsx in Photoshop, after lab_bake.py and lab_pack.py. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$js = "var DIR = '" + ((Split-Path $PSScriptRoot) -replace '\\','/') + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'lab.jsx'))
"lab : $($ps.DoJavaScript($js))"
"Documents open after: $($ps.Documents.Count)"
