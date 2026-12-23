# Region landmarks on a PC with Blender and Photoshop:
#   powershell -File make_regions.ps1 -Blender <blender.exe> -Work <work folder> [-Sets 3,4,5,6,p,c,v,t,k,s,b,j] [-PhotoshopOnly]
# Then, where Python has numpy and Pillow: python finish_regions.py <work folder> <game folder>
param([string]$Blender, [string]$Work, [string[]]$Sets = @('3','4','5','6','p','c','v','t','k','s','b','j'), [switch]$PhotoshopOnly)
$ErrorActionPreference = "Stop"
if (-not $PhotoshopOnly) { $ErrorActionPreference = "Continue"; foreach ($s in $Sets) { $py = $(if ($s -match '^\d') { 'bake_regions.py' } elseif ($s -match '[sbj]') { 'grow_giants.py' } else { 'grow_reef.py' }); $px = $(if ($s -match '[kj]') { 1024 } else { 2048 })   # letters: Parasol Reef and Giants' Rest, grown from seeds
    & $Blender -b --factory-startup --python "$PSScriptRoot/$py" -- $Work $s $px > "$Work/bake$s.log" 2>&1 }; $ErrorActionPreference = "Stop" }
# Photoshop through its Windows COM interface; other open documents are left alone
$ps = New-Object -ComObject Photoshop.Application
$js = "var RG_DIR = '" + ($Work -replace '\\', '/') + "', RG_SETS = ['" + ($Sets -join "','") + "'];`n" + (Get-Content -Raw "$PSScriptRoot/region_ps.jsx")
"regions : $($ps.DoJavaScript($js))"
