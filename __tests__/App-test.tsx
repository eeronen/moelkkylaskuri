/**
 * @format
 */

import {screen} from "@testing-library/react-native";
import * as React from "react";
import {Application} from "../App";

import {i18n} from "../react-app/Localization";
import {render} from "../testUtils";

describe("Application core", () => {
    it("Should start from the add players view", () => {
        render(<Application />);
        expect(
            screen.getByText(i18n.getString("playerSelectionTitle")),
        ).toBeTruthy();
    });
});
