import {NativeModules} from "react-native";

const defaultTexts = {
    playingPlayersTitle: "Pelaavat pelaajat",
    nonPlayingPlayersTitle: "Muut pelaajat",
    noPlayersSelected: "Ei pelaajia",
    newPlayerPlaceholder: "Uusi pelaaja",
    playerSelectionTitle: "Valitse pelaajat",
    startGame: "Aloita peli",
    miss: "Huti",
    gameHeader: "Peli käynnissä",
    endGameButton: "Lopeta peli",
    playAgain: "Pelaa uudestaan",
    returnToStart: "Lopeta peli",
    resultsHeader: "Lopputulokset",
    openSettings: "Asetukset",
    dropFromThreeMisses: "Kolmesta hudista tippuu",
    dropTo25: "Ylimenosta tippuu 25 pisteeseen",
    settings: "Asetukset",
    back: "Takaisin",
    useDarkTheme: "Käytä tummia värejä",
    useLargeFont: "Käytä suurempaa tekstin kokoa",
    average: "Keskiarvo",
    misses: "Hudit",
    undo: "Peruuta",
    redo: "Palauta",
};

const TEXTS: {[localeName: string]: {[stringName: string]: string}} = {
    default: defaultTexts,
    fi_FI: {
        playingPlayersTitle: "Pelaavat pelaajat",
        nonPlayingPlayersTitle: "Muut pelaajat",
        noPlayersSelected: "Ei pelaajia",
    },
};

class Localization {
    private currentStrings: {[key: string]: string};
    constructor() {
        const locale: string = NativeModules.I18nManager.localeIdentifier;
        this.currentStrings = TEXTS[locale] || TEXTS["default"];
    }

    getString(key: keyof typeof defaultTexts) {
        return (
            this.currentStrings[key] || defaultTexts[key] || "<" + "key" + ">"
        );
    }
}

export const i18n = new Localization();
