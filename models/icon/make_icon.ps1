param([string]$Only = 'ABCDEF')
$ps = New-Object -ComObject Photoshop.Application; $r = $PSScriptRoot -replace '\\', '/'
$ps.DoJavaScript("var DIR='$r/',ONLY='$Only';`n" + (Get-Content -Raw "$PSScriptRoot\icon.jsx"))
