# Production AAB Build Instructions

## ✅ Prebuild Complete

The `expo prebuild --clean` command completed successfully! Native Android project has been generated.

---

## ⚠️ EAS Build Status

**Current Issue**: EAS Build requires interactive input for Android keystore generation, which cannot be automated in non-interactive mode.

**Build Credits**: You've used 100% of your included build credits for this month.

---

## Build Options

### Option 1: Interactive EAS Build (Recommended)

Run this command in your terminal (interactive mode):

```bash
npx eas build -p android --profile production
```

When prompted:
- **Generate a new Android Keystore?** → Type `yes` and press Enter
- EAS will generate and securely store your keystore

**Note**: This requires:
- EAS account with available build credits (or pay-as-you-go)
- Interactive terminal session

---

### Option 2: Local Build (Alternative)

Build locally using Gradle:

```bash
# Navigate to android directory
cd android

# Build release AAB
./gradlew bundleRelease

# Output will be at:
# android/app/build/outputs/bundle/release/app-release.aab
```

**Requirements**:
- Android SDK installed
- Java JDK installed
- Local signing key configured

---

### Option 3: Configure Keystore Manually

1. **Generate keystore manually**:
   ```bash
   keytool -genkeypair -v -storetype PKCS12 -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
   ```

2. **Configure in `eas.json`**:
   ```json
   {
     "build": {
       "production": {
         "android": {
           "buildType": "app-bundle",
           "gradleCommand": ":app:bundleRelease"
         }
       }
     }
   }
   ```

3. **Or use EAS credentials**:
   ```bash
   eas credentials
   ```

---

## Current Configuration

### ✅ Completed
- [x] `expo prebuild --clean` - Successfully generated Android project
- [x] Icon files created (placeholder PNGs)
- [x] Splash screen configured
- [x] Version set: 1.0.0 (versionCode: 1)
- [x] EAS Build profile configured

### ⚠️ Pending
- [ ] Android keystore generation (requires interactive input)
- [ ] EAS Build credits (100% used - need pay-as-you-go or wait for reset)
- [ ] Replace placeholder icons with final designs

---

## Build Commands Reference

### EAS Build (Cloud)
```bash
# Production AAB
npx eas build -p android --profile production

# Preview APK
npx eas build -p android --profile apk

# Development build
npx eas build -p android --profile development
```

### Local Build
```bash
# Prebuild (already done)
npx expo prebuild --clean

# Build release AAB
cd android
./gradlew bundleRelease

# Build debug APK
./gradlew assembleDebug
```

---

## Keystore Setup

### Generate Keystore via EAS (Easiest)
```bash
eas credentials
# Select Android → Production → Generate new keystore
```

### Generate Keystore Manually
```bash
keytool -genkeypair -v -storetype PKCS12 \
  -keystore my-release-key.keystore \
  -alias my-key-alias \
  -keyalg RSA -keysize 2048 -validity 10000
```

**Store securely**: Never commit keystore to git!

---

## Next Steps

1. **Upgrade EAS CLI** (optional):
   ```bash
   npm install -g eas-cli@latest
   ```

2. **Run interactive build**:
   ```bash
   npx eas build -p android --profile production
   ```
   - Answer prompts interactively
   - EAS will handle keystore generation

3. **Or build locally**:
   ```bash
   cd android
   ./gradlew bundleRelease
   ```

4. **Replace placeholder icons** before final release:
   - Use `assets/icon-generator.html` to create final icons
   - Or use design tool with SVG templates
   - Replace `assets/icon.png` and `assets/adaptive-icon.png`

---

## Troubleshooting

### Build Credits Exhausted
- Wait for monthly reset
- Upgrade to paid plan
- Use local build instead

### Keystore Issues
- Run `eas credentials` to manage keystores
- Or generate manually and configure

### Prebuild Errors
- Ensure all assets exist (icons, splash)
- Check `app.json` configuration
- Run `npx expo-doctor` to diagnose issues

---

## Output Location

### EAS Build
- Download from: https://expo.dev/accounts/[your-account]/builds
- Or use: `eas build:list` to see builds

### Local Build
- AAB: `android/app/build/outputs/bundle/release/app-release.aab`
- APK: `android/app/build/outputs/apk/release/app-release.apk`

---

## Status

✅ **Prebuild**: Complete  
⚠️ **Build**: Requires interactive input or local build  
📝 **Icons**: Placeholder icons created (replace before release)

---

**Ready to build!** Run the interactive EAS Build command or use local Gradle build. 🚀

