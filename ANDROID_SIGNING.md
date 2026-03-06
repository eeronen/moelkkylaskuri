# Android Release Build Setup

## Setup (One-time)

1. **Copy the environment template:**

    ```powershell
    Copy-Item .env.local.example .env.local
    ```

2. **Edit `.env.local` with your actual signing credentials:**

    ```env
    MOLKKYLASKURI_KEYSTORE_PASSWORD=your_actual_password
    MOLKKYLASKURI_KEY_ALIAS=your_actual_alias
    MOLKKYLASKURI_KEY_PASSWORD=your_actual_key_password
    ```

3. **Ensure keystore file exists:**
    - `molkkylaskuri-keystore.jks` should be in the project root
    - Both `.env.local` and `*.jks` are gitignored for security

## Building Release

### NPM Scripts (Recommended)

```powershell
# Build and run on device
npm run android:release

# Build AAB for Play Store
npm run build:aab

# Build APK for direct distribution
npm run build:apk
```

### Manual Commands

```powershell
# The plugin automatically loads .env.local during prebuild
npx expo run:android --variant release

# Or build directly with Gradle
cd android
.\gradlew bundleRelease  # AAB for Play Store
.\gradlew assembleRelease  # APK
```

## How It Works

1. **Config Plugin** ([app-plugin.js](./app-plugin.js))
    - Reads credentials from [.env.local](./.env.local) during `expo prebuild`
    - Automatically writes them to `android/gradle.properties` (gitignored)
    - Injects signing configuration into `android/app/build.gradle`
    - **Everything happens automatically - no manual steps needed!**

2. **Environment Variables** ([.env.local](./.env.local))
    - Stores sensitive credentials (gitignored)
    - Automatically loaded by the config plugin
    - No separate loading script required

3. **Keystore File** (molkkylaskuri-keystore.jks)
    - Stored in project root (outside regenerated `/android` folder)
    - Protected by .gitignore
    - Must be backed up separately!

## CI/CD Setup

For GitHub Actions, Bitrise, etc.:

1. **Store keystore as base64 secret:**

    ```powershell
    [Convert]::ToBase64String([IO.File]::ReadAllBytes("molkkylaskuri-keystore.jks"))
    ```

2. **Set these as repository secrets:**
    - `MOLKKYLASKURI_KEYSTORE_BASE64` (the base64 string from step 1)
    - `MOLKKYLASKURI_KEYSTORE_PASSWORD`
    - `MOLKKYLASKURI_KEY_ALIAS`
    - `MOLKKYLASKURI_KEY_PASSWORD`

3. **In your CI workflow, decode and create .env.local:**
    ```yaml
    - name: Setup signing
      run: |
          echo "${{ secrets.MOLKKYLASKURI_KEYSTORE_BASE64 }}" | base64 -d > molkkylaskuri-keystore.jks
          echo "MOLKKYLASKURI_KEYSTORE_PASSWORD=${{ secrets.MOLKKYLASKURI_KEYSTORE_PASSWORD }}" > .env.local
          echo "MOLKKYLASKURI_KEY_ALIAS=${{ secrets.MOLKKYLASKURI_KEY_ALIAS }}" >> .env.local
          echo "MOLKKYLASKURI_KEY_PASSWORD=${{ secrets.MOLKKYLASKURI_KEY_PASSWORD }}" >> .env.local
    ```

## Changing Keystore Passwords

To use more secure passwords:

```powershell
# 1. Backup first!
Copy-Item molkkylaskuri-keystore.jks molkkylaskuri-keystore.jks.backup

# 2. Change keystore password
keytool -storepasswd -keystore molkkylaskuri-keystore.jks
# Enter old: k3mal1kesko
# Enter new: (your secure password)

# 3. Change key password
keytool -keypasswd -alias molkkylaskuri -keystore molkkylaskuri-keystore.jks
# Enter keystore password: (your new password)
# Enter old key password: k3mal1kesko
# Enter new key password: (your secure password)

# 4. Update .env.local with new passwords
```

## Troubleshooting

**"Keystore not found"**

- Ensure `molkkylaskuri-keystore.jks` is in the project root
- Check the path in [app-plugin.js](./app-plugin.js)

**"Could not find signing credentials"**

- Make sure `.env.local` exists with correct values
- Run `npx expo prebuild --clean` to regenerate with new credentials
- Check plugin output during prebuild for warnings

**"Build succeeds but app won't install"**

- The signing may have used wrong credentials
- Ensure credentials match those used for previous releases uploaded to Play Store
- Check that the keystore file hasn't been modified
