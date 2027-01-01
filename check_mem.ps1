$os = Get-CimInstance Win32_OperatingSystem
$free = [math]::Round($os.FreePhysicalMemory / 1MB / 1024, 1)
$total = [math]::Round($os.TotalVisibleMemorySize / 1MB / 1024, 1)
Write-Output ("FreeGB: $free / TotalGB: $total")

$conn = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
if ($conn) {
  foreach ($c in $conn) {
    $p = Get-Process -Id $c.OwningProcess -ErrorAction SilentlyContinue
    Write-Output ("3000 PID $($c.OwningProcess) -> $($p.ProcessName)")
  }
} else {
  Write-Output "3000: no listener"
}

$conn2 = Get-NetTCPConnection -LocalPort 3001 -State Listen -ErrorAction SilentlyContinue
if ($conn2) {
  foreach ($c in $conn2) {
    $p = Get-Process -Id $c.OwningProcess -ErrorAction SilentlyContinue
    Write-Output ("3001 PID $($c.OwningProcess) -> $($p.ProcessName)")
  }
} else {
  Write-Output "3001: no listener"
}