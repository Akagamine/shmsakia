Write-Output "--- top processes by WorkingSet64 ---"
Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 15 |
  ForEach-Object {
    Write-Output ("$($_.Id) {0,-20} WS={1}MB CPU={2}" -f $_.ProcessName, [math]::Round($_.WorkingSet64/1MB), [math]::Round($_.CPU,0))
  }
Write-Output "--- total system memory ---"
$os = Get-CimInstance Win32_OperatingSystem
Write-Output ("Total: " + [math]::Round($os.TotalVisibleMemorySize/1MB/1024,1) + " GB Free: " + [math]::Round($os.FreePhysicalMemory/1MB/1024,1) + " GB")
Write-Output "--- pagefile / commit ---"
$pf = Get-CimInstance Win32_PageFileUsage
if ($pf) { Write-Output ("PagefileAllocated: " + [math]::Round($pf.AllocatedBaseSize,1) + " GB, Committed: " + [math]::Round($pf.CurrentUsage,1)) }
$cs = Get-CimInstance Win32_ComputerSystem
Write-Output ("InstalledRAM: " + [math]::Round($cs.TotalPhysicalMemory/1GB,1) + " GB")
Write-Output "--- mongod ---"
$m = Get-Process -Name mongod -ErrorAction SilentlyContinue
if ($m) { Write-Output ("mongod PID $($m.Id) WS=$([math]::Round($m.WorkingSet64/1MB/1024,1))MB") } else { Write-Output "mongod: not running" }
Write-Output "--- redis / other db ---"
Get-Process -Name redis-server,postgres,chrome,msedge -ErrorAction SilentlyContinue | ForEach-Object { Write-Output ("$($_.ProcessName) PID $($_.Id) WS=$([math]::Round($_.WorkingSet64/1MB/1024,1))MB") }