$shell = New-Object -ComObject WScript.Shell
$desktop = "C:\Users\kurak\OneDrive\Desktop"
$lnk = $shell.CreateShortcut("$desktop\よぞらスタジオ.lnk")
$lnk.TargetPath = "C:\Users\kurak\Downloads\yozora-studio\よぞらスタジオ起動.bat"
$lnk.WorkingDirectory = "C:\Users\kurak\Downloads\yozora-studio"
$lnk.WindowStyle = 1
$lnk.Description = "よぞらスタジオ"
$lnk.Save()
Write-Host "ショートカットを作成しました"
