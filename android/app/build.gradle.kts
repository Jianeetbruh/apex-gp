plugins {
    id("com.android.application")
}

android {
    namespace = "org.apexgp.game"
    compileSdk = 34

    defaultConfig {
        applicationId = "org.apexgp.game"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
