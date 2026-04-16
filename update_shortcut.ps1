$shell = New-Object -ComObject WScript.Shell

# Remove old shortcut
$old = "C:\Users\kurak\OneDrive\Desktop\YozoraStudio.lnk"
if (Test-Path $old) { Remove-Item $old -Force }

# Create new shortcut pointing to Google Drive
$lnk = $shell.CreateShortcut("C:\Users\kurak\OneDrive\Desktop\YozoraStudio.lnk")
$lnk.TargetPath = "G:\マイドライブ\01_制作・コンテンツ\yozora-studio\yozora-studio.bat"
$lnk.WorkingDirectory = "G:\マイドライブ\01_制作・コンテンツ\yozora-studio"
$lnk.WindowStyle = 1
$lnk.Description = "Yozora Studio"
$lnk.Save()
Write-Host "Updated: shortcut now points to Google Drive"
