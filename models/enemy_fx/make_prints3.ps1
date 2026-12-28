# Finishes the track strips of prints3.py inside the open Photoshop, the same way as the feet. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$lib = Get-Content -Raw (Join-Path $PSScriptRoot '..\..\hit_fx\scripts\fx_lib.jsx')
foreach ($k in 'strips') {
  $js = $lib + "`nvar KIND = '" + $k + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'fx_print.jsx'))
  "fx_print $k : $($ps.DoJavaScript($js))"
}
"Documents open after: $($ps.Documents.Count)"
