# Quick Setup Guide

## Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Expo CLI (will be installed with npm install)

## Installation Steps

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Download and add the Telugu font:**
   - Visit: https://fonts.google.com/noto/specimen/NotoSansTelugu
   - Download the font family
   - Extract `NotoSansTelugu-Bold.ttf`
   - Place it in: `assets/fonts/NotoSansTelugu-Bold.ttf`

3. **Start the development server:**
   ```bash
   npm start
   ```

4. **Run on device/emulator:**
   - Press `a` for Android
   - Press `i` for iOS
   - Scan QR code with Expo Go app on your phone

## Features Implemented

✅ Splash Screen with:
- Linear gradient background (#FCEABB to #FFFFFF)
- Telugu app title "వివాహబంధన్" in blue (#1976D2)
- Two subtitle lines in red and black
- Bottom-left circular badge "100% ఉచితం"
- Bottom-center touch button "ప్రారంభించడానికి తాకండి"
- Auto-navigation after 2.5 seconds to Onboarding Screen 1

## Project Structure

```
vivahabhandan/
├── App.tsx                    # Main app with navigation
├── screens/
│   ├── SplashScreen.tsx       # Splash screen component
│   └── OnboardingScreen1.tsx  # Onboarding screen placeholder
├── assets/
│   └── fonts/                 # Font files directory
└── package.json               # Dependencies
```

## Notes

- The app uses React Native with Expo
- All text is in Telugu
- No images or icons required (text-only UI)
- The splash screen automatically navigates after 2.5 seconds
- Users can also tap the bottom button to navigate immediately

