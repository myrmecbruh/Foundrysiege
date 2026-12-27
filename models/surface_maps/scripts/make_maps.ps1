# Runs maps.jsx in Photoshop on every out\*_n.png, after maps.py and steel.py, then copies the jpgs into the game's tx folder. Leaves other open documents alone.
$dir = Split-Path $PSScriptRoot; $tx = Join-Path $dir '..\..\tx'
$list = Get-ChildItem (Join-Path $dir 'out') -Filter *_n.png | ForEach-Object { $_.BaseName }
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$js = "var DIR = '" + ($dir -replace '\\','/') + "', LIST = ['" + ($list -join "','") + "'];`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'maps.jsx'))
$r = $ps.DoJavaScript($js); "maps : $r"; "Documents open after: $($ps.Documents.Count)"; if ($r -ne 'ok') { exit 1 }
foreach ($n in $list) { Copy-Item (Join-Path $dir "out\$n.jpg") (Join-Path $tx "$n.jpg") -Force }
if ($list -contains 'scr_n') { foreach ($k in 'scr2','scr3') { Copy-Item (Join-Path $dir 'out\scr_n.jpg') (Join-Path $tx "${k}_n.jpg") -Force } } # the three screen sheets share one glass
