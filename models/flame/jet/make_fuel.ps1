# Runs fuel.jsx in Photoshop, after fuel.py. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$js = "var DIR = '" + ((Join-Path $PSScriptRoot 'out') -replace '\\','/') + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'fuel.jsx'))
"fuel : $($ps.DoJavaScript($js))"
"Documents open after: $($ps.Documents.Count)"
