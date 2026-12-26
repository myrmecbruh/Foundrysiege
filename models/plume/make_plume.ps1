$ps = New-Object -ComObject Photoshop.Application
$ps.DoJavaScript('var DIR = "Z:/Claude_playground/foundry-siege-models/hammer_anvil/plume/";' + "`n" + (Get-Content -Raw 'plume.jsx'))
