Add-Type -AssemblyName System.Speech

$outDir = "C:\Users\manke\Documents\GitHub\Middleware\thesis-video\public\audio"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$sections = @(
    @{ Name = "01_hook"; Text = "Modern security teams run dozens of disconnected detection tools. And ransomware doesn't wait for an analyst to work through an alert queue. By the time a human responds, the damage is already done." },
    @{ Name = "02_objective"; Text = "This thesis delivers two things at once: a Software Development Kit that lets any security tool plug into one common orchestration layer, and a reference platform, built on that S D K, that automatically contains ransomware before it spreads." },
    @{ Name = "03_architecture"; Text = "At the center sits a message bus. Detection tools publish alerts as events. A Workflow Engine matches alerts against YAML policies, automation logic that lives outside the code. A Module Registry discovers and routes commands to pluggable modules, which carry out the response, like isolating a host over software defined networking." },
    @{ Name = "04_sdk"; Text = "Just three interfaces are the entire surface a developer needs to learn: a lifecycle contract, a publish subscribe gateway, and one typed event envelope every tool shares." },
    @{ Name = "05_method"; Text = "To test it, the team built a virtual S D N testbed and ran thirty trials against three real ransomware families, measuring every stage from alert to automatic isolation." },
    @{ Name = "06_results"; Text = "The result: a one hundred percent true positive detection rate, and an average of just two seconds from alert to automated isolation, compared to nearly six minutes for the fastest ransomware encryption, and over eighteen minutes for a typical manual S O C response." },
    @{ Name = "07_conclusion"; Text = "Backed by an independent usability evaluation with real developers, this S D K proves that security automation can be both fast and extensible, without locking detection logic inside a single controller." },
    @{ Name = "08_close"; Text = "An extensible SOAR S D K, built to contain ransomware in seconds, not minutes." }
)

$results = @()

foreach ($s in $sections) {
    $synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
    $voices = $synth.GetInstalledVoices()
    $preferred = $voices | Where-Object { $_.VoiceInfo.Name -like "*David*" -or $_.VoiceInfo.Name -like "*Mark*" -or $_.VoiceInfo.Name -like "*Zira*" } | Select-Object -First 1
    if ($preferred) { $synth.SelectVoice($preferred.VoiceInfo.Name) }
    $synth.Rate = -1
    $synth.Volume = 100

    $path = Join-Path $outDir "$($s.Name).wav"
    $synth.SetOutputToWaveFile($path, (New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(44100, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)))
    $synth.Speak($s.Text)
    $synth.SetOutputToDefaultAudioDevice()
    $synth.Dispose()

    # Measure duration via WAV header (byte length / byte rate)
    $bytes = [System.IO.File]::ReadAllBytes($path)
    $byteRate = [BitConverter]::ToUInt32($bytes, 28)
    $dataSize = [BitConverter]::ToUInt32($bytes, 40)
    $durationSec = $dataSize / $byteRate

    $results += [PSCustomObject]@{ name = $s.Name; file = "$($s.Name).wav"; durationSec = [math]::Round($durationSec, 3) }
    Write-Output "$($s.Name): $([math]::Round($durationSec,3))s -> $path"
}

$results | ConvertTo-Json | Out-File -Encoding utf8 (Join-Path $outDir "durations.json")
Write-Output "Saved durations.json"
