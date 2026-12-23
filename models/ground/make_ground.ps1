# Mineral ground on a PC with Blender and Photoshop:
#   powershell -File make_ground.ps1 -Blender <blender.exe> -Work <work folder> [-Kinds io,co,coal] [-PhotoshopOnly]
# Then, where Python has numpy and Pillow: python finish_ground.py <work folder> <game folder>. The soil heaps: blender -b --python heaps.py -- <game folder>
param([string]$Blender, [string]$Work, [string[]]$Kinds = @("io","co","coal"), [switch]$PhotoshopOnly)
if (-not $PhotoshopOnly) { foreach ($k in $Kinds) { & $Blender -b --factory-startup --python "$PSScriptRoot/bake_ground.py" -- $Work $k 1024 64 > "$Work/bake_$k.log" 2>&1 } }
$ErrorActionPreference = "Stop"
# Photoshop through its Windows COM interface; other open documents are left alone
$ps = New-Object -ComObject Photoshop.Application
$js = "var GR_DIR = '" + ($Work -replace '\\', '/') + "', GR_KINDS = ['" + ($Kinds -join "','") + "'];`n" + (Get-Content -Raw "$PSScriptRoot/ground_ps.jsx")
"ground : $($ps.DoJavaScript($js))"
