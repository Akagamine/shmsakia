Write-Output "=== killing stale node dev servers ==="
Get-Process -Name node -ErrorAction SilentlyContinue | ForEach-Object {
  Write-Output ("killing PID " + $_.Id + " WS=" + [math]::Round($_.WorkingSet64/1MB/1024,1) + "MB")
  Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
}
Start-Sleep -Seconds 3
Write-Output "=== remaining node ==="
Get-Process -Name node -ErrorAction SilentlyContinue | ForEach-Object { Write-Output ("  PID " + $_.Id) }
Write-Output "=== freeing memory (empty app cache) ==="
Get-ChildItem "$env:LOCALAPPDATA\Temp" -Filter "next*" -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
Write-Output "done"