# Everything of v1.87 that Photoshop finishes: cable pictures, enemy shadows, invasion pillar. Runs in the open Photoshop, leaves other documents alone.
# -Root = folder that holds cable\, shadows\, markers\ ; -Lib = fx_lib.jsx of models/hit_fx/scripts
param([string]$Root, [string]$Lib, [string[]]$Only = @('cable', 'pillar', 'stalker', 'wraith', 'colossus', 'fabricator'))
$ps = New-Object -ComObject Photoshop.Application; $r = ($Root -replace '\\', '/').TrimEnd('/')
foreach ($k in $Only) {
  $t = Get-Date
  if ($k -eq 'cable') { $js = "var CABLE_DIR = '$r/cable';`n" + (Get-Content -Raw "$Root\cable\cable_ps.jsx") }
  else { $sub = if ($k -eq 'pillar') { 'markers' } else { 'shadows' }; $l = (Get-Content -Raw $Lib) -replace 'var DIR = "[^"]*"', "var DIR = `"$r/$sub/`""; $f = if ($k -eq 'pillar') { "$Root\markers\fx_pillar.jsx" } else { "$Root\shadows\fx_shadow.jsx" }; $js = "$l`nvar KIND='$k',SH_DIR='$r/shadows/';`n" + (Get-Content -Raw $f) }
  "$k : $($ps.DoJavaScript($js)) ($([math]::Round(((Get-Date) - $t).TotalSeconds)) s)"
}
