param(
 [string]$Tools = "$env:ANDROID_HOME\build-tools\35.0.1",
 [string]$Platform = "$env:ANDROID_HOME\platforms\android-35\android.jar",
 [string]$Jdk = $env:JAVA_HOME,
 [string]$KeyStore,
 [string]$KeyAlias = 'pewpaws'
)
$ErrorActionPreference='Stop'
function Invoke-BuildTool([string]$exe,[string[]]$params){
    & $exe @params
    if ($LASTEXITCODE -ne 0) { throw "$exe exited with $LASTEXITCODE" }
}
$source=Join-Path $PSScriptRoot 'android'
$java=Join-Path $Jdk 'bin/java.exe'
$javac=Join-Path $Jdk 'bin/javac.exe'
$build=Join-Path $PSScriptRoot ("build/"+[guid]::NewGuid().ToString("N"))
foreach ($d in @('classes','dex','assets')) {
    New-Item -ItemType Directory -Path (Join-Path $build $d) -Force | Out-Null
}
Invoke-BuildTool node @("$PSScriptRoot/game/build.cjs","$build/assets/index.html","--android")
Invoke-BuildTool "$Tools/aapt2.exe" @("compile","--dir","$source/res","-o","$build/res.zip")
Invoke-BuildTool "$Tools/aapt2.exe" @("link","-o","$build/resources.apk","-I",$Platform,"--manifest","$source/AndroidManifest.xml","-A","$build/assets","$build/res.zip")
$javaFiles=(Get-ChildItem -File -LiteralPath "$source/src" -Filter '*.java').FullName
Invoke-BuildTool $javac (@("--release","8","-encoding","UTF-8","-classpath",$Platform,"-d","$build/classes")+$javaFiles)
$classes=(Get-ChildItem -File -Recurse -LiteralPath "$build/classes" -Filter '*.class').FullName
Invoke-BuildTool $java (@("-cp","$Tools/lib/d8.jar","com.android.tools.r8.D8","--release","--min-api","28","--lib",$Platform,"--output","$build/dex")+$classes)
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip=[IO.Compression.ZipFile]::Open("$build/resources.apk",[IO.Compression.ZipArchiveMode]::Update)
try { [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,"$build/dex/classes.dex","classes.dex",[IO.Compression.CompressionLevel]::Optimal)|Out-Null } finally { $zip.Dispose() }
Invoke-BuildTool "$Tools/zipalign.exe" @("-f","4","$build/resources.apk","$build/unsigned.apk")
if (!$KeyStore){Write-Output "$build/unsigned.apk";return}
if (!$env:PEW_STORE_PASS){throw 'Set PEW_STORE_PASS in the build process.'}
$target="$build/Pew-Paws.apk"
Invoke-BuildTool $java @('-jar',"$Tools/lib/apksigner.jar","sign","--ks",$KeyStore,"--ks-key-alias",$KeyAlias,"--ks-pass","env:PEW_STORE_PASS","--key-pass","env:PEW_STORE_PASS","--v4-signing-enabled","false","--out",$target,"$build/unsigned.apk")
Invoke-BuildTool $java @('-jar',"$Tools/lib/apksigner.jar","verify","--verbose","--print-certs",$target)
Invoke-BuildTool "$Tools/zipalign.exe" @("-c","4",$target)
[xml]$manifest=Get-Content -LiteralPath "$source/AndroidManifest.xml" -Raw
$hash=(Get-FileHash $target -Algorithm SHA256).Hash.ToLowerInvariant()
$meta=[ordered]@{versionName=$manifest.manifest.versionName;versionCode=[int]$manifest.manifest.versionCode;sha256=$hash}
[IO.File]::WriteAllText("$build/update.json",($meta|ConvertTo-Json),[Text.UTF8Encoding]::new($false))
Write-Output $target
