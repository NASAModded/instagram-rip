#requires -Version 5.1
<#
.SYNOPSIS
    Installs the Android SDK bits this project needs (no Android Studio required).

.DESCRIPTION
    Downloads the Android command-line tools, accepts the SDK licenses and installs
    the platform, build-tools, NDK and platform-tools used to build the Tauri app.
    Safe to re-run: sdkmanager upgrades what is already there.

    After it finishes, set these user environment variables (the script can do it):

        ANDROID_HOME  = <SdkRoot>
        ANDROID_SDK_ROOT = <SdkRoot>
        NDK_HOME      = <SdkRoot>\ndk\<Ndk>

.PARAMETER SdkRoot
    Where to install the SDK. Defaults to %LOCALAPPDATA%\Android\Sdk.

.PARAMETER Platform
    Android platform to install. Defaults to android-37.0 (what Tauri 2.13 targets).

.PARAMETER BuildTools
    Build-tools version. Defaults to 37.0.0.

.PARAMETER Ndk
    NDK version. Defaults to 27.2.12479018 (minimum supported by current Rust).

.PARAMETER SetUserEnvironment
    Persist ANDROID_HOME / ANDROID_SDK_ROOT / NDK_HOME as user environment variables.

.EXAMPLE
    pwsh -File scripts/install-android-sdk.ps1 -SetUserEnvironment
#>
[CmdletBinding()]
param(
    [string]$SdkRoot = (Join-Path $env:LOCALAPPDATA 'Android\Sdk'),
    [string]$Platform = 'android-37.0',
    [string]$BuildTools = '37.0.0',
    [string]$Ndk = '27.2.12479018',
    [switch]$SetUserEnvironment
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

function Write-Step([string]$Message) {
    Write-Host "==> $Message" -ForegroundColor Cyan
}

$SdkRoot = [IO.Path]::GetFullPath($SdkRoot)
$cmdlineToolsRoot = Join-Path $SdkRoot 'cmdline-tools'
$sdkManager = Join-Path $cmdlineToolsRoot 'latest\bin\sdkmanager.bat'

if (-not (Test-Path $sdkManager)) {
    Write-Step 'Locating the newest command-line tools package'
    $repoXml = (Invoke-WebRequest -Uri 'https://dl.google.com/android/repository/repository2-3.xml' -UseBasicParsing).Content
    $zipName = [regex]::Matches($repoXml, 'commandlinetools-win-\d+_latest\.zip') |
        ForEach-Object { $_.Value } |
        Select-Object -Unique |
        Sort-Object -Descending |
        Select-Object -First 1
    if (-not $zipName) { throw 'Could not find a command-line tools download in the Android repository index.' }

    $zipPath = Join-Path $env:TEMP $zipName
    Write-Step "Downloading $zipName"
    Invoke-WebRequest -Uri "https://dl.google.com/android/repository/$zipName" -OutFile $zipPath -UseBasicParsing

    Write-Step 'Extracting command-line tools'
    $extractRoot = Join-Path $env:TEMP ([IO.Path]::GetFileNameWithoutExtension($zipName))
    if (Test-Path $extractRoot) { Remove-Item $extractRoot -Recurse -Force }
    Expand-Archive -Path $zipPath -DestinationPath $extractRoot -Force

    New-Item -ItemType Directory -Force -Path $cmdlineToolsRoot | Out-Null
    $source = Join-Path $extractRoot 'cmdline-tools'
    $target = Join-Path $cmdlineToolsRoot 'latest'
    if (Test-Path $target) { Remove-Item $target -Recurse -Force }
    Move-Item -Path $source -Destination $target
    Remove-Item $zipPath, $extractRoot -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Step 'Accepting SDK licenses'
$yes = ('y' + [Environment]::NewLine) * 200
$yes | & $sdkManager "--sdk_root=$SdkRoot" --licenses | Out-Host

Write-Step "Installing platform-tools, platforms;$Platform, build-tools;$BuildTools, ndk;$Ndk"
& $sdkManager "--sdk_root=$SdkRoot" --install "platform-tools" "platforms;$Platform" "build-tools;$BuildTools" "ndk;$Ndk" | Out-Host

if ($SetUserEnvironment) {
    Write-Step 'Persisting user environment variables'
    [Environment]::SetEnvironmentVariable('ANDROID_HOME', $SdkRoot, 'User')
    [Environment]::SetEnvironmentVariable('ANDROID_SDK_ROOT', $SdkRoot, 'User')
    [Environment]::SetEnvironmentVariable('NDK_HOME', (Join-Path $SdkRoot "ndk\$Ndk"), 'User')
}

$env:ANDROID_HOME = $SdkRoot
$env:ANDROID_SDK_ROOT = $SdkRoot
$env:NDK_HOME = Join-Path $SdkRoot "ndk\$Ndk"

Write-Step 'Done'
Write-Host "SDK root : $SdkRoot"
Write-Host "NDK      : $env:NDK_HOME"
Write-Host ''
Write-Host 'Next: rustup target add aarch64-linux-android armv7-linux-androideabi x86_64-linux-android i686-linux-android'
