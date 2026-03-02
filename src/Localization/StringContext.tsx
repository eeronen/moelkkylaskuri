import {getLocales} from "expo-localization";
import React from "react";
import {defaultTexts, StringKey, TEXTS} from ".";
import {useSettings} from "../Views/SettingsUtils";

const StringContext = React.createContext<(key: StringKey) => string>(
    () => "Internal error",
);

export const StringsProvider: React.FC<React.PropsWithChildren> = ({
    children,
}) => {
    const {language} = useSettings();

    const [strings, setStrings] = React.useState(defaultTexts);

    React.useEffect(() => {
        // If language is set to "default", use device locale
        if (language === "default") {
            const deviceLocale = getLocales()[0];
            const localeCode = deviceLocale?.languageCode || "en";
            setStrings(TEXTS[localeCode] || defaultTexts);
        } else {
            setStrings(TEXTS[language] || defaultTexts);
        }
    }, [language]);

    const getString = React.useCallback(
        (key: StringKey) =>
            strings[key] || defaultTexts[key] || "<" + key + ">",
        [strings],
    );

    return (
        <StringContext.Provider value={getString}>
            {children}
        </StringContext.Provider>
    );
};

export const useGetString = () => React.useContext(StringContext);
