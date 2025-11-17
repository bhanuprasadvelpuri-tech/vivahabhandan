# Splash Screen Design Guide

## Specifications

- **Size**: 2048x2048px (recommended)
- **Format**: PNG
- **Background Color**: #FCEABB (brand yellow)
- **File**: `assets/splash.png`

---

## Design Elements

### Layout
```
┌─────────────────────────┐
│                         │
│                         │
│      [App Logo]         │
│                         │
│   వివాహబంధన్          │
│   VivahaBandhan         │
│                         │
│   [100% ఉచితం Badge]   │
│                         │
│                         │
└─────────────────────────┘
```

### Elements

1. **App Logo/Icon** (center)
   - Heart symbol with "VB"
   - Or wedding rings
   - Size: ~400x400px
   - Colors: #D7263D or #003B73

2. **App Name** (Telugu)
   - Text: "వివాహబంధన్"
   - Font: Bold, large
   - Color: #003B73 or #D7263D
   - Size: ~80-100px

3. **App Name** (English)
   - Text: "VivahaBandhan"
   - Font: Regular, medium
   - Color: #333333
   - Size: ~40-50px

4. **Free Badge**
   - Text: "100% ఉచితం"
   - Background: #D7263D
   - Text Color: #FFFFFF
   - Rounded corners
   - Size: ~200x60px

5. **Background**
   - Gradient: #FCEABB to #FFFFFF
   - Or solid: #FCEABB

---

## Design Tools

1. **Figma**: Create splash screen design
2. **Canva**: Use templates
3. **Adobe Photoshop**: Professional design
4. **Online Tools**: 
   - https://www.appicon.co (splash screen generator)

---

## Export Settings

- **Format**: PNG
- **Size**: 2048x2048px
- **Color Mode**: RGB
- **Resolution**: 72 DPI (for web/mobile)

---

## Quick Design

### Option 1: Simple Text-Based
- Large app name in center
- Brand colors
- Gradient background

### Option 2: Logo + Text
- App icon/logo in center
- App name below
- Badge at bottom

### Option 3: Minimalist
- Just app name
- Clean background
- Brand colors

---

## Testing

After creating splash screen:
1. Place `splash.png` in `assets/` folder
2. Run `npx expo prebuild`
3. Test on device
4. Verify splash screen displays correctly
5. Check timing (should match SplashScreen.tsx)

---

## Current Splash Screen

The app uses a React Native component (`SplashScreen.tsx`) that:
- Shows gradient background (#FCEABB to #FFFFFF)
- Displays Telugu and English app names
- Shows "100% ఉచితం" badge
- Auto-navigates after 2.5 seconds

The `splash.png` image will be shown during app startup before React Native loads.

---

## Notes

- Splash screen should match the React Native splash screen design
- Keep it simple and fast-loading
- Use brand colors consistently
- Ensure text is readable
- Test on different screen sizes

