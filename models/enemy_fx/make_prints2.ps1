# Finishes the two prints of prints2.py (heavy foot, trail) inside the open Photoshop, the same way as the first two. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$lib = Get-Content -Raw (Join-Path $PSScriptRoot '..\..\hit_fx\scripts\fx_lib.jsx')
foreach ($k in 'heavy', 'drag') {
  $js = $lib + "`nvar KIND = '" + $k + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'fx_print.jsx'))
  "fx_print $k : $($ps.DoJavaScript($js))"
}
"Documents open after: $($ps.Documents.Count)"
