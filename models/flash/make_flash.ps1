# Muzzle flash pictures: runs the .jsx files here in the open Photoshop, with the helpers of models/hit_fx/scripts/fx_lib.jsx. PNG and PSD land in this folder.
param([string[]]$Only = @('fx_mz_jet','fx_mz_star','fx_mz_arc','fx_mz_shot'))
$ps = New-Object -ComObject Photoshop.Application
$lib = (Get-Content -Raw (Join-Path $PSScriptRoot '..\hit_fx\scripts\fx_lib.jsx')) -replace 'var DIR = "[^"]*"', ('var DIR = "' + ($PSScriptRoot -replace '\\','/') + '/"')
foreach ($n in $Only) { "$n : $($ps.DoJavaScript($lib + "`n" + (Get-Content -Raw (Join-Path $PSScriptRoot "$n.jsx"))))" }
