# Runs the scripts inside the open Photoshop through its Windows COM interface.
# Usage: .\make_fx.ps1            (all)   or   .\make_fx.ps1 -Only fx_dust,fx_sheet
param([string[]]$Only = @('fx_spark','fx_flash','fx_dust','fx_scorch','fx_spore','fx_sheet'))
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$lib = Get-Content -Raw (Join-Path $PSScriptRoot 'fx_lib.jsx')
foreach ($n in $Only) {
  $js = $lib + "`n" + (Get-Content -Raw (Join-Path $PSScriptRoot "$n.jsx"))
  $t = Get-Date
  "$n : $($ps.DoJavaScript($js)) ($([math]::Round(((Get-Date)-$t).TotalSeconds,1)) s)"
}
"Documents open after: $($ps.Documents.Count)"
