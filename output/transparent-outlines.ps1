Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Drawing;
public class TransparentOutlines {
 public static void Convert(string input,string output) {
  using(var source=new Bitmap(input)) {
   int left=source.Width,top=source.Height,right=0,bottom=0;
   for(int y=0;y<source.Height;y++) for(int x=0;x<source.Width;x++) {
    var c=source.GetPixel(x,y); int alpha=255-c.R;
    source.SetPixel(x,y,Color.FromArgb(alpha,0,0,0));
    if(alpha>8){left=Math.Min(left,x);right=Math.Max(right,x);top=Math.Min(top,y);bottom=Math.Max(bottom,y);}
   }
   left=Math.Max(0,left-12);top=Math.Max(0,top-12);right=Math.Min(source.Width-1,right+12);bottom=Math.Min(source.Height-1,bottom+12);
   using(var crop=source.Clone(new Rectangle(left,top,right-left+1,bottom-top+1),System.Drawing.Imaging.PixelFormat.Format32bppArgb)) crop.Save(output,System.Drawing.Imaging.ImageFormat.Png);
  }
 }
}
'@
0..28 | ForEach-Object {
 [TransparentOutlines]::Convert((Join-Path $PSScriptRoot "sheep-outlines/r$_-outline.png"),(Join-Path $PSScriptRoot "../web/public/outlines/r$_-outline.png"))
}
Write-Output 'Converted 29 outlines to cropped transparent line art.'
