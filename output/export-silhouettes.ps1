Add-Type -AssemblyName System.Drawing
$root=Join-Path $PSScriptRoot '../web/public/cards'
$out=Join-Path $PSScriptRoot 'sheep-silhouettes'
$catalog=Get-Content (Join-Path $PSScriptRoot '../web/src/catalog.json') -Raw | ConvertFrom-Json
$sheet=New-Object System.Drawing.Bitmap 1400,([int]([math]::Ceiling($catalog.Count/7)*360))
$sg=[System.Drawing.Graphics]::FromImage($sheet)
$sg.Clear([System.Drawing.Color]::FromArgb(250,248,239))
$font=New-Object System.Drawing.Font 'Microsoft YaHei',11
$brush=New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(73,86,57))
$matrix=New-Object System.Drawing.Imaging.ColorMatrix
$matrix.Matrix00=0;$matrix.Matrix11=0;$matrix.Matrix22=0
$attrs=New-Object System.Drawing.Imaging.ImageAttributes
$attrs.SetColorMatrix($matrix)
$rows=@()
for($i=0;$i -lt $catalog.Count;$i++){
 $r=$catalog[$i]
 $source=[System.Drawing.Bitmap]::FromFile((Join-Path $root ($r.id+'-sheep.png')))
 $target=New-Object System.Drawing.Bitmap $source.Width,$source.Height
 $g=[System.Drawing.Graphics]::FromImage($target)
 $g.Clear([System.Drawing.Color]::Transparent)
 $rect=New-Object System.Drawing.Rectangle 0,0,$source.Width,$source.Height
 $g.DrawImage($source,$rect,0,0,$source.Width,$source.Height,[System.Drawing.GraphicsUnit]::Pixel,$attrs)
 $filename=$r.id+'-silhouette.png'
 $target.Save((Join-Path $out $filename),[System.Drawing.Imaging.ImageFormat]::Png)
 $x=($i%7)*200;$y=[math]::Floor($i/7)*360
 $scale=[math]::Min(180/$source.Width,290/$source.Height)
 $w=[int]($source.Width*$scale);$h=[int]($source.Height*$scale)
 $sg.DrawImage($target,[int]($x+(200-$w)/2),[int]($y+10),$w,$h)
 $sg.DrawString($r.id+' '+$r.name,$font,$brush,[single]($x+8),[single]($y+306))
 $rows+=[pscustomobject]@{id=$r.id;name=$r.name;group=$r.group;file=$filename;width=$source.Width;height=$source.Height}
 $g.Dispose();$target.Dispose();$source.Dispose()
}
$sheet.Save((Join-Path $out 'overview.png'),[System.Drawing.Imaging.ImageFormat]::Png)
$rows | ConvertTo-Json | Set-Content (Join-Path $out 'manifest.json') -Encoding utf8
$sg.Dispose();$sheet.Dispose();$attrs.Dispose();$font.Dispose();$brush.Dispose()
Write-Output ('Exported '+$rows.Count+' transparent silhouettes.')

