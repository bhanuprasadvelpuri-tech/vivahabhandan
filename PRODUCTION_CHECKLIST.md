# Production Release Checklist

## Pre-Release

### Assets ✅
- [ ] App icon (1024x1024px) created and placed in `assets/icon.png`
- [ ] Android adaptive icon foreground created (`assets/adaptive-icon.png`)
- [ ] Android adaptive icon background created (optional, uses backgroundColor)
- [ ] Splash screen image created (`assets/splash.png`)
- [ ] All icons tested on physical devices

### Configuration ✅
- [x] `app.json` updated with icon paths
- [x] `app.json` updated with splash screen configuration
- [x] Version number set: `1.0.0`
- [x] Version code set: `1` (increment for each release)
- [x] Bundle identifier set: `com.vivahabandhan.app`
- [x] Package name set: `com.vivahabandhan.app`

### Code Quality ✅
- [x] Code review completed
- [x] Performance optimizations applied
- [x] Security rules deployed
- [x] Unused imports removed
- [x] Navigation errors fixed

### Testing ✅
- [ ] Test app icon appears correctly on home screen
- [ ] Test adaptive icon on Android (long-press to see)
- [ ] Test splash screen displays correctly
- [ ] Test on iOS device
- [ ] Test on Android device
- [ ] Test all major features
- [ ] Test payment flow
- [ ] Test chat functionality
- [ ] Test verification upload

### Build Configuration ✅
- [x] EAS Build configured
- [x] `eas.json` set up with profiles
- [x] Firebase security rules deployed
- [x] Environment variables configured

---

## Build Commands

### Development Build
```bash
eas build --profile development --platform android
```

### Preview Build (APK)
```bash
eas build --profile apk --platform android
```

### Production Build (AAB)
```bash
eas build --profile production --platform android
```

### iOS Build
```bash
eas build --profile production --platform ios
```

---

## Version Management

### Current Version
- **Version Name**: `1.0.0`
- **Version Code**: `1`

### Version Increment Guide

For each release:
1. **Patch Release** (bug fixes): `1.0.1`, `1.0.2`, etc.
2. **Minor Release** (new features): `1.1.0`, `1.2.0`, etc.
3. **Major Release** (breaking changes): `2.0.0`, `3.0.0`, etc.

**Version Code**: Always increment by 1 for each build

### Example
```json
{
  "version": "1.0.1",  // Updated version name
  "android": {
    "versionCode": 2   // Incremented version code
  }
}
```

---

## Icon Generation Tools

### Online Tools
1. **AppIcon.co**: https://www.appicon.co
   - Upload 1024x1024px icon
   - Generates all sizes automatically

2. **Icon Kitchen**: https://icon.kitchen
   - Android adaptive icon generator
   - Customizable foreground/background

3. **Canva**: https://www.canva.com
   - Professional design tool
   - Templates available

### Design Tools
1. **Figma**: https://www.figma.com
   - Professional vector design
   - Export to PNG

2. **Adobe Illustrator**: 
   - Industry standard
   - Export to PNG

---

## Splash Screen Design

### Current Configuration
- **Background Color**: #FCEABB (brand yellow)
- **Image**: `assets/splash.png`
- **Resize Mode**: contain

### Design Elements
- App name: "VivahaBandhan" / "వివాహబంధన్"
- Tagline: "100% ఉచితం" (100% Free)
- Brand colors: #D7263D, #003B73, #FCEABB
- Gradient background: #FCEABB to #FFFFFF

---

## Deployment Steps

1. **Generate Icons**
   ```bash
   node scripts/generate-placeholder-icons.js
   # Then convert SVG to PNG using design tool
   ```

2. **Place Assets**
   - Copy `icon.png` to `assets/`
   - Copy `adaptive-icon.png` to `assets/`
   - Copy `splash.png` to `assets/`

3. **Update Version** (if needed)
   ```json
   {
     "version": "1.0.0",
     "android": {
       "versionCode": 1
     }
   }
   ```

4. **Prebuild** (optional, for local testing)
   ```bash
   npx expo prebuild
   ```

5. **Build Production**
   ```bash
   eas build --profile production --platform android
   ```

6. **Submit to Store**
   ```bash
   eas submit --platform android
   ```

---

## Post-Release

- [ ] Monitor crash reports
- [ ] Monitor user feedback
- [ ] Track analytics
- [ ] Plan next release
- [ ] Update version for next build

---

## Resources

- **EAS Build Docs**: https://docs.expo.dev/build/introduction/
- **App Icons Guide**: https://docs.expo.dev/guides/app-icons/
- **Splash Screens**: https://docs.expo.dev/guides/splash-screens/
- **Version Management**: https://docs.expo.dev/workflow/versioning/

---

## Notes

- Icons must be 1024x1024px PNG files
- Android adaptive icon requires foreground image
- Splash screen should match brand identity
- Version code must increment for each release
- Test icons on physical devices before release

---

**Status**: Ready for icon assets! 🎨

