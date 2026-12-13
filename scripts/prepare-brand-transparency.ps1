param(
  [string]$InputAsset = 'public/images/brand/logo-d-limpio.png',
  [string]$OutputAsset = 'public/images/brand/logo-d-transparente.png'
)
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
public static class BrandAlpha {
 public static void Convert(string input, string output) {
  using(var source = new Bitmap(input))
  using(var result = new Bitmap(source.Width, source.Height, PixelFormat.Format32bppArgb)) {
   Color bg = source.GetPixel(0,0);
   for(int y=0;y<source.Height;y++) for(int x=0;x<source.Width;x++) {
    Color c=source.GetPixel(x,y);
    double d=Math.Max(Math.Abs(c.R-bg.R),Math.Max(Math.Abs(c.G-bg.G),Math.Abs(c.B-bg.B)));
    double a=Math.Min(1,d/55.0);
    if(a<0.018) { result.SetPixel(x,y,Color.Transparent); continue; }
    int r=(int)Math.Round(Math.Max(0,Math.Min(255,(c.R-bg.R*(1-a))/a)));
    int g=(int)Math.Round(Math.Max(0,Math.Min(255,(c.G-bg.G*(1-a))/a)));
    int b=(int)Math.Round(Math.Max(0,Math.Min(255,(c.B-bg.B*(1-a))/a)));
    result.SetPixel(x,y,Color.FromArgb((int)Math.Round(a*255),r,g,b));
   }
   result.Save(output,ImageFormat.Png);
  }
 }
}
"@
$projectRoot = Split-Path -Parent $PSScriptRoot
[BrandAlpha]::Convert((Join-Path $projectRoot $InputAsset),(Join-Path $projectRoot $OutputAsset))


