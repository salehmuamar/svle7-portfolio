# Deploy the portfolio to GitHub Pages with the custom domain svle7.dev.
# Run once after signing in:  gh auth login -h github.com
# Then:  powershell -ExecutionPolicy Bypass -File .\deploy.ps1

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

Write-Host '==> Checking GitHub authentication...'
gh auth status -h github.com | Out-Null

$repo = 'salehmuamar/svle7-portfolio'

Write-Host "==> Preparing $repo ..."
if (gh repo view $repo 2>$null) {
    git remote remove origin 2>$null
    git remote add origin "https://github.com/$repo.git"
} else {
    gh repo create $repo --public --source=. --remote=origin --push
}

Write-Host '==> Pushing the site...'
git add -A
git commit -m 'Deploy portfolio' 2>$null
git push -u origin HEAD --force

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
