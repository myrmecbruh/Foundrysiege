# Bake, Photoshop, pack, for both sets. usage: powershell -File run_all.ps1 -Blender "C:\path\to\blender.exe" [-Res 2048]
param([string]$Blender, [int]$Res = 2048)
Set-Location $PSScriptRoot
foreach ($s in 'sunw', 'portw') {
  & $Blender -b --factory-startup --python zt.py -- designs=game.py extra=game_bake.py views=no set=$s res=$Res | Select-String 'RES|Error|Traceback'
  & $Blender -b --factory-startup --python game_pack.py -- layers $s | Select-String 'RES|Error|Traceback'
  $ps = New-Object -ComObject Photoshop.Application
  $dir = ((Join-Path (Split-Path $PSScriptRoot -Parent) $s)) -replace '\\', '/'
  $js = "var POLE_DIR = '" + $dir + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot '..\..\pole\scripts\pole_ps.jsx'))
  "$s : $($ps.DoJavaScript($js))"
  & $Blender -b --factory-startup --python game_pack.py -- game $s | Select-String 'RES|Error|Traceback'
}
