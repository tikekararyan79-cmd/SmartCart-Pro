# Android APK Guide

SmartCart Pro ships a **Capacitor 7** Android wrapper around the same React web app.

Detailed steps: [mobile/README.md](../mobile/README.md)

---

## Quick reference

| Item | Value |
|------|-------|
| App name | SmartCart Pro |
| Package ID | `com.smartcartpro.app` |
| Web bundle | `frontend/dist` |
| Config file | `mobile/capacitor.config.ts` |

---

## Prerequisites

- Node.js 18+
- Android Studio
- JDK 17+
- Production backend deployed on Render
- Production `VITE_API_BASE_URL` configured

---

## Build steps

```bash
# 1. Configure API URL
cd frontend
# Edit .env:
# VITE_API_BASE_URL=https://your-api.onrender.com/api/v1
npm run build

# 2. Sync to Android
cd ../mobile
npm install
npx cap add android          # first time only
npx cap sync

# 3. Build APK
npx cap open android
# Android Studio → Build → Build APK(s)
```

Or use the combined script:

```bash
cd mobile
npm run build:android
npm run open:android
```

---

## App icon

Replace mipmap launcher icons under:

`mobile/android/app/src/main/res/mipmap-*/`

Recommended workflow: Android Studio → **File → New → Image Asset**.

Provide a **1024×1024** PNG source.

---

## Splash screen

Default Capacitor/Android launch screen uses theme colors.

Customize via:

- `mobile/android/app/src/main/res/drawable/`
- `mobile/android/app/src/main/res/values/styles.xml`

Suggested background: `#ff6b35` (SmartCart theme color).

Optional future: `@capacitor/splash-screen` plugin.

---

## Backend CORS for Android

Render `CORS_ORIGINS` must include:

```
https://localhost
```

Capacitor uses `androidScheme: "https"`, so the WebView origin is `https://localhost`.

Full example:

```
https://your-app.vercel.app,https://localhost
```

---

## Android APK test checklist

- [ ] App installs on device/emulator
- [ ] Splash/icon display correctly
- [ ] API calls reach Render (not localhost)
- [ ] Register / login
- [ ] Browse home, search, product detail
- [ ] Recommendations show with reasons
- [ ] Smart Assistant works
- [ ] Cart → checkout (COD/UPI placeholder)
- [ ] Help / contact pages
- [ ] Session persists after app restart
- [ ] Back navigation behaves correctly

---

## Important notes

- The `mobile/android/` folder is gitignored — run `npx cap add android` after clone
- Rebuild web + sync after any frontend or API URL change
- No separate mobile codebase — same React app as Vercel
- No Razorpay or live payment SDK in APK
