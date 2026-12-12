# Set up "Sign in with Google" for Binkx (one time, ~10 mins, free)

You make one Google Cloud project with 3 "clients": one for Windows, two for Android.

## 1. Create the project
1. Go to https://console.cloud.google.com and sign in.
2. Top bar → project picker → **New project** → name it `Binkx` → **Create**, then select it.

## 2. Consent screen (what people see when they sign in)
1. Menu → **Google Auth Platform** (or "APIs & Services → OAuth consent screen") → **Get started**.
2. App name: `Binkx Browse`, support email: yours → Audience: **External** → contact email → Create.
3. **Audience** tab → Test users → **Add users** → add your Google email (while testing, only listed users can sign in).
   When you release Binkx: Audience → **Publish app** (Binkx only asks for name/email/photo, so no review is needed).

## 3. Windows client
1. **Clients** → **Create client** → type **Desktop app** → name `Binkx Windows` → Create.
2. Copy the **Client ID** and **Client secret**.
3. In Binkx on Windows: Settings → **Account & Binkx Share** → Google sign-in setup → paste both → **Sign in with Google**.

## 4. Android clients
1. **Create client** → type **Web application** → name `Binkx Android server` → Create → copy its **Client ID**.
2. In Android Studio open `app/src/main/res/values/google.xml` and paste it between the tags:
   `<string name="google_web_client_id" translatable="false">PASTE-HERE.apps.googleusercontent.com</string>`
3. Get your app's SHA-1: in Android Studio press **Ctrl twice** (Run anything) → type `gradle signingReport` → Enter.
   Copy the **SHA1** line under `Variant: debug`.
4. Back in Google Cloud: **Create client** → type **Android** → package name `com.oscar.binkx` → paste the SHA-1 → Create.
5. Press ▶ Run in Android Studio. Settings → Account → **Sign in with Google**.

It can take a few minutes after creating clients before sign-in works. Sign in with the **same Google account**
on both devices and Binkx Share connects them automatically.

## Binkx Share privacy
Shared tabs, text and files are end-to-end encrypted on your device before they're sent through the free
ntfy.sh relay. Files up to 14 MB; the relay deletes them after a few hours.
