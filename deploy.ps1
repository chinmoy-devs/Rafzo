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

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " 🚀 RAFZO DEPLOYMENT SCRIPT" -ForegroundColor Cyan
Write-Host " Target Repository: git@github.com:chinmoy-devs/Rafzo.git" -ForegroundColor DarkGray
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

$TargetRemoteUrl = "git@github.com:chinmoy-devs/Rafzo.git"

# 1. Verify / Configure Git Remote 'origin'
try {
    $CurrentRemote = (git remote get-url origin 2>$null)
    if (-not $CurrentRemote) {
        Write-Host "➕ Setting remote origin -> $TargetRemoteUrl" -ForegroundColor Yellow
        git remote add origin $TargetRemoteUrl
    } elseif ($CurrentRemote.Trim() -ne $TargetRemoteUrl) {
        Write-Host "🔄 Updating remote origin -> $TargetRemoteUrl" -ForegroundColor Yellow
        git remote set-url origin $TargetRemoteUrl
    } else {
        Write-Host "✅ Remote origin is correctly configured." -ForegroundColor Green
    }
} catch {
    Write-Host "➕ Adding remote origin -> $TargetRemoteUrl" -ForegroundColor Yellow
    git remote add origin $TargetRemoteUrl
}

# 2. Ensure current branch is 'main'
$CurrentBranch = (git branch --show-current 2>$null)
if (-not $CurrentBranch) {
    $CurrentBranch = "main"
}
$CurrentBranch = $CurrentBranch.Trim()

if ($CurrentBranch -eq "master") {
    Write-Host "🔀 Renaming branch from 'master' to 'main'..." -ForegroundColor Yellow
    git branch -M main
    $CurrentBranch = "main"
} elseif ($CurrentBranch -ne "main") {
    Write-Host "ℹ️ Current branch is '$CurrentBranch'. Switching to 'main'..." -ForegroundColor Yellow
    git branch -M main
    $CurrentBranch = "main"
}

# 3. Check for Changes and Commit
$Changes = (git status --porcelain)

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
    Write-Host "ℹ️ Working tree clean. No uncommitted changes." -ForegroundColor Cyan
}

# 4. Push to GitHub
Write-Host "🚀 Pushing code to GitHub ($TargetRemoteUrl : main)..." -ForegroundColor Green

# Test regular push first
$PushResult = git push -u origin main 2>&1

if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️ Standard push encountered a conflict (e.g. remote initialized with boilerplate README)." -ForegroundColor Yellow
    Write-Host "🔄 Harmonizing remote by force-pushing the local project..." -ForegroundColor Yellow
    git push -u origin main --force
}

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "==========================================================" -ForegroundColor Green
    Write-Host " 🎉 SUCCESS: Code successfully pushed to GitHub!" -ForegroundColor Green
    Write-Host " 🔗 View on GitHub: https://github.com/chinmoy-devs/Rafzo" -ForegroundColor Cyan
    Write-Host "==========================================================" -ForegroundColor Green
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "❌ Failed to push code to GitHub." -ForegroundColor Red
    Write-Host "Please verify your SSH key setup (ssh -T git@github.com) or network connection." -ForegroundColor Red
    Write-Host ""
    exit 1
}
