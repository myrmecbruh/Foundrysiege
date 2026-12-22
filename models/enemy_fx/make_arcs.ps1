# Paints the electric arcs and the nerve flare inside the open Photoshop through its Windows COM interface. Needs ..\..\hit_fx\scripts\fx_lib.jsx.
# Usage: make_arcs.ps1            all five
#        make_arcs.ps1 arc1 flare only these
param([Parameter(ValueFromRemainingArguments = $true)][string[]]$Kinds = @('arc0', 'arc1', 'arc2', 'arc3', 'flare'))
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$lib = Get-Content -Raw (Join-Path $PSScriptRoot '..\..\hit_fx\scripts\fx_lib.jsx')
$arc = Get-Content -Raw (Join-Path $PSScriptRoot 'fx_arc.jsx')
foreach ($k in $Kinds) { "fx_$k : $($ps.DoJavaScript($lib + "`nvar KIND = '$k';`n" + $arc))" }
"Documents open after: $($ps.Documents.Count)"
