# Region landmarks on a PC with Blender and Photoshop:
#   powershell -File make_regions.ps1 -Blender <blender.exe> -Work <work folder> [-Sets 4,5,6,p,c,v,t,k,s,b,j,w,h,o,g] [-PhotoshopOnly]
# Then, where Python has numpy and Pillow: python finish_regions.py <work folder> <game folder>
param([string]$Blender, [string]$Work, [string[]]$Sets = @('4','5','6','p','c','v','t','k','s','b','j','w','h','o','g'), [switch]$PhotoshopOnly)
$ErrorActionPreference = "Stop"
if (-not $PhotoshopOnly) { $ErrorActionPreference = "Continue"; foreach ($s in $Sets) { $py = $(if ($s -match '^\d') { 'bake_regions.py' } elseif ($s -match '[sbj]') { 'grow_giants.py' } elseif ($s -match '[whog]') { 'grow_surf.py' } else { 'grow_reef.py' }); $px = $(if ($s -match '[kjg]') { 1024 } else { 2048 })   # letters: Parasol Reef, Giants' Rest and Glass Surf, grown from seeds
    & $Blender -b --factory-startup --python "$PSScriptRoot/$py" -- $Work $s $px > "$Work/bake$s.log" 2>&1 }; $ErrorActionPreference = "Stop" }
# Photoshop through its Windows COM interface; other open documents are left alone
$ps = New-Object -ComObject Photoshop.Application
$js = "var RG_DIR = '" + ($Work -replace '\\', '/') + "', RG_SETS = ['" + ($Sets -join "','") + "'];`n" + (Get-Content -Raw "$PSScriptRoot/region_ps.jsx")
"regions : $($ps.DoJavaScript($js))"
