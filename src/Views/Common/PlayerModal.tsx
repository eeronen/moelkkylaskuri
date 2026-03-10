import React from "react";
import {Modal, Pressable, StyleSheet, Text, View} from "react-native";
import {useGetString} from "../../Localization/StringContext";
import {useColors, useFontSizes} from "../Styles";

export const useModalStyles = () => {
    const colors = useColors();
    const fontSize = useFontSizes();
    return StyleSheet.create({
        overlay: {
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "center",
            alignItems: "center",
        },
        card: {
            backgroundColor: colors.white,
            borderRadius: 14,
            padding: 20,
            width: "85%",
            gap: 4,
        },
        title: {
            fontSize: fontSize.extraLarge,
            fontWeight: "bold",
            color: colors.black,
            marginBottom: 8,
            textAlign: "center",
        },
        sectionHeader: {
            fontSize: fontSize.small,
            fontWeight: "bold",
            color: colors.darkGray,
            marginBottom: 4,
            textTransform: "uppercase",
        },
        divider: {
            height: 1,
            backgroundColor: colors.lightGray,
            marginVertical: 8,
        },
        row: {
            flexDirection: "row",
            justifyContent: "space-between",
            paddingVertical: 3,
        },
        label: {fontSize: fontSize.default, color: colors.darkGray},
        value: {
            fontSize: fontSize.default,
            color: colors.black,
            fontWeight: "bold",
        },
        closeButton: {
            marginTop: 14,
            paddingVertical: 12,
            backgroundColor: colors.green,
            borderRadius: 10,
            alignItems: "center",
        },
        closeButtonText: {fontSize: fontSize.large, color: colors.black},
    });
};

export const PlayerModal: React.FC<{
    title: string;
    onClose: () => void;
    children: React.ReactNode;
}> = ({title, onClose, children}) => {
    const getString = useGetString();
    const styles = useModalStyles();
    return (
        <Modal transparent animationType="fade" onRequestClose={onClose}>
            <Pressable style={styles.overlay} onPress={onClose}>
                <Pressable style={styles.card} onPress={() => {}}>
                    <Text style={styles.title}>{title}</Text>
                    {children}
                    <Pressable style={styles.closeButton} onPress={onClose}>
                        <Text style={styles.closeButtonText}>
                            {getString("close")}
                        </Text>
                    </Pressable>
                </Pressable>
            </Pressable>
        </Modal>
    );
};

export const StatRow: React.FC<{label: string; value: React.ReactNode}> = ({
    label,
    value,
}) => {
    const styles = useModalStyles();
    return (
        <View style={styles.row}>
            <Text style={styles.label}>{label}</Text>
            {typeof value === "string" || typeof value === "number" ? (
                <Text style={styles.value}>{value}</Text>
            ) : (
                value
            )}
        </View>
    );
};

export const ModalSectionHeader: React.FC<{children: string}> = ({
    children,
}) => {
    const styles = useModalStyles();
    return <Text style={styles.sectionHeader}>{children}</Text>;
};

export const ModalDivider: React.FC = () => {
    const styles = useModalStyles();
    return <View style={styles.divider} />;
};
