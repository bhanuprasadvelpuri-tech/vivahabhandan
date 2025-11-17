# App Icon Design Guide

## Specifications

### iOS App Icon
- **Size**: 1024x1024px
- **Format**: PNG (no transparency for iOS)
- **Corner Radius**: iOS will apply automatically
- **File**: `assets/icon.png`

### Android Adaptive Icon
- **Foreground**: 1024x1024px, centered in 1024x1024px canvas
- **Background**: 1024x1024px solid color or gradient
- **Safe Zone**: Keep important content within 768x768px center area
- **Files**: 
  - `assets/adaptive-icon.png` (foreground)
  - `assets/adaptive-icon-background.png` (background)

---

## Design Elements

### Brand Identity
- **App Name**: VivahaBandhan / వివాహబంధన్
- **Tagline**: "100% ఉచితం" (100% Free)

### Color Palette
- **Primary Red**: #D7263D
- **Primary Blue**: #003B73
- **Accent Yellow**: #FCEABB
- **Gold**: #F9D423
- **White**: #FFFFFF

### Suggested Designs

#### Option 1: Heart with Initials
- Heart shape in #D7263D
- "VB" initials in white
- Background: Gradient #FCEABB to #FFFFFF

#### Option 2: Wedding Rings
- Two interlocked rings in #003B73 and #D7263D
- Background: #FCEABB

#### Option 3: Telugu Letter
- Stylized "వి" (Vi) in #D7263D
- Decorative elements in #F9D423
- Background: Gradient

#### Option 4: Modern Minimalist
- Abstract "V" shape
- Gradient fill (#D7263D to #003B73)
- Background: #FCEABB

---

## Tools for Creating Icons

1. **Figma**: https://www.figma.com
2. **Canva**: https://www.canva.com
3. **Adobe Illustrator**: Professional vector design
4. **Online Icon Generators**: 
   - https://www.appicon.co
   - https://icon.kitchen

---

## Export Settings

### iOS Icon
- Export as PNG
- 1024x1024px
- No transparency
- RGB color mode

### Android Adaptive Icon
- Foreground: 1024x1024px PNG with transparency
- Background: 1024x1024px PNG (can be solid color)
- Export both separately

---

## Testing

After creating icons:
1. Place files in `assets/` folder
2. Run `npx expo prebuild`
3. Test on physical device
4. Verify icon appears correctly on home screen
5. Check adaptive icon on Android (long-press to see)

---

## Quick Start

If you need icons immediately, you can:
1. Use a placeholder icon generator
2. Create simple text-based icon with "VB"
3. Use brand colors
4. Replace with professional design later

