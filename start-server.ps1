$path = $PSScriptRoot
$port = 8081
$url = "http://127.0.0.1:$port/"

Write-Host "Renfo Famille : $url"
Write-Host "Laissez cette fenetre ouverte. Ctrl+C pour arreter."

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($url)
$listener.Start()
Start-Process $url

$mime = @{
  '.html' = 'text/html; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.svg'  = 'image/svg+xml'
  '.webmanifest' = 'application/manifest+json'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.mp3'  = 'audio/mpeg'
  '.wav'  = 'audio/wav'
}

while ($listener.IsListening) {
  $context = $listener.GetContext()
  $localPath = [Uri]::UnescapeDataString($context.Request.Url.LocalPath)
  if ($localPath -eq '/') { $localPath = '/index.html' }
  $rel = $localPath.TrimStart('/').Replace('/', [IO.Path]::DirectorySeparatorChar)
  $filePath = Join-Path $path $rel

  if (Test-Path -LiteralPath $filePath -PathType Leaf) {
    $bytes = [IO.File]::ReadAllBytes($filePath)
    $ext = [IO.Path]::GetExtension($filePath).ToLowerInvariant()
    $context.Response.StatusCode = 200
    $context.Response.ContentType = $(if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' })
    $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  } else {
    $context.Response.StatusCode = 404
    $msg = [Text.Encoding]::UTF8.GetBytes('Not Found')
    $context.Response.OutputStream.Write($msg, 0, $msg.Length)
  }
  $context.Response.Close()
}
