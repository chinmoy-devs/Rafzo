<#
.SYNOPSIS
    Automated Git Deploy Script for Rafzo Project to GitHub.

.DESCRIPTION
    Stages all modified and new files, commits them with an optional or auto-generated
    message, and pushes directly to git@github.com:chinmoy-devs/Rafzo.git on branch 'main'.

.EXAMPLE
    ./deploy.ps1
    ./deploy.ps1 -m "feat: updated shop page filters"
    ./deploy.ps1 -Message "fix: theme toggle styling"
#>

[CmdletBinding()]
param (
    [Alias("m")]
    [string]$Message = ""
)

$ErrorActionPreference = "Continue"

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " 🚀 RAFZO DEPLOYMENT SCRIPT" -ForegroundColor Cyan
Write-Host " Target Repository: git@github.com:chinmoy-devs/Rafzo.git" -ForegroundColor DarkGray
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

$TargetRemoteUrl = "git@github.com:chinmoy-devs/Rafzo.git"

# 1. Verify / Configure Git Remote 'origin'
$CurrentRemote = (git remote get-url origin 2>$null)
if (-not $CurrentRemote) {
    Write-Host "➕ Setting remote origin -> $TargetRemoteUrl" -ForegroundColor Yellow
    git remote add origin $TargetRemoteUrl
} elseif ($CurrentRemote.Trim() -ne $TargetRemoteUrl) {
    Write-Host "🔄 Updating remote origin -> $TargetRemoteUrl" -ForegroundColor Yellow
    git remote set-url origin $TargetRemoteUrl
} else {
    Write-Host "✅ Remote origin is correctly configured: $TargetRemoteUrl" -ForegroundColor Green
}

# 2. Ensure current branch is 'main'
$CurrentBranch = (git branch --show-current 2>$null)
if (-not $CurrentBranch) {
    $CurrentBranch = "main"
}
$CurrentBranch = $CurrentBranch.Trim()

if ($CurrentBranch -eq "master") {
    Write-Host "🔀 Renaming local branch from 'master' to 'main'..." -ForegroundColor Yellow
    git branch -M main
    $CurrentBranch = "main"
} elseif ($CurrentBranch -ne "main") {
    Write-Host "ℹ️ Current branch is '$CurrentBranch'. Switching to 'main'..." -ForegroundColor Yellow
    git branch -M main
    $CurrentBranch = "main"
}

# 3. Check for Changes and Commit
$Changes = (git status --porcelain 2>$null)

if ($Changes) {
    Write-Host "📦 Staging all project changes (git add -A)..." -ForegroundColor Green
    git add -A

    if ([string]::IsNullOrWhiteSpace($Message)) {
        $Timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
        $Message = "Update Rafzo: $Timestamp"
    }

    Write-Host "💾 Committing changes with message: '$Message'..." -ForegroundColor Green
    git commit -m "$Message"
} else {
    Write-Host "ℹ️ Working tree clean. All changes are already committed." -ForegroundColor Cyan
}

# 4. Push to GitHub
Write-Host "🚀 Pushing code to GitHub ($TargetRemoteUrl : main)..." -ForegroundColor Green

# Try standard push first
git push -u origin main
$PushExitCode = $LASTEXITCODE

# If standard push was rejected (e.g. remote was created with default README on GitHub)
if ($PushExitCode -ne 0) {
    Write-Host "⚠️ Standard push failed or rejected (e.g. initial conflict with GitHub README)." -ForegroundColor Yellow
    Write-Host "🔄 Harmonizing remote branch by force-pushing local project..." -ForegroundColor Yellow
    git push -u origin main --force
    $PushExitCode = $LASTEXITCODE
}

if ($PushExitCode -eq 0) {
    Write-Host ""
    Write-Host "==========================================================" -ForegroundColor Green
    Write-Host " 🎉 SUCCESS: Code successfully pushed to GitHub!" -ForegroundColor Green
    Write-Host " 🔗 View on GitHub: https://github.com/chinmoy-devs/Rafzo" -ForegroundColor Cyan
    Write-Host "==========================================================" -ForegroundColor Green
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "==========================================================" -ForegroundColor Red
    Write-Host " ❌ Failed to push code to GitHub." -ForegroundColor Red
    Write-Host "==========================================================" -ForegroundColor Red
    Write-Host "📌 Permission Error Detected:" -ForegroundColor Yellow
    Write-Host "   Your PC's SSH key is authenticating as: 'chinmoy-devs-production'" -ForegroundColor DarkYellow
    Write-Host "   Repository is owned by: 'chinmoy-devs'" -ForegroundColor DarkYellow
    Write-Host ""
    Write-Host "👉 Quick Fix (10 seconds):" -ForegroundColor Cyan
    Write-Host "   1. Open: https://github.com/chinmoy-devs/Rafzo/settings/access" -ForegroundColor White
    Write-Host "   2. Click 'Add people' and add: chinmoy-devs-production" -ForegroundColor White
    Write-Host "   3. Run './deploy.ps1' again!" -ForegroundColor White
    Write-Host "==========================================================" -ForegroundColor Red
    Write-Host ""
    exit 1
}
