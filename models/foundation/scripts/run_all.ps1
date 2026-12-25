# Bake, Photoshop, pack. usage: powershell -File run_all.ps1 -Blender "C:\path\to\blender.exe"
param([string]$Blender)
Set-Location $PSScriptRoot
& $Blender -b --factory-startup --python zt.py -- designs=found.py extra=found_bake.py views=no res=1024 | Select-String 'RES|Error|Traceback'
& $Blender -b --factory-startup --python found_pack.py -- layers | Select-String 'RES|Error|Traceback'
& "$PSScriptRoot\make_found.ps1"
& $Blender -b --factory-startup --python found_pack.py -- game | Select-String 'RES|Error|Traceback'
