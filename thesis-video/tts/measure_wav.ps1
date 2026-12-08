function Get-WavDuration($path) {
    $bytes = [System.IO.File]::ReadAllBytes($path)
    $pos = 12  # skip RIFF header (4) + size (4) + WAVE (4)
    $byteRate = 0
    $dataSize = 0
    while ($pos -lt ($bytes.Length - 8)) {
        $chunkId = [System.Text.Encoding]::ASCII.GetString($bytes, $pos, 4)
        $chunkSize = [BitConverter]::ToUInt32($bytes, $pos + 4)
        if ($chunkId -eq "fmt ") {
            $byteRate = [BitConverter]::ToUInt32($bytes, $pos + 8 + 8)
        } elseif ($chunkId -eq "data") {
            $dataSize = $chunkSize
        }
        $pos += 8 + $chunkSize
        if ($chunkSize % 2 -eq 1) { $pos += 1 }  # padding byte
    }
    if ($byteRate -eq 0) { return -1 }
    return [math]::Round($dataSize / $byteRate, 3)
}

$outDir = "C:\Users\manke\Documents\GitHub\Middleware\thesis-video\public\audio"
$files = Get-ChildItem -Path $outDir -Filter "*.wav" | Sort-Object Name
$results = @()
foreach ($f in $files) {
    $d = Get-WavDuration $f.FullName
    $results += [PSCustomObject]@{ name = $f.BaseName; file = $f.Name; durationSec = $d }
    Write-Output "$($f.Name): $d s"
}
$results | ConvertTo-Json | Out-File -Encoding utf8 (Join-Path $outDir "durations.json")
