# Runs hqplug.jsx in Photoshop, after hqplug_bake.py and hqplug_pack.py. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$js = "var DIR = '" + ((Split-Path $PSScriptRoot) -replace '\\','/') + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'hqplug.jsx'))
"hqplug : $($ps.DoJavaScript($js))"
"Documents open after: $($ps.Documents.Count)"
