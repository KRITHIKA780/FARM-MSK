---
description: Steps to convert Jharkhand FarmAssist into a Mobile App (Android/iOS)
---

# Mobile Conversion Workflow (Jharkhand FarmAssist)

This workflow outlines the process of converting the existing React web application into a fully functional mobile application using **Capacitor**, the industry-standard tool by Ionic.

## Prerequisite: Network Configuration
On a mobile device, `localhost` refers to the phone itself. You must update your backend API URL in `frontend/src/App.jsx` to use your computer's **Local IP Address** (e.g., `192.168.1.X`).

## Step 1: Install Capacitor
Run these commands in the `frontend` directory:
```bash
npm install @capacitor/core @capacitor/cli
npx cap init "FarmAssist" "com.jharkhand.farmassist" --web-dir dist
```

## Step 2: Add Platforms
Install the platform-specific dependencies:
```bash
npm install @capacitor/android
npx cap add android
```

## Step 3: Build and Sync
Every time you make changes to the React code, you need to rebuild and sync:
```bash
npm run build
npx cap sync
```

## Step 4: Open in IDE
This command will open Android Studio:
```bash
npx cap open android
```

## Recommended Mobile Optimizations
1. **Camera Integration**: Use `@capacitor/camera` to allow users to take a photo of leaves directly within the app instead of just uploading files.
2. **GPS**: Use `@capacitor/geolocation` to automatically detect the farmer's location for more accurate weather and crop advice.
3. **Offline Support**: Implement a Service Worker (PWA) to allow the app to work partially without internet in rural areas.
