# Runs the enemy effect scripts inside the open Photoshop through its Windows COM interface. Needs ..\hit_fx\scripts\fx_lib.jsx and the print_*.png renders from prints.py.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$lib = Get-Content -Raw (Join-Path $PSScriptRoot '..\..\hit_fx\scripts\fx_lib.jsx')
foreach ($j in @(@('fx_print','stalker'), @('fx_print','colossus'), @('fx_kick',''), @('fx_stain',''))) {
  $js = $lib + "`nvar KIND = '" + $j[1] + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot "$($j[0]).jsx"))
  "$($j[0]) $($j[1]) : $($ps.DoJavaScript($js))"
}
"Documents open after: $($ps.Documents.Count)"
