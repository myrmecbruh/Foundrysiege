# The ground drone's shadow picture in Photoshop: out_<look>/sh_drone.png -> fx_shade_<kind>.png (-Look R or I). Needs fx_lib.jsx (models/hit_fx/scripts) and fx_shadow.jsx (models/enemy_fx) beside this file.
param([string]$Look = 'R', [string]$Kind = '')       # -Look S, T or U with -Kind salam, porter ...: that picture is already in place
$k = @{R='rover'; I='imp'}[$Look]; $f = @{R='C'; I='I'}[$Look]
if ($Kind) { $k = $Kind }; $r = (Split-Path $PSScriptRoot) -replace '\\', '/'; if (-not $Kind) { Copy-Item "$r/out_$f/sh_drone.png" "$r/out_$Look/sh_$k.png" -Force }
$ps = New-Object -ComObject Photoshop.Application; $l = (Get-Content -Raw "$PSScriptRoot\fx_lib.jsx") -replace 'var DIR = "[^"]*"', "var DIR = `"$r/out_$Look/`""
"shadow : $($ps.DoJavaScript("$l`nvar KIND='$k',SH_DIR='$r/out_$Look/';`n" + (Get-Content -Raw "$PSScriptRoot\fx_shadow.jsx")))"
