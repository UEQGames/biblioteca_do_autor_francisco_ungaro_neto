$ErrorActionPreference = 'Stop'
$projeto = Split-Path -Parent $PSScriptRoot
$endereco = 'http://127.0.0.1:4321/pt-br/'
function Testar-Previa {
    try {
        $resposta = Invoke-WebRequest -Uri $endereco -UseBasicParsing -TimeoutSec 2
        return ($resposta.StatusCode -eq 200 -and $resposta.Content -match 'Francisco')
    } catch { return $false }
}
try {
    if (-not (Testar-Previa)) {
        if (-not (Test-Path -LiteralPath (Join-Path $projeto 'dist/index.html'))) {
            throw 'O site ainda precisa ser gerado. Dentro da pasta site, execute npm ci e npm run build.'
        }
        $node = (Get-Command node.exe -ErrorAction Stop).Source
        Start-Process -FilePath $node -ArgumentList @('scripts/astro.mjs', 'preview', '--host', '127.0.0.1', '--port', '4321') -WorkingDirectory $projeto -WindowStyle Hidden | Out-Null
        $pronto = $false
        for ($tentativa = 0; $tentativa -lt 20; $tentativa++) {
            if (Testar-Previa) { $pronto = $true; break }
            Start-Sleep -Milliseconds 500
        }
        if (-not $pronto) { throw 'Não foi possível iniciar a prévia. Execute npm run preview dentro da pasta site para conferir a mensagem.' }
    }
    Start-Process $endereco
    Write-Host "Site aberto no navegador: $endereco"
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
