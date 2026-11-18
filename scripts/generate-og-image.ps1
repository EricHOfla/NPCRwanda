Add-Type -AssemblyName System.Drawing

$width = 1200
$height = 630
$bmp = New-Object System.Drawing.Bitmap($width, $height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic

# Background gradient
$bgRect = New-Object System.Drawing.Rectangle(0, 0, $width, $height)
$startColor = [System.Drawing.ColorTranslator]::FromHtml('#0a1b33')
$endColor = [System.Drawing.ColorTranslator]::FromHtml('#0F223D')
$brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($bgRect, $startColor, $endColor, 45.0)
$g.FillRectangle($brush, $bgRect)
$brush.Dispose()

# Top accent bar (Rwanda / Paralympic colors: Blue, Yellow, Green, Red)
$barH = 8
$b1 = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#0072C6'))
$b2 = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#FFD700'))
$b3 = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#2e9e57'))
$b4 = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#cf2f3b'))
$g.FillRectangle($b1, 0, 0, 300, $barH)
$g.FillRectangle($b2, 300, 0, 300, $barH)
$g.FillRectangle($b3, 600, 0, 300, $barH)
$g.FillRectangle($b4, 900, 0, 300, $barH)
$b1.Dispose(); $b2.Dispose(); $b3.Dispose(); $b4.Dispose()

# Subtle decorative circle in the background
$circleBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(12, 255, 255, 255))
$g.FillEllipse($circleBrush, 750, -100, 700, 700)
$circleBrush.Dispose()

# White card container for logo on the left
[int]$cardX = 90
[int]$cardY = 145
[int]$cardSize = 340
$cardRect = New-Object System.Drawing.Rectangle($cardX, $cardY, $cardSize, $cardSize)

# Shadow
$shadowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(60, 0, 0, 0))
$g.FillRectangle($shadowBrush, ($cardX + 10), ($cardY + 10), $cardSize, $cardSize)
$shadowBrush.Dispose()

# Card background
$cardBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$g.FillRectangle($cardBrush, $cardRect)
$cardBrush.Dispose()

# Card border
$borderPen = New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml('#E8ECF0'), 2)
$g.DrawRectangle($borderPen, $cardRect)
$borderPen.Dispose()

# Load logo from android-chrome-512x512.png
$logoPath = Resolve-Path 'public/android-chrome-512x512.png'
$logoImg = [System.Drawing.Image]::FromFile($logoPath)
[int]$pad = 30
[int]$logoW = $cardSize - (2 * $pad)
[int]$logoH = $cardSize - (2 * $pad)
$logoRect = New-Object System.Drawing.Rectangle(($cardX + $pad), ($cardY + $pad), $logoW, $logoH)
$g.DrawImage($logoImg, $logoRect)
$logoImg.Dispose()

# Typography
$fontBadge = New-Object System.Drawing.Font('Segoe UI', 13, [System.Drawing.FontStyle]::Bold)
$fontTitle = New-Object System.Drawing.Font('Segoe UI', 42, [System.Drawing.FontStyle]::Bold)
$fontSub = New-Object System.Drawing.Font('Segoe UI', 20, [System.Drawing.FontStyle]::Bold)
$fontTag = New-Object System.Drawing.Font('Segoe UI', 16, [System.Drawing.FontStyle]::Regular)
$fontUrl = New-Object System.Drawing.Font('Segoe UI', 15, [System.Drawing.FontStyle]::Bold)

$goldBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#FFD700'))
$whiteBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$lightBlueBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#B8D8F8'))
$cyanBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#4FC3F7'))
$mutedBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#90A4AE'))

[int]$textX = 480
[int]$currY = 160

# Badge
$g.DrawString('OFFICIAL PARALYMPIC COMMITTEE', $fontBadge, $goldBrush, [float]$textX, [float]$currY)
$currY += 40

# Title
$g.DrawString('NPC RWANDA', $fontTitle, $whiteBrush, [float]($textX - 2), [float]$currY)
$currY += 76

# Subtitle
$g.DrawString('National Paralympic Committee of Rwanda', $fontSub, $lightBlueBrush, [float]$textX, [float]$currY)
$currY += 50

# Tagline
$g.DrawString('Empowering Para-Athletes & Promoting Inclusion Through Sport', $fontTag, $mutedBrush, [float]$textX, [float]$currY)
$currY += 58

# Website pill
[int]$pillW = 200
[int]$pillH = 42
$pillBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(40, 255, 255, 255))
$g.FillRectangle($pillBrush, $textX, $currY, $pillW, $pillH)
$pillBrush.Dispose()

$pillPen = New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml('#4FC3F7'), 1)
$g.DrawRectangle($pillPen, $textX, $currY, $pillW, $pillH)
$pillPen.Dispose()

$g.DrawString('npcrwanda.org', $fontUrl, $cyanBrush, [float]($textX + 32), [float]($currY + 8))

# Bottom border accent
$bottomBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#FFD700'))
$g.FillRectangle($bottomBrush, 0, ($height - 4), $width, 4)
$bottomBrush.Dispose()

# Save in high-quality JPEG and PNG formats
$outDir = 'public/assets/img'
if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir -Force }
$jpgPath = Join-Path $outDir 'og-default.jpg'
$pngPath = Join-Path $outDir 'og-default.png'

# Save JPEG with high quality
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$encoderParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]95)
$bmp.Save($jpgPath, $codec, $encoderParams)
$encoderParams.Dispose()

$bmp.Save($pngPath, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Save('public/og-image.png', [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Save('src/app/opengraph-image.png', [System.Drawing.Imaging.ImageFormat]::Png)

Write-Host "Generated 1200x630 OG images: $jpgPath and $pngPath"

$fontBadge.Dispose()
$fontTitle.Dispose()
$fontSub.Dispose()
$fontTag.Dispose()
$fontUrl.Dispose()
$goldBrush.Dispose()
$whiteBrush.Dispose()
$lightBlueBrush.Dispose()
$cyanBrush.Dispose()
$mutedBrush.Dispose()
$g.Dispose()
$bmp.Dispose()
