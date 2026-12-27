# Runs wander.jsx in Photoshop, after wander_bake.py and wander_pack.py; with -Shade the shadow picture instead (out_<look>/sh_wander.png). Leaves other open documents alone.
param([string]$Looks = 'ABCDEFGHIJKL', [string]$Shade = '')
$ps = New-Object -ComObject Photoshop.Application; $r = (Split-Path $PSScriptRoot) -replace '\\','/'
if ($Shade) {
  $l = (Get-Content -Raw "$PSScriptRoot\fx_lib.jsx") -replace 'var DIR = "[^"]*"', "var DIR = `"$r/out_$Shade/`""
  "shadow : $($ps.DoJavaScript("$l`nvar KIND='wander',SH_DIR='$r/out_$Shade/';`n" + (Get-Content -Raw "$PSScriptRoot\fx_shadow.jsx")))"
} else { "wander : $($ps.DoJavaScript("var LOOKS = '$Looks', DIR = '$r';`n" + (Get-Content -Raw "$PSScriptRoot\wander.jsx")))" }
