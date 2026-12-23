# Region deposits on a PC with Blender and Photoshop (needs ../regions beside this folder):
#   powershell -File make_deposits.ps1 -Blender <blender.exe> -Work <work folder> [-Sets 7,8,9,10,11,12] [-PhotoshopOnly]
# Then, where Python has numpy and Pillow: python finish_deposits.py <work folder> <game folder>. Their ground: models/ground with -Kinds sap,shell,quartz,salt,lode,ember
param([string]$Blender, [string]$Work, [int[]]$Sets = @(7,8,9,10,11,12), [switch]$PhotoshopOnly)
if (-not $PhotoshopOnly) { foreach ($s in $Sets) { & $Blender -b --factory-startup --python "$PSScriptRoot/bake_deposits.py" -- $Work $s 2048 > "$Work/bake$s.log" 2>&1 } }
$ErrorActionPreference = "Stop"
$ps = New-Object -ComObject Photoshop.Application
$js = "var RG_DIR = '" + ($Work -replace '\\', '/') + "', RG_SETS = [" + ($Sets -join ",") + "];`n" + (Get-Content -Raw "$PSScriptRoot/../regions/region_ps.jsx")
"deposits : $($ps.DoJavaScript($js))"
