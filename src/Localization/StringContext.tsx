import {getLocales} from "expo-localization";
import React from "react";
import {defaultTexts, StringKey, TEXTS} from ".";
import {useSettings} from "../Views/SettingsUtils";

const StringContext = React.createContext<(key: StringKey) => string>(
    () => "Internal error",
);

const getStringsForLanguage = (language: "default" | "en" | "fi") => {
    if (language === "default") {
        const localeCode = getLocales()[0]?.languageCode || "en";
        return TEXTS[localeCode] || defaultTexts;
    }
    return TEXTS[language] || defaultTexts;
};

export const StringsProvider: React.FC<React.PropsWithChildren> = ({
    children,
}) => {
    const {language} = useSettings();

    const [strings, setStrings] = React.useState(() =>
        getStringsForLanguage(language),
    );

    React.useEffect(() => {
        setStrings(getStringsForLanguage(language));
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
