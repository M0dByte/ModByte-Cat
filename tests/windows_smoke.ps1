# Run only in a disposable GitHub-hosted Windows environment.
$ErrorActionPreference = 'Stop'
if ($env:MB_HOST -ne 'github-hosted' -or $env:RUNNER_OS -ne 'Windows') {
    throw 'The installer smoke test requires a GitHub-hosted Windows runner.'
}

function Test-ModByteWindow([string]$FilePath) {
    $process = Start-Process -FilePath $FilePath -PassThru
    try {
        $limit = [DateTime]::UtcNow.AddSeconds(45)
        do {
            Start-Sleep -Milliseconds 500
            $process.Refresh()
            if ($process.HasExited) { throw "App exited before opening a window ($($process.ExitCode))" }
            if ($process.MainWindowHandle -ne 0 -and $process.MainWindowTitle -eq 'ModByte Cat') {
                Start-Sleep -Seconds 3
                $process.Refresh()
                if ($process.HasExited -or !$process.Responding) { throw 'Window stopped responding' }
                Write-Output 'ModByte Cat opened a responsive native window.'
                return
            }
        } while ([DateTime]::UtcNow -lt $limit)
        throw 'Timed out waiting for the ModByte Cat window.'
    } finally {
        if (!$process.HasExited) {
            $null = $process.CloseMainWindow()
            if (!$process.WaitForExit(5000)) { $process.Kill() }
        }
        $process.Dispose()
    }
}

$portable = (Resolve-Path 'packages/ModByte-Cat-Windows-x64.exe').Path
$setup = (Resolve-Path 'packages/ModByte-Cat-Setup-x64.exe').Path
$destination = Join-Path $env:RUNNER_TEMP ('ModByte-' + [guid]::NewGuid())
Write-Output 'Checking portable application'
Test-ModByteWindow $portable
Write-Output 'Checking per-user installation'
$installer = Start-Process -FilePath $setup -ArgumentList "/S /D=$destination" -PassThru
if (!$installer.WaitForExit(120000) -or $installer.ExitCode -ne 0) { throw 'Installer did not finish successfully' }
$expected = (Get-FileHash $portable -Algorithm SHA256).Hash
$matchesInInstall = @(Get-ChildItem -LiteralPath $destination -File -Filter '*.exe' | Where-Object {
    (Get-FileHash $_.FullName -Algorithm SHA256).Hash -eq $expected
})
if ($matchesInInstall.Count -ne 1) { throw 'Installed program does not match the portable executable' }
Test-ModByteWindow $matchesInInstall[0].FullName
