#requires -Version 5.1
<#
.SYNOPSIS
    Checks this machine can build Instagram Rip for Android.

.DESCRIPTION
    Read-only. Verifies Node, Rust, the Windows host toolchain, JDK and the
    Android SDK/NDK, and prints the exact fix for anything missing.

.EXAMPLE
    powershell -ExecutionPolicy Bypass -File scripts/check-env.ps1
#>

$ErrorActionPreference = 'Continue'
$problems = 0

function Pass([string]$label, [string]$detail) {
    Write-Host ("  [ok]   {0} {1}" -f $label, $detail) -ForegroundColor Green
}

function Fail([string]$label, [string]$hint) {
    $script:problems++
    Write-Host ("  [fail] {0}" -f $label) -ForegroundColor Red
    Write-Host ("         -> {0}" -f $hint) -ForegroundColor Yellow
}

function Get-ToolVersion([string]$exe) {
    if (-not (Get-Command $exe -ErrorAction SilentlyContinue)) { return $null }
    return (& $exe --version 2>&1 | Select-Object -First 1)
}

Write-Host "Node" -ForegroundColor Cyan
$node = Get-ToolVersion 'node'
if (-not $node) {
    Fail 'node' 'Install Node.js 22+ (https://nodejs.org).'
} else {
    $major = [int](($node -replace '^v', '').Split('.')[0])
    if ($major -lt 22) { Fail "node $node" 'Node 22 or newer is required.' } else { Pass 'node' $node }
}
$npm = Get-ToolVersion 'npm'
if ($npm) { Pass 'npm' $npm } else { Fail 'npm' 'Comes with Node.js.' }

Write-Host "Rust" -ForegroundColor Cyan
$rustc = Get-ToolVersion 'rustc'
if (-not $rustc) {
    Fail 'rustc' 'Install Rust via https://rustup.rs.'
} else {
    Pass 'rustc' $rustc
    $hostTriple = (& rustc -vV | Select-String '^host:').ToString().Replace('host: ', '').Trim()
    Pass 'host' $hostTriple
    if ($hostTriple -eq 'x86_64-pc-windows-gnu' -and -not (Get-Command dlltool -ErrorAction SilentlyContinue)) {
        Fail 'dlltool' 'GNU host toolchain needs mingw-w64. Install WinLibs/LLVM-MinGW and add its bin to PATH, or run: rustup default stable-x86_64-pc-windows-msvc'
    }
    $targets = & rustup target list --installed 2>&1
    foreach ($target in @('aarch64-linux-android', 'armv7-linux-androideabi', 'x86_64-linux-android', 'i686-linux-android')) {
        if ($targets -contains $target) { Pass 'target' $target }
        else { Fail "target $target" 'rustup target add aarch64-linux-android armv7-linux-androideabi x86_64-linux-android i686-linux-android' }
    }
}

Write-Host "Java" -ForegroundColor Cyan
$java = Get-ToolVersion 'java'
if (-not $java) {
    Fail 'java' 'Install JDK 17-21 (Temurin) and set JAVA_HOME.'
} else {
    $match = [regex]::Match($java, '(?<v>\d+)(\.\d+)+')
    if ($match.Success) {
        $major = [int]$match.Groups['v'].Value
        if ($major -ge 17 -and $major -le 21) {
            Pass 'java' $java
        } else {
            Fail "java $java" 'Android Gradle needs JDK 17-21.'
        }
    } else {
        Fail "java $java" 'Could not parse the Java version; ensure JDK 17-21.'
    }
}

Write-Host "Android SDK" -ForegroundColor Cyan
$sdk = $env:ANDROID_HOME
if (-not $sdk) { $sdk = $env:ANDROID_SDK_ROOT }
if (-not $sdk) { $sdk = Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
if (-not (Test-Path $sdk)) {
    Fail 'ANDROID_HOME' 'Run: powershell -ExecutionPolicy Bypass -File scripts/install-android-sdk.ps1 -SetUserEnvironment'
} else {
    Pass 'SDK root' $sdk
    if (Test-Path (Join-Path $sdk 'platforms\android-37.0')) { Pass 'platform' 'android-37.0' }
    elseif (Test-Path (Join-Path $sdk 'platforms\android-37')) { Pass 'platform' 'android-37' }
    else { Fail 'platform android-37.0' "sdkmanager --install 'platforms;android-37.0'" }

    if (Test-Path (Join-Path $sdk 'build-tools\37.0.0')) { Pass 'build-tools' '37.0.0' }
    else { Fail 'build-tools 37.0.0' "sdkmanager --install 'build-tools;37.0.0'" }

    $ndk = Join-Path $sdk 'ndk\27.2.12479018'
    if (Test-Path $ndk) { Pass 'NDK' $ndk }
    else { Fail 'NDK 27.2.12479018' "sdkmanager --install 'ndk;27.2.12479018'" }

    if (-not $env:NDK_HOME) {
        Fail 'NDK_HOME' "Set NDK_HOME to $ndk (open a new terminal after running the installer)."
    } else {
        Pass 'NDK_HOME' $env:NDK_HOME
    }
}

Write-Host ""
if ($problems -eq 0) {
    Write-Host 'All checks passed. Run: npm install && npm run android:init && npm run android:dev' -ForegroundColor Green
    exit 0
}

Write-Host ("{0} check(s) failed. See docs/SETUP.md." -f $problems) -ForegroundColor Yellow
exit 1
