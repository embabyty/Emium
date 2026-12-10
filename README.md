# Binkx Browse for Android

A real Android app: every tab is a full Chromium web view, wrapped in the Binkx look.
Works on phones (address bar at the bottom), tablets, foldables and Chromebooks (tab strip at the top),
switching live as you fold, unfold or rotate. Edge-to-edge, predictive back, themed icon, dark mode.

## Put it on your phone (one time setup)
1. Install **Android Studio** (free) from https://developer.android.com/studio
2. Unzip this folder, then in Android Studio: **File → Open** → pick the `Binkx Android` folder.
   Let it finish "Gradle sync" (first time downloads a few things).
3. On your phone: Settings → About phone → tap **Build number** 7 times → back to Settings →
   System → **Developer options** → turn on **USB debugging**.
4. Plug your phone in, accept the prompt on the phone, pick it in the device dropdown at the top
   of Android Studio and press the green **Run ▶** button. Binkx installs and opens.

No cable? **Build → Build App Bundle(s) / APK(s) → Build APK(s)**, then send
`app/build/outputs/apk/debug/app-debug.apk` to your phone and open it.

## Updating
Every version keeps the same app ID (`com.oscar.binkx`), so installing a newer build from the same
computer **updates** Binkx and keeps your tabs, bookmarks and settings.

## Make it your default browser
Phone Settings → Apps → Default apps → Browser app → **Binkx**.
