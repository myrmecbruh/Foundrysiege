# Blender bake, Photoshop finish (cable_ps.jsx of models/cable), pack. All scripts lie in -Root\scripts. Leaves documents open in Photoshop alone.
param([string]$Root, [string]$Blender)
$s = "$Root\scripts"; & $Blender -b --factory-startup -P "$s\plug.py" -- $Root 2>&1 | Select-String 'RES|Error|line'
$ps = New-Object -ComObject Photoshop.Application; $r = $Root -replace '\\', '/'
$ps.DoJavaScript("var CABLE_DIR = '$r';`n" + ((Get-Content -Raw "$s\cable_ps.jsx") -replace 'cable\.psd', 'plug.psd'))
& $Blender -b --factory-startup -P "$s\plug_pack.py" -- $Root 2>&1 | Select-String 'RES|Error|line'
