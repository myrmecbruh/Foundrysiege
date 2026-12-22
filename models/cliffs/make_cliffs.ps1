# Cliff rock from start to finish on a PC with Blender, Python (numpy, Pillow) and Photoshop:
#   powershell -File make_cliffs.ps1 -Blender <blender.exe> -Work <work folder> -Game <game folder>
param([string]$Blender, [string]$Work, [string]$Game, [string]$Python = "python")
$ErrorActionPreference = "Stop"; New-Item -ItemType Directory -Force "$Work/ps" | Out-Null
& $Blender -b --factory-startup --python "$PSScriptRoot/bake_cliffs.py" -- $Work 2048
& $Python "$PSScriptRoot/paint_cliffs.py" $Work $Game
# Photoshop through its Windows COM interface; other open documents are left alone
$ps = New-Object -ComObject Photoshop.Application
$js = "var CLIFF_DIR = '" + ($Work -replace '\\', '/') + "';`n" + (Get-Content -Raw "$PSScriptRoot/cliff_ps.jsx")
"cliff : $($ps.DoJavaScript($js))"
& $Python "$PSScriptRoot/finish_cliffs.py" $Work $Game
