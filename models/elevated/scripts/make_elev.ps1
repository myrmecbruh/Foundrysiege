# Runs elev_ps.jsx inside Photoshop through its Windows COM interface. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$dir = (Split-Path $PSScriptRoot -Parent) -replace '\\\\','/' -replace '\\','/'
$js = "var ELEV_DIR = '" + $dir + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'elev_ps.jsx'))
"elev : $($ps.DoJavaScript($js))"
"Documents open after: $($ps.Documents.Count)"
