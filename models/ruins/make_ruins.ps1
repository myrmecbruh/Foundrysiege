# Ruins on a PC with Blender and Photoshop. -Root: work folder, its scripts folder holds this file, ruins.py, more.py, ruins_pack.py, icons.jsx and cable_ps.jsx, cable_pack.py of models/cable
param([string]$Root, [string]$Blender, [string[]]$Sets = @('wreck','post','relic','wreck2','post2'))
$s = "$Root\scripts"; $r = $Root -replace '\\', '/'
foreach ($k in $Sets) { $px = $(if ($k -eq 'relic') { 1024 } else { 2048 }); & $Blender -b --factory-startup -P "$s\ruins.py" -- $Root $k $px 2>&1 | Select-String 'RES|Error|line'; & $Blender -b --factory-startup -P "$s\ruins.py" -- $Root $k $px icons 2>&1 | Select-String 'Error|line' }
$ps = New-Object -ComObject Photoshop.Application
foreach ($k in $Sets) { "$k : " + $ps.DoJavaScript("var CABLE_DIR = '$r/$k';`n" + ((Get-Content -Raw "$s\cable_ps.jsx") -replace 'cable\.psd', "$k.psd")) }
"icons : " + $ps.DoJavaScript("var ICON_DIRS = ['" + (($Sets | ForEach-Object { "$r/$_/icons" }) -join "','") + "'];`n" + (Get-Content -Raw "$s\icons.jsx"))
& $Blender -b --factory-startup -P "$s\ruins_pack.py" -- $Root 2>&1 | Select-String 'RES|Error|line'
