# Runs cursor.jsx in Photoshop; other open documents are left alone.
$ps = New-Object -ComObject Photoshop.Application; $d = ($PSScriptRoot -replace '\\', '/') + '/'
"cursor : $($ps.DoJavaScript("var CDIR = '$d';`n" + (Get-Content -Raw "$PSScriptRoot\cursor.jsx")))"
