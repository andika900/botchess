$pieces = @('wP', 'wR', 'wN', 'wB', 'wQ', 'wK', 'bP', 'bR', 'bN', 'bB', 'bQ', 'bK')
$baseUrl = "https://upload.wikimedia.org/wikipedia/commons/thumb"

$pieceUrls = @{
    'wP' = "$baseUrl/4/45/Chess_plt45.svg/45px-Chess_plt45.svg.png"
    'wR' = "$baseUrl/7/72/Chess_rlt45.svg/45px-Chess_rlt45.svg.png"
    'wN' = "$baseUrl/7/70/Chess_nlt45.svg/45px-Chess_nlt45.svg.png"
    'wB' = "$baseUrl/b/b1/Chess_blt45.svg/45px-Chess_blt45.svg.png"
    'wQ' = "$baseUrl/1/15/Chess_qlt45.svg/45px-Chess_qlt45.svg.png"
    'wK' = "$baseUrl/4/42/Chess_klt45.svg/45px-Chess_klt45.svg.png"
    'bP' = "$baseUrl/c/c7/Chess_pdt45.svg/45px-Chess_pdt45.svg.png"
    'bR' = "$baseUrl/f/ff/Chess_rdt45.svg/45px-Chess_rdt45.svg.png"
    'bN' = "$baseUrl/e/ef/Chess_ndt45.svg/45px-Chess_ndt45.svg.png"
    'bB' = "$baseUrl/9/98/Chess_bdt45.svg/45px-Chess_bdt45.svg.png"
    'bQ' = "$baseUrl/4/47/Chess_qdt45.svg/45px-Chess_qdt45.svg.png"
    'bK' = "$baseUrl/f/f0/Chess_kdt45.svg/45px-Chess_kdt45.svg.png"
}

foreach ($piece in $pieces) {
    $url = $pieceUrls[$piece]
    $outFile = "img/chesspieces/wikipedia/$piece.png"
    Write-Host "Downloading $piece..."
    Invoke-WebRequest -Uri $url -OutFile $outFile
} 