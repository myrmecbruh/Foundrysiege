# Region landmarks on a PC with Blender and Photoshop:
#   powershell -File make_regions.ps1 -Blender <blender.exe> -Work <work folder> [-Sets p,c,v,t,k,s,b,j,w,h,o,g,m,y,f,q,u,d,n,r,e,a,i,l,x,z] [-PhotoshopOnly]
# Then, where Python has numpy and Pillow: python finish_regions.py <work folder> <game folder>
param([string]$Blender, [string]$Work, [string[]]$Sets = @('p','c','v','t','k','s','b','j','w','h','o','g','m','y','f','q','u','d','n','r','e','a','i','l','x','z'), [switch]$PhotoshopOnly)
$ErrorActionPreference = "Stop"
if (-not $PhotoshopOnly) { $ErrorActionPreference = "Continue"; foreach ($s in $Sets) { $py = $(if ($s -match '[sbj]') { 'grow_giants.py' } elseif ($s -match '[whog]') { 'grow_surf.py' } elseif ($s -match '[myfq]') { 'grow_brine.py' } elseif ($s -match '[udnre]') { 'grow_lode.py' } elseif ($s -match '[ailxz]') { 'grow_ember.py' } else { 'grow_reef.py' }); $px = $(if ($s -match '[kjgqez]') { 1024 } else { 2048 })   # letters: Parasol Reef, Giants' Rest, Glass Surf, Brine Stairs, Lodestone Thicket and Ember Columns, grown from seeds
    & $Blender -b --factory-startup --python "$PSScriptRoot/$py" -- $Work $s $px > "$Work/bake$s.log" 2>&1 }; $ErrorActionPreference = "Stop" }
# Photoshop through its Windows COM interface; other open documents are left alone
$ps = New-Object -ComObject Photoshop.Application
$js = "var RG_DIR = '" + ($Work -replace '\\', '/') + "', RG_SETS = ['" + ($Sets -join "','") + "'];`n" + (Get-Content -Raw "$PSScriptRoot/region_ps.jsx")
"regions : $($ps.DoJavaScript($js))"
