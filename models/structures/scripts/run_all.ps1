# Bake, Photoshop, pack. usage: powershell -File run_all.ps1 -Blender "C:\path\to\blender.exe"
param([string]$Blender)
Set-Location $PSScriptRoot
foreach ($s in 'stra','strb') {
  & $Blender -b --factory-startup --python zt.py -- designs=st_game.py extra=st_bake.py views=no res=3072 set=$s | Select-String 'RES|Error|Traceback'
  & $Blender -b --factory-startup --python st_pack.py -- layers set=$s | Select-String 'RES|Error|Traceback'
}
& $Blender -b --factory-startup --python zt.py -- designs=pieces.py extra=st_icons.py only=floorB,wallA,wallB,wallC,rampB,roofC views=no | Select-String 'RES|Error|Traceback'
& "$PSScriptRoot\make_st.ps1"
foreach ($s in 'stra','strb') { & $Blender -b --factory-startup --python st_pack.py -- game set=$s | Select-String 'RES|Error|Traceback' }
