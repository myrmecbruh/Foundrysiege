# Finishes the picture inside Photoshop. Leaves other open documents alone.
$ps = New-Object -ComObject Photoshop.Application
"Photoshop $($ps.Version), documents open before: $($ps.Documents.Count)"
$js = "var DIR = '" + ($PSScriptRoot -replace '\\','/') + "';`n" + (Get-Content -Raw (Join-Path $PSScriptRoot 'lm_icon.jsx'))
"icon : $($ps.DoJavaScript($js))"
"Documents open after: $($ps.Documents.Count)"
