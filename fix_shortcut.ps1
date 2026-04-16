$shell = New-Object -ComObject WScript.Shell
$lnk = $shell.CreateShortcut("C:\Users\kurak\OneDrive\Desktop\YozoraStudio.lnk")
$lnk.TargetPath = "C:\Users\kurak\Downloads\yozora-studio\yozora-studio.bat"
$lnk.WorkingDirectory = "C:\Users\kurak\Downloads\yozora-studio"
$lnk.WindowStyle = 1
$lnk.Description = "Yozora Studio"
$lnk.Save()
Write-Host "Done"
