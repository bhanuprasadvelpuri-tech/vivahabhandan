# Assets Directory

## Required Files for Production

### App Icons

1. **`icon.png`** (1024x1024px)
   - iOS and Android app icon
   - PNG format
   - No transparency for iOS
   - See `icon-design.svg` for reference

2. **`adaptive-icon.png`** (1024x1024px)
   - Android adaptive icon foreground
   - PNG format with transparency
   - Keep important content in center 768x768px safe zone
   - See `adaptive-icon-design.svg` for reference

3. **`adaptive-icon-background.png`** (1024x1024px) - Optional
   - Android adaptive icon background
   - If not provided, uses backgroundColor from app.json
   - Can be solid color or gradient

### Splash Screen

4. **`splash.png`** (2048x2048px recommended)
   - Splash screen image
   - PNG format
   - Will be resized automatically
   - Should match brand colors (#FCEABB background)

---

## Current Status

⚠️ **Placeholder icons needed!**

To generate placeholder SVG templates:
```bash
node scripts/generate-placeholder-icons.js
```

Then convert SVG to PNG using:
- Online converter: https://cloudconvert.com/svg-to-png
- Design tool: Figma, Canva, Adobe Illustrator
- Command line: ImageMagick, Inkscape

---

## Design Guidelines

See `icon-design-guide.md` for:
- Brand colors
- Design concepts
- Export settings
- Testing instructions

---

## Brand Colors

- **Primary Red**: #D7263D
- **Primary Blue**: #003B73
- **Accent Yellow**: #FCEABB
- **Gold**: #F9D423
- **White**: #FFFFFF

---

## Quick Start

1. Generate placeholder SVGs: `node scripts/generate-placeholder-icons.js`
2. Open SVG files in design tool
3. Create professional icons
4. Export as PNG (1024x1024px)
5. Place files in this directory
6. Test with `npx expo prebuild`

---

## Notes

- Icons will be automatically resized for different platforms
- Android adaptive icon requires foreground + background
- iOS icon should not have transparency
- Splash screen should match app branding

