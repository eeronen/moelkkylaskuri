import * as React from "react";
import {fireEvent, screen} from "@testing-library/react-native";
import {Application} from "../../../../App";

import {i18n} from "../../../Localization";
import {render} from "../../../../testUtils";

describe("Settings", () => {
    it("Should be openable from the main screen", () => {
        render(<Application />);
        expect(screen.getByText(i18n.getString("settings"))).toBeTruthy();
        fireEvent(screen.getByText(i18n.getString("settings")), "press");
        expect(
            screen.queryByText(i18n.getString("dropFromThreeMisses")),
        ).toBeTruthy();
    });

    it("Closing should take back to main screen", () => {
        render(<Application />);
        fireEvent(screen.getByText(i18n.getString("settings")), "press");
        expect(screen.queryByText(i18n.getString("back"))).toBeTruthy();

        fireEvent(screen.getByText(i18n.getString("back")), "press");
        expect(
            screen.queryByText(i18n.getString("playerSelectionTitle")),
        ).toBeTruthy();
    });
});
