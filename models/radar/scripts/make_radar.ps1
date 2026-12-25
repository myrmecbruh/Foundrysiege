# Runs radar.jsx in Photoshop, after radar_bake.py and radar_pack.py. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$js = "var DIR = '" + ((Split-Path $PSScriptRoot) -replace '\\','/') + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'radar.jsx'))
"radar : $($ps.DoJavaScript($js))"
"Documents open after: $($ps.Documents.Count)"
