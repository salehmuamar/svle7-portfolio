# Deploy the portfolio to GitHub Pages with the custom domain svle7.dev.
# Sign in first:  gh auth login -h github.com
# Then run:       powershell -ExecutionPolicy Bypass -File .\deploy.ps1

Set-Location $PSScriptRoot
$ErrorActionPreference = 'Continue'

$repo = 'salehmuamar/svle7-portfolio'

Write-Host '==> Checking GitHub authentication...'
gh auth status -h github.com
if ($LASTEXITCODE -ne 0) { throw 'GitHub authentication failed. Run: gh auth login -h github.com' }

Write-Host "==> Preparing $repo ..."
gh api "repos/$repo" 2>$null | Out-Null
$exists = ($LASTEXITCODE -eq 0)
if (-not $exists) {
    gh repo create $repo --public --source=. --remote=origin
    if ($LASTEXITCODE -ne 0) { throw 'Could not create the repository.' }
}

$origin = git remote get-url origin 2>$null
if ($LASTEXITCODE -eq 0 -and $origin) {
    git remote set-url origin "https://github.com/$repo.git"
} else {
    git remote add origin "https://github.com/$repo.git"
}

Write-Host '==> Pushing the site...'
git add -A
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) { git commit -m 'Deploy portfolio' }
git push -u origin HEAD
if ($LASTEXITCODE -ne 0) { throw 'Push failed.' }

Write-Host '==> Enabling GitHub Pages (branch: master, folder: /)...'
gh api -X POST "repos/$repo/pages" -f 'source[branch]=master' -f 'source[path]=/' 2>$null

Write-Host ''
Write-Host '==> DNS records to set at your domain registrar (svle7.dev):'
Write-Host '    A      @      -> 185.199.108.153'
Write-Host '    A      @      -> 185.199.109.153'
Write-Host '    A      @      -> 185.199.110.153'
Write-Host '    A      @      -> 185.199.111.153'
Write-Host '    CNAME  www    -> salehmuamar.github.io'
Write-Host ''
Write-Host '==> In GitHub: Settings > Pages > Custom domain = svle7.dev, tick "Enforce HTTPS".'
Write-Host '==> Site URL: https://svle7.dev/'
