# The ground drone's shadow picture in Photoshop: out_C/sh_drone.png -> out_R/fx_shade_rover.png. Needs fx_lib.jsx (models/hit_fx/scripts) and fx_shadow.jsx (models/enemy_fx) beside this file.
$r = (Split-Path $PSScriptRoot) -replace '\\', '/'; Copy-Item "$r/out_C/sh_drone.png" "$r/out_R/sh_rover.png" -Force
$ps = New-Object -ComObject Photoshop.Application; $l = (Get-Content -Raw "$PSScriptRoot\fx_lib.jsx") -replace 'var DIR = "[^"]*"', "var DIR = `"$r/out_R/`""
"shadow : $($ps.DoJavaScript("$l`nvar KIND='rover',SH_DIR='$r/out_R/';`n" + (Get-Content -Raw "$PSScriptRoot\fx_shadow.jsx")))"
