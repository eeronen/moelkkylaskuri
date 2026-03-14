/**
 * Expo Config Plugin for Mölkkylaskuri
 *
 * 1. Sets custom display name with special characters (Ö)
 * 2. Configures Android signing for release builds
 * 3. Loads signing credentials from .env.local automatically
 *
 * Required in .env.local:
 * - MOLKKYLASKURI_KEYSTORE_PASSWORD
 * - MOLKKYLASKURI_KEY_ALIAS
 * - MOLKKYLASKURI_KEY_PASSWORD
 */

const {
    withStringsXml,
    withAppBuildGradle,
    withGradleProperties,
} = require("@expo/config-plugins");
const fs = require("fs");
const path = require("path");

/**
 * Load environment variables from .env.local
 */
function loadEnvFile(projectRoot) {
    const envPath = path.join(projectRoot, ".env.local");
    const envVars = {};

    if (fs.existsSync(envPath)) {
        const content = fs.readFileSync(envPath, "utf8");
        content.split("\n").forEach(line => {
            const match = line.match(/^\s*([^#][^=]*?)\s*=\s*(.+?)\s*$/);
            if (match) {
                envVars[match[1]] = match[2];
            }
        });
        console.log("✓ Loaded signing credentials from .env.local");
    } else {
        console.warn(
            "⚠ Warning: .env.local not found. Copy .env.local.example and fill in your credentials.",
        );
    }

    return envVars;
}

/**
 * Add signing credentials and build configuration to gradle.properties
 */
function withSigningCredentials(config) {
    return withGradleProperties(config, config => {
        const envVars = loadEnvFile(config.modRequest.projectRoot);

        // Add signing credentials to gradle.properties
        if (envVars.MOLKKYLASKURI_KEYSTORE_PASSWORD) {
            config.modResults.push({
                type: "property",
                key: "MOLKKYLASKURI_KEYSTORE_PASSWORD",
                value: envVars.MOLKKYLASKURI_KEYSTORE_PASSWORD,
            });
        }
        if (envVars.MOLKKYLASKURI_KEY_ALIAS) {
            config.modResults.push({
                type: "property",
                key: "MOLKKYLASKURI_KEY_ALIAS",
                value: envVars.MOLKKYLASKURI_KEY_ALIAS,
            });
        }
        if (envVars.MOLKKYLASKURI_KEY_PASSWORD) {
            config.modResults.push({
                type: "property",
                key: "MOLKKYLASKURI_KEY_PASSWORD",
                value: envVars.MOLKKYLASKURI_KEY_PASSWORD,
            });
        }

        return config;
    });
}

/**
 * Add release signing configuration to app/build.gradle
 */
function withAndroidSigning(config) {
    return withAppBuildGradle(config, config => {
        let buildGradle = config.modResults.contents;

        // Check if signing config already exists
        if (
            buildGradle.includes(
                "storeFile file('../../molkkylaskuri-keystore.jks')",
            )
        ) {
            // If config exists, make sure release buildType uses it
            buildGradle = buildGradle.replace(
                /(release\s*\{[^}]*signingConfig\s+signingConfigs\.)debug/,
                "$1release",
            );
            config.modResults.contents = buildGradle;
            return config;
        }

        // Find the signingConfigs block and add release configuration
        const signingConfigsPattern =
            /(signingConfigs\s*\{[^}]*debug\s*\{[^}]*\})/;
        if (signingConfigsPattern.test(buildGradle)) {
            buildGradle = buildGradle.replace(
                signingConfigsPattern,
                `$1
        release {
            storeFile file('../../molkkylaskuri-keystore.jks')
            storePassword MOLKKYLASKURI_KEYSTORE_PASSWORD
            keyAlias MOLKKYLASKURI_KEY_ALIAS
            keyPassword MOLKKYLASKURI_KEY_PASSWORD
        }`,
            );
        }

        // Change the release buildType to use release signing config instead of debug
        buildGradle = buildGradle.replace(
            /(release\s*\{[^}]*signingConfig\s+signingConfigs\.)debug/,
            "$1release",
        );

        config.modResults.contents = buildGradle;
        return config;
    });
}

/**
 * Configure debug build type: different app name + applicationIdSuffix so
 * both debug and release can be installed on the same device simultaneously.
 */
function withDebugBuildConfig(config) {
    return withAppBuildGradle(config, config => {
        let buildGradle = config.modResults.contents;

        if (buildGradle.includes('applicationIdSuffix ".debug"')) {
            return config;
        }

        // Inject applicationIdSuffix and a debug app name into the debug buildType block.
        // The Expo-generated block looks like:
        //   debug {
        //       signingConfig signingConfigs.debug
        //   }
        buildGradle = buildGradle.replace(
            /(buildTypes\s*\{[^}]*debug\s*\{\s*)(signingConfig signingConfigs\.debug)/,
            `$1$2\n            applicationIdSuffix ".debug"\n            resValue "string", "app_name", "(dev) Mölkkylaskuri"`,
        );

        config.modResults.contents = buildGradle;
        return config;
    });
}

/**
 * Add releaseTest build type: like release but with a different app ID so
 * the test build can be installed alongside the real release app.
 */
function withReleaseTestBuildConfig(config) {
    return withAppBuildGradle(config, config => {
        let buildGradle = config.modResults.contents;

        if (buildGradle.includes('applicationIdSuffix ".test"')) {
            return config;
        }

        // Insert after the closing } of the release buildType block.
        // The release block always ends with the crunchPngs line.
        buildGradle = buildGradle.replace(
            /(crunchPngs enablePngCrunchInRelease\.toBoolean\(\)\s*\})/,
            `$1
        releaseTest {
            initWith(buildTypes.release)
            signingConfig signingConfigs.debug
            applicationIdSuffix ".test"
            resValue "string", "app_name", "(test) Mölkkylaskuri"
            minifyEnabled false
            shrinkResources false
            matchingFallbacks = ['release']
        }`,
        );

        config.modResults.contents = buildGradle;
        return config;
    });
}

/**
 * Set custom display name with Ö character
 */
function withMolkkyDisplayName(config) {
    return withStringsXml(config, config => {
        // Find the app_name string resource in the Android strings.xml
        const strings = config.modResults.resources.string;
        const appNameIndex = strings.findIndex(s => s.$.name === "app_name");

        // Replace it with our custom name that includes the Ö character
        if (appNameIndex >= 0) {
            strings[appNameIndex]._ = "Mölkkylaskuri";
        }

        return config;
    });
}

module.exports = function molkkyPlugin(config) {
    config = withMolkkyDisplayName(config);
    config = withDebugBuildConfig(config);
    config = withReleaseTestBuildConfig(config);
    config = withSigningCredentials(config);
    config = withAndroidSigning(config);
    return config;
};
