$shell = New-Object -ComObject WScript.Shell

# Remove broken shortcuts
Get-ChildItem "C:\Users\kurak\OneDrive\Desktop" -Filter "*.lnk" | Where-Object {
    $_.Name -notlike "Google*"
} | Remove-Item -Force

# Create new shortcut pointing to Downloads (no Japanese in path)
$lnk = $shell.CreateShortcut("C:\Users\kurak\OneDrive\Desktop\YozoraStudio.lnk")
$lnk.TargetPath = "C:\Users\kurak\Downloads\yozora-studio\yozora-studio.bat"
$lnk.WorkingDirectory = "C:\Users\kurak\Downloads\yozora-studio"
$lnk.WindowStyle = 1
$lnk.Description = "Yozora Studio"
$lnk.Save()
Write-Host "OK"
