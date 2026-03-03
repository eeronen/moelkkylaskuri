/**
 * Expo Config Plugin to set custom display name with special characters
 *
 * The "name" field in app.json can't contain special characters like Ö
 * because it's used for the internal Gradle project name in settings.gradle.
 *
 * This plugin modifies the Android strings.xml after prebuild to set the
 * user-facing display name that appears on users' phones to "Mölkkylaskuri"
 * with the proper Ö character.
 */

const {withStringsXml} = require("@expo/config-plugins");

module.exports = function withMolkkyDisplayName(config) {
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
};
