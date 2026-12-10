plugins {
    id("com.android.application")
}

android {
    namespace = "com.oscar.binkx"
    compileSdk = 35

    defaultConfig {
        // Same ID forever, so every new version installs as an UPDATE to Binkx, never a second app
        applicationId = "com.oscar.binkx"
        minSdk = 26
        targetSdk = 35
        versionCode = 5
        versionName = "1.3.0"
    }

    // One fixed key for every build (laptop or GitHub), so new versions always install as updates.
    // Keep this repo PRIVATE: anyone with binkx.jks could sign apps as Binkx.
    signingConfigs {
        create("binkx") {
            storeFile = file("binkx.jks")
            storePassword = "binkxbrowse"
            keyAlias = "binkx"
            keyPassword = "binkxbrowse"
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("binkx")
        }
        debug {
            signingConfig = signingConfigs.getByName("binkx")
        }
    }
    lint {
        checkReleaseBuilds = false
        abortOnError = false
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation("androidx.core:core:1.13.1")
    implementation("androidx.webkit:webkit:1.12.1")
    // Sign in with Google
    implementation("androidx.credentials:credentials:1.3.0")
    implementation("androidx.credentials:credentials-play-services-auth:1.3.0")
    implementation("com.google.android.libraries.identity.googleid:googleid:1.1.1")
}
