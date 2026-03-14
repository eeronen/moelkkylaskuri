import React from "react";
import {Pressable, StyleSheet, Text, TextInput, View} from "react-native";
import {useSelector} from "react-redux";
import {useGetString} from "../../Localization/StringContext";
import {StoreState, useAppDispatch} from "../../store";
import {playersActions} from "../../store/Players";
import {CheckmarkIcon} from "../Common/Icons";
import {useColors, useFontSizes} from "../Styles";

export const NewPlayerInput: React.FC<{}> = () => {
    const getString = useGetString();
    const dispatch = useAppDispatch();
    const styles = useStyles();
    const colors = useColors();
    const existingPlayers = useSelector((state: StoreState) =>
        state.players.map(player => player.name),
    );
    const [draftValue, setDraftValue] = React.useState("");
    const [validation, setValidation] = React.useState<null | string>(null);

    const onChangeText = React.useCallback(
        (newValue: string) => {
            if (existingPlayers.includes(newValue)) {
                setValidation(getString("playerAlreadyExists"));
            } else {
                setValidation(null);
            }
            setDraftValue(newValue);
        },
        [setDraftValue, existingPlayers, getString],
    );

    const onSubmit = React.useCallback(() => {
        if (draftValue === "" || validation !== null) {
            return;
        }

        dispatch(playersActions.addPlayer(draftValue));
        setDraftValue("");
    }, [dispatch, draftValue, validation]);

    return (
        <View>
            <Text style={styles.validationText}>{validation}</Text>
            <View style={styles.inputRow}>
                <TextInput
                    testID="new-player-input"
                    style={[
                        styles.playerNameInput,
                        validation !== null
                            ? styles.invalidPlayerNameInput
                            : {},
                    ]}
                    value={draftValue}
                    onChangeText={onChangeText}
                    placeholder={getString("newPlayerPlaceholder")}
                    placeholderTextColor={colors.gray}
                    onSubmitEditing={onSubmit}
                    submitBehavior={validation !== null ? "submit" : "blurAndSubmit"}
                    clearButtonMode="while-editing"
                />
                {draftValue !== "" && (
                    <Pressable onPress={onSubmit}>
                        <CheckmarkIcon color={colors.darkGray} />
                    </Pressable>
                )}
            </View>
        </View>
    );
};

const useStyles = () => {
    const colors = useColors();
    const fontSize = useFontSizes();
    return StyleSheet.create({
        validationText: {
            color: colors.red,
            fontSize: fontSize.small,
            marginLeft: 10,
            height: 16,
        },
        inputRow: {
            flexDirection: "row",
            alignItems: "center",
            marginRight: 10,
        },
        playerNameInput: {
            flex: 1,
            marginLeft: 10,
            borderBottomWidth: 1,
            borderBottomColor: colors.lightGray,
            fontSize: fontSize.default,
            color: colors.black,
            padding: 10,
        },
        invalidPlayerNameInput: {
            borderColor: colors.red,
            borderBottomColor: colors.red,
            borderWidth: 1,
        },
    });
};
