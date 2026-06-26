# SmartCart Pro — Android (Capacitor)

Capacitor wraps the same React web app. The Android project is generated locally and is not committed to git.

## Prerequisites

- Node.js 18+
- Android Studio (latest stable)
- JDK 17+
- Android SDK

## App configuration

| Setting | Value |
|---------|-------|
| App name | SmartCart Pro |
| Package ID | `com.smartcartpro.app` |
| Web bundle | `../frontend/dist` |

Configured in `capacitor.config.ts`.

## First-time setup

```bash
cd mobile
npm install
npx cap add android
```

## Build for production APK

1. Set the production API URL in `frontend/.env`:

   ```
   VITE_API_BASE_URL=https://your-api.onrender.com/api/v1
   ```

2. Build and sync:

   ```bash
   cd mobile
   npm run build:android
   ```

   Or step by step:

   ```bash
   cd ../frontend && npm run build
   cd ../mobile && npx cap sync
   ```

3. Open Android Studio:

   ```bash
   npm run open:android
   ```

4. Build APK: **Build → Build Bundle(s) / APK(s) → Build APK(s)**

   Debug APK path (typical):

   `mobile/android/app/build/outputs/apk/debug/app-debug.apk`

## App icon

Replace launcher icons in:

```
mobile/android/app/src/main/res/mipmap-mdpi/ic_launcher.png
mobile/android/app/src/main/res/mipmap-hdpi/ic_launcher.png
mobile/android/app/src/main/res/mipmap-xhdpi/ic_launcher.png
mobile/android/app/src/main/res/mipmap-xxhdpi/ic_launcher.png
mobile/android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png
```

Use Android Studio **Image Asset** (right-click `res` → New → Image Asset) for easiest setup.

Source artwork: 1024×1024 PNG with transparent or solid background.

## Splash screen

Default Capacitor splash uses `android/app/src/main/res/drawable/` and theme colors.

To customize:

1. Add splash image to `mobile/android/app/src/main/res/drawable/splash.png`
2. Edit `mobile/android/app/src/main/res/values/styles.xml` launch theme background color
3. Or install `@capacitor/splash-screen` plugin (optional future enhancement)

Recommended splash: 2732×2732 PNG centered logo on `#ff6b35` (theme color).

## Backend requirements for Android

Add to Render `CORS_ORIGINS`:

```
https://your-app.vercel.app,https://localhost
```

Capacitor with `androidScheme: "https"` sends requests from origin `https://localhost`.

## Testing checklist

- [ ] App launches without white screen
- [ ] Login / register works against production API
- [ ] Home, search, product detail load
- [ ] Cart and checkout (COD/UPI placeholder)
- [ ] Smart Assistant opens and responds
- [ ] Help / contact pages load
- [ ] JWT persists after app restart

## Notes

- Rebuild the web bundle whenever frontend or `VITE_API_BASE_URL` changes.
- Do not use `http://localhost:5000` in APK builds — devices cannot reach your PC.
- Web app at Vercel is unchanged; Capacitor only packages the static build.
