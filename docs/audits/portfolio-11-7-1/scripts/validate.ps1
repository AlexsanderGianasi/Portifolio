$audit = Split-Path $PSScriptRoot -Parent
$results = Join-Path $audit 'data'
$codes = [ordered]@{}
$baselineWorkspace = (Get-Content (Join-Path $results 'baseline-workspace.txt') -Encoding utf8).Trim()
$candidateDist = (Get-Content (Join-Path $results 'candidate-dist.txt') -Encoding utf8).Trim()
$stagingDist = Join-Path $env:TEMP ('portfolio-1171-staging-' + [guid]::NewGuid().ToString('N'))
$cross = 'docs/audits/portfolio-11-7-1/scripts/cross.config.mjs'

function Invoke-Check($name, $arguments, $json = $false) {
    $log = Join-Path $results ($name + '.txt')
    if ($json) { & pnpm @arguments > (Join-Path $results ($name + '.json')) 2> $log }
    else { & pnpm @arguments *> $log }
    $codes[$name] = $LASTEXITCODE
    $codes | ConvertTo-Json | Set-Content (Join-Path $results 'final-test-status.json') -Encoding utf8
    Write-Output "$name $($codes[$name])"
}

try {
    $env:PLAYWRIGHT_CHANNEL = 'msedge'
    $env:PORTFOLIO_BUILD = 'release'
    $env:PORTFOLIO_CONTACT = 'off'
    $env:SITE_URL = 'https://alexgianasi.com/'
    foreach ($command in 'lint', 'typecheck', 'test:unit', 'test:projects') {
        Invoke-Check ($command.Replace(':', '-')) @($command)
    }
    Invoke-Check 'contact-off-edge' @('test:e2e', 'tests/final-corrections.spec.mjs', '--grep', '@disabled-contact', '--workers', '2', '--reporter', 'json') $true
    Invoke-Check 'contact-off-cross' @('test:e2e', '--config', $cross, '--grep', '@disabled-contact', '--workers', '2', '--reporter', 'json') $true

    $env:PORTFOLIO_BUILD = 'staging'
    $env:SITE_URL = 'https://portfolio.example.invalid/portfolio/'
    Invoke-Check 'staging-build' @('build')
    if ($codes['staging-build'] -eq 0) {
        Copy-Item -LiteralPath 'dist' -Destination $stagingDist -Recurse
        $stagingDist | Set-Content (Join-Path $results 'staging-dist.txt') -Encoding utf8
        py -B (Join-Path $PSScriptRoot 'verify-artifacts.py') $stagingDist $candidateDist (Join-Path $baselineWorkspace 'dist')
        $codes['artifacts'] = $LASTEXITCODE
    }

    $env:PORTFOLIO_BUILD = 'test'
    Remove-Item Env:PORTFOLIO_CONTACT, Env:SITE_URL
    Invoke-Check 'test-build' @('build')
    if ($codes['test-build'] -eq 0) {
        Invoke-Check 'after-edge' @('test:e2e', '--workers', '2', '--reporter', 'json') $true
        Invoke-Check 'after-cross' @('test:e2e', '--config', $cross, '--workers', '2', '--reporter', 'json') $true
    }
} finally {
    $env:PORTFOLIO_BUILD = 'release'
    $env:PORTFOLIO_CONTACT = 'off'
    $env:SITE_URL = 'https://alexgianasi.com/'
    Invoke-Check 'final-release-build' @('build')
    node (Join-Path $PSScriptRoot 'budgets.mjs') (Resolve-Path 'dist').Path
    $codes['budgets'] = $LASTEXITCODE
    $codes | ConvertTo-Json | Set-Content (Join-Path $results 'final-test-status.json') -Encoding utf8
}

if ($codes.Values -contains 1 -or @($codes.Values | Where-Object { $_ -ne 0 }).Count) { exit 1 }
