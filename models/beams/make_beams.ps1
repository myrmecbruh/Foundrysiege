# Zapper beams, weld trail, arc tower lightning and the Zapper's bolt: runs the scripts in the open Photoshop. PNG and PSD land in this folder.
# Usage: make_beams.ps1            all        make_beams.ps1 -Only bead,bolt1
param([string[]]$Only = @('beam_mine', 'beam_weld', 'bead', 'bolt0', 'bolt1', 'bolt2', 'arcv0', 'arcv1', 'arcv2'))
$ps = New-Object -ComObject Photoshop.Application
$dir = ($PSScriptRoot -replace '\\', '/') + '/'
$lib = (Get-Content -Raw (Join-Path $PSScriptRoot '..\hit_fx\scripts\fx_lib.jsx')) -replace 'var DIR = "[^"]*"', "var DIR = `"$dir`""
$beam = Get-Content -Raw (Join-Path $PSScriptRoot 'fx_beam.jsx'); $arc = Get-Content -Raw (Join-Path $PSScriptRoot '..\enemy_fx\fx_arc.jsx')
$tone = @{ bolt = '[[40,120,255],[70,160,255],[176,222,255],[250,253,255]]'; arcv = '[[118,60,255],[150,96,255],[214,192,255],[253,250,255]]' }
$seed = @{ bolt0 = 3301; bolt1 = 6121; bolt2 = 1709; arcv0 = 4457; arcv1 = 9011; arcv2 = 2239 }
foreach ($k in $Only) {
  $t = Get-Date
  if ($seed.ContainsKey($k)) { $i = $k.Substring($k.Length - 1); $js = "$lib`nvar KIND='arc$i',OUT_NAME='fx_$k',OUT_DIR='$dir',SEED=$($seed[$k]),TONE=$($tone[$k.Substring(0, 4)]);`n$arc" } else { $js = "$lib`nvar KIND='$k';`n$beam" }
  "fx_$k : $($ps.DoJavaScript($js)) ($([math]::Round(((Get-Date) - $t).TotalSeconds)) s)"
}
