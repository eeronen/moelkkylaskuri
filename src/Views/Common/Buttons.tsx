import React from "react";
import {Pressable, StyleSheet, Text} from "react-native";
import {useColors, useFontSizes} from "../Styles";

export const Button: React.FC<{
    children: string;
    onPress: () => void;
    disabled?: boolean;
    testID?: string;
}> = ({children, onPress, disabled, testID}) => {
    const styles = useStyles();
    const containerStyle = StyleSheet.flatten([
        styles.container,
        disabled ? styles.disabledContainer : {},
    ]);

    const textStyle = [styles.text, disabled ? styles.disabledText : {}];

    return (
        <Pressable style={containerStyle} onPress={onPress} testID={testID}>
            <Text style={textStyle}>{children}</Text>
        </Pressable>
    );
};

const useStyles = () => {
    const colors = useColors();
    const fontSize = useFontSizes();
    return StyleSheet.create({
        container: {
            padding: 20,
            borderRadius: 10,
            backgroundColor: colors.lightGreen,
            justifyContent: "center",
            alignItems: "center",
            flexShrink: 1,
        },
        disabledContainer: {
            backgroundColor: colors.lightGray,
        },
        text: {
            fontSize: fontSize.large,
            color: colors.black,
        },
        disabledText: {
            color: colors.darkGray,
        },
    });
};
