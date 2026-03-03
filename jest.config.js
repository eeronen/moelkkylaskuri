/** @type {import('jest').Config} */
module.exports = {
    preset: "jest-expo",
    setupFiles: ["./testSetup.ts"],
    transformIgnorePatterns: [
        "node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|@reduxjs/toolkit|immer|react-redux)",
    ],
    collectCoverageFrom: [
        "**/*.{ts,tsx}",
        "!**/coverage/**",
        "!**/node_modules/**",
        "!**/babel.config.js",
        "!**/jest.setup.js",
    ],
    testMatch: [
        "**/__tests__/**/*-test.{ts,tsx}",
        "**/__tests__/**/*.test.{ts,tsx}",
    ],
};
