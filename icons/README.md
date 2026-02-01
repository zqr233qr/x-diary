# X-Diary Icons

The PWA requires icons in the following sizes:
- 72x72
- 96x96
- 128x128
- 144x144
- 152x152
- 192x192
- 384x384
- 512x512

## Icon Design

The X-Diary icon should be:
- Simple and minimalist
- Works on both light and dark backgrounds
- Recognizable at small sizes
- Uses the accent color (#4a90e2) as primary color

## Generating Icons

You can use the following tools to generate icons:

1. **Favicon.io**: https://favicon.io/
   - Upload a base image and generate all sizes
   - Download the generated icon pack

2. **RealFaviconGenerator**: https://realfavicongenerator.net/
   - More advanced options
   - Generates all required formats

3. **ImageMagick** (command line):
   ```bash
   # Start with a 512x512 base icon
   convert icon-512.png -resize 72x72 icon-72.png
   convert icon-512.png -resize 96x96 icon-96.png
   convert icon-512.png -resize 128x128 icon-128.png
   convert icon-512.png -resize 144x144 icon-144.png
   convert icon-512.png -resize 152x152 icon-152.png
   convert icon-512.png -resize 192x192 icon-192.png
   convert icon-512.png -resize 384x384 icon-384.png
   ```

4. **Online Photopea** (free Photoshop alternative):
   - https://www.photopea.com/
   - Create your design at 512x512
   - Export at different sizes

## Temporary Icons

For development, the browser will use a default icon if these files are missing.
For production, ensure all icon files are present in the `icons/` directory.
