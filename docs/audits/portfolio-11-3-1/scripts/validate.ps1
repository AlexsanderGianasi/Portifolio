param([switch]$SkipBuild)
$audit = 'docs/audits/portfolio-11-3-1/data'
$results = [ordered]@{}
function Invoke-Check([string]$name, [string[]]$arguments) {
  $watch = [Diagnostics.Stopwatch]::StartNew()
  & pnpm @arguments *> "$audit/$name.txt"
  $result = [ordered]@{exitCode=$LASTEXITCODE; durationMs=$watch.ElapsedMilliseconds}
  $results[$name] = $result
  $results | ConvertTo-Json -Depth 8 | Set-Content -Encoding utf8 "$audit/validation-exit.json"
  Write-Output "$name $($result.exitCode)"
}
Invoke-Check 'lint' @('lint')
Invoke-Check 'typecheck' @('typecheck')
if (!$SkipBuild) {
  Invoke-Check 'build-after' @('build')
  if ($results['build-after'].exitCode -ne 0) { exit 1 }
}
Invoke-Check 'unit' @('test:unit')
Invoke-Check 'projects' @('test:projects')
$env:PLAYWRIGHT_CHANNEL = 'msedge'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME = "$audit/e2e.json"
Invoke-Check 'e2e' @('test:e2e','--reporter=json','--workers=2','--retries=0','--output','test-results/portfolio-11-3-1/e2e')
Remove-Item Env:PLAYWRIGHT_CHANNEL
$env:PLAYWRIGHT_JSON_OUTPUT_NAME = "$audit/cross-browser.json"
Invoke-Check 'cross-browser' @('test:e2e','tests/responsive-stability.spec.mjs','tests/stability-menu.spec.mjs','--reporter=json','--browser=all','--workers=2','--retries=0','--output','test-results/portfolio-11-3-1/cross-browser')
if ($results.Values | Where-Object {$_.exitCode -ne 0}) { exit 1 }
