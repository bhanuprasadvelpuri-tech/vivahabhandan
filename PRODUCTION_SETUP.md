# Production Setup Guide

## Assets Required

### 1. App Icon (1024x1024px)
- **Location**: `assets/icon.png`
- **Format**: PNG with transparency
- **Size**: 1024x1024px
- **Design**: See `assets/icon-design.svg` for reference

### 2. Android Adaptive Icon
- **Foreground**: `assets/adaptive-icon.png` (1024x1024px)
- **Background**: `assets/adaptive-icon-background.png` (1024x1024px)
- **Format**: PNG
- **Design**: See adaptive icon guidelines below

### 3. Splash Screen Image
- **Location**: `assets/splash.png`
- **Format**: PNG
- **Size**: 2048x2048px (will be resized)
- **Design**: Brand colors with app name

---

## Icon Design Guidelines

### Brand Colors:
- **Primary Red**: #D7263D
- **Primary Blue**: #003B73
- **Accent Yellow**: #FCEABB
- **Gold**: #F9D423

### Icon Concept:
- Heart symbol with "VB" initials
- Or wedding rings symbol
- Or stylized "వి" (Telugu letter)
- Background: Gradient from #FCEABB to #FFFFFF
- Foreground: #D7263D or #003B73

---

## Version Information

- **Version Name**: 1.0.0 (semantic versioning)
- **Version Code**: 1 (increment for each release)
- **Build Number**: Auto-incremented by EAS Build

---

## Next Steps

1. Generate icons using design tool (Figma, Canva, etc.)
2. Export icons to specified locations
3. Run `npx expo prebuild` to generate native folders
4. Test icons on device
5. Build production APK/AAB

