Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System.Drawing;
public class OutlineExporter {
 public static void Export(string input,string output) {
  using(var source=new Bitmap(input)) using(var target=new Bitmap(source.Width,source.Height)) {
   var mask=new bool[source.Width,source.Height];
   for(int y=0;y<source.Height;y++) for(int x=0;x<source.Width;x++) mask[x,y]=source.GetPixel(x,y).A>128;
   using(var g=Graphics.FromImage(target)) {
    g.Clear(Color.White); g.SmoothingMode=System.Drawing.Drawing2D.SmoothingMode.AntiAlias;
    for(int y=1;y<source.Height-1;y++) for(int x=1;x<source.Width-1;x++)
     if(mask[x,y] && (!mask[x-1,y] || !mask[x+1,y] || !mask[x,y-1] || !mask[x,y+1]))
      g.FillEllipse(Brushes.Black,x-8,y-8,16,16);
   }
   target.Save(output,System.Drawing.Imaging.ImageFormat.Png);
  }
 }
}
'@
$out=Join-Path $PSScriptRoot 'sheep-outlines'
New-Item -ItemType Directory -Path $out -Force | Out-Null
0..28 | ForEach-Object {
 $id='r'+$_
 $destination=Join-Path $out ($id+'-outline.png')
 if($_ -eq 26) { Copy-Item (Join-Path $PSScriptRoot 'r26-outline-drawing.png') $destination -Force }
 else { [OutlineExporter]::Export((Join-Path $PSScriptRoot ('sheep-silhouettes/'+$id+'-silhouette.png')),$destination) }
}
Compress-Archive -Path (Join-Path $out '*.png') -DestinationPath (Join-Path $PSScriptRoot 'sheep-outlines.zip') -Force
Write-Output 'Exported 28 outlines and included the approved r26 outline.'
