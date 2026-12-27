$ps = New-Object -ComObject Photoshop.Application
$ps.DoJavaScript('var DIR = "Z:/Claude_playground/foundry-siege-models/hammer_anvil/mothership/";' + "`n" + (Get-Content -Raw 'tile.jsx'))
