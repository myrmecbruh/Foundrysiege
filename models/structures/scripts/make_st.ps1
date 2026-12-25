# Runs st_ps.jsx inside Photoshop through its Windows COM interface, once per set. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$dir = (Split-Path $PSScriptRoot -Parent) -replace '\\\\','/' -replace '\\','/'
foreach ($s in 'stra','strb') {
  $js = "var ST_DIR = '" + $dir + "', ST_SET = '" + $s + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'st_ps.jsx'))
  "$s : $($ps.DoJavaScript($js))"
}
"icons : $($ps.DoJavaScript("var ST_DIR = '" + $dir + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'st_icons.jsx'))))"
"Documents open after: $($ps.Documents.Count)"
