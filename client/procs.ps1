$pids = @(22548, 30480)
foreach ($id in $pids) {
  $p = Get-Process -Id $id -ErrorAction SilentlyContinue
  if ($p) {
    Write-Output ("PID $($id) Name=$($p.ProcessName) WS=$([math]::Round($p.WorkingSet64/1MB/1024,1))MB Start=$($p.StartTime)")
  } else {
    Write-Output ("PID " + $id + ": not running")
  }
}
Write-Output "--- all node processes ---"
Get-Process -Name node -ErrorAction SilentlyContinue | ForEach-Object {
  Write-Output ("PID $($_.Id) WS=$([math]::Round($_.WorkingSet64/1MB/1024,1))MB CPU=$($_.CPU) Title=$($_.Title)")
}
Write-Output "--- total node WS ---"
$t = (Get-Process -Name node -ErrorAction SilentlyContinue | Measure-Object WorkingSet64 -Sum).Sum / 1MB / 1024
Write-Output ("$([math]::Round($t,1)) MB across all node processes")
Write-Output "--- mongo ---"
$m = Get-Process -Name mongod -ErrorAction SilentlyContinue
if ($m) { Write-Output ("mongod PID $($m.Id) WS=$([math]::Round($m.WorkingSet64/1MB/1024,1))MB") } else { Write-Output "mongod: not running" }