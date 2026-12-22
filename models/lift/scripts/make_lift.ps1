# Runs lift_ps.jsx inside Photoshop through its Windows COM interface. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$dir = (Split-Path $PSScriptRoot -Parent) -replace '\\\\','/' -replace '\\','/'
$js = "var LIFT_DIR = '" + $dir + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'lift_ps.jsx'))
"lift : $($ps.DoJavaScript($js))"
"Documents open after: $($ps.Documents.Count)"
