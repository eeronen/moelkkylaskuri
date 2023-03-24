import {useSettings} from "./SettingsUtils";

const HUE = 86;
const SATURATION = "75%";

export const defaultIconSize = 22;
export const defaultIconColor = "black";

export const useFontSizes = () => {
    const settings = useSettings();
    if (settings.useLargerFontSize) {
        return {
            small: 16,
            default: 18,
            large: 20,
            extraLarge: 22,
        };
    } else {
        return {
            small: 14,
            default: 18,
            large: 18,
            extraLarge: 20,
        };
    }
};

export const useColors = () => {
    const settings = useSettings();
    if (settings.colorTheme === "dark") {
        return {
            lighterGreen: `hsl(${HUE}, ${SATURATION}, 5%)`,
            lightGreen: `hsl(${HUE}, ${SATURATION}, 10%)`,
            green: `hsl(${HUE}, ${SATURATION}, 35%)`,
            darkGreen: `hsl(${HUE}, ${SATURATION}, 50%)`,
            darkerGreen: `hsl(${HUE}, ${SATURATION}, 60%)`,
            lightGray: "#555555",
            gray: "#999999",
            darkGray: "#cccccc",
            black: "#eeeeee",
            white: "#222222",
            red: "#fc423f",
        };
    } else {
        return {
            lighterGreen: `hsl(${HUE}, ${SATURATION}, 90%)`,
            lightGreen: `hsl(${HUE}, ${SATURATION}, 60%)`,
            green: `hsl(${HUE}, ${SATURATION}, 35%)`,
            darkGreen: `hsl(${HUE}, ${SATURATION}, 20%)`,
            darkerGreen: `hsl(${HUE}, ${SATURATION}, 10%)`,
            lightGray: "#cccccc",
            gray: "#999999",
            darkGray: "#555555",
            black: "#222222",
            white: "#eeeeee",
            red: "#fc423f",
        };
    }
};
