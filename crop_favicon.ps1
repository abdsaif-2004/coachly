Add-Type -AssemblyName System.Drawing

$srcPath = "C:\Users\Saif Khrino\.gemini\antigravity\brain\70b4179f-c66b-497e-8e39-a2fe2d85c1f6\media__1776701036989.png"
$destPath = "c:\Users\Saif Khrino\Desktop\coachly\favicon.png"

$bmp = [System.Drawing.Bitmap]::FromFile($srcPath)

$minX = $bmp.Width
$maxX = 0
$minY = $bmp.Height
$maxY = 0

# Find blue pixels (the 'O' in COACHLY)
# We look for pixels where Blue is significantly higher than Red
for ($y = 0; $y -lt $bmp.Height; $y++) {
    for ($x = 0; $x -lt $bmp.Width; $x++) {
        $c = $bmp.GetPixel($x, $y)
        # Blue 'O' has high blue, lower red
        if ($c.B -gt 130 -and $c.R -lt 100 -and $c.G -gt 80) {
            if ($x -lt $minX) { $minX = $x }
            if ($x -gt $maxX) { $maxX = $x }
            if ($y -lt $minY) { $minY = $y }
            if ($y -gt $maxY) { $maxY = $y }
        }
    }
}

if ($minX -le $maxX) {
    # We found the blue 'O'. Let's include the 'C' as well if possible, or just the 'O'.
    # The 'O' is very recognizable. Let's make a square centered on the 'O'.
    $centerX = [math]::Round(($minX + $maxX) / 2)
    $centerY = [math]::Round(($minY + $maxY) / 2)
    
    # We want a square that covers the O and maybe some padding.
    $oWidth = $maxX - $minX
    $oHeight = $maxY - $minY
    $size = [math]::Max($oWidth, $oHeight) * 1.5 # add padding
    
    $cropX = [math]::Max(0, $centerX - $size / 2)
    $cropY = [math]::Max(0, $centerY - $size / 2)
    
    # Ensure we don't go out of bounds
    if ($cropX + $size -gt $bmp.Width) { $size = $bmp.Width - $cropX }
    if ($cropY + $size -gt $bmp.Height) { $size = $bmp.Height - $cropY }
    
    $rect = New-Object System.Drawing.Rectangle([int]$cropX, [int]$cropY, [int]$size, [int]$size)
    $cropped = $bmp.Clone($rect, $bmp.PixelFormat)
    $cropped.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $cropped.Dispose()
    Write-Host "Cropped around blue element. Saved to $destPath"
} else {
    # If no blue found, just crop the center square.
    $size = [math]::Min($bmp.Width, $bmp.Height)
    $cropX = ($bmp.Width - $size) / 2
    $cropY = ($bmp.Height - $size) / 2
    $rect = New-Object System.Drawing.Rectangle([int]$cropX, [int]$cropY, [int]$size, [int]$size)
    $cropped = $bmp.Clone($rect, $bmp.PixelFormat)
    $cropped.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $cropped.Dispose()
    Write-Host "No blue found, cropped center square. Saved to $destPath"
}

$bmp.Dispose()
