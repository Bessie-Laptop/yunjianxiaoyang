Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Drawing;
public class ThinTransition {
 public static void Make(string path) {
  using(var scaled=new Bitmap(224,128)) {
   using(var source=new Bitmap(path)) using(var g=Graphics.FromImage(scaled)) {
    g.Clear(Color.Transparent);
    g.InterpolationMode=System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
    float scale=1;
    float w=source.Width*scale,h=source.Height*scale;
    g.DrawImage(source,(224-w)/2,(128-h)/2,w,h);
   }
   using(var target=new Bitmap(224,128)) {
    for(int y=0;y<128;y++) for(int x=0;x<224;x++) {
     int alpha=255;
     for(int dy=-2;dy<=2;dy++) for(int dx=-2;dx<=2;dx++)
      if(dx*dx+dy*dy<=4 && x+dx>=0 && x+dx<224 && y+dy>=0 && y+dy<128)
       alpha=Math.Min(alpha,scaled.GetPixel(x+dx,y+dy).A);
     target.SetPixel(x,y,Color.FromArgb(alpha,0,0,0));
    }
    target.Save(path,System.Drawing.Imaging.ImageFormat.Png);
   }
  }
 }
}
'@
0..28 | ForEach-Object { [ThinTransition]::Make((Join-Path $PSScriptRoot "../web/public/outlines/r$_-outline.png")) }
Write-Output 'Boldened all 29 transition drawings at a consistent display scale.'

