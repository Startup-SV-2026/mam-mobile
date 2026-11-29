import React from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { Icon, type IconName } from "./Icon";
import { theme as t } from "../../styles/theme";
import { triggerHaptic, playSound } from "../../lib/feedback";

export const monoFont = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "ui-monospace, SFMono-Regular, Menlo, monospace",
});

export interface TactileButtonProps {
  children: React.ReactNode;
  onPress: () => void;
  variant?: "primary" | "secondary" | "neutral";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  icon?: IconName;
  arrow?: boolean;
  mono?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * TactileButton:
 * Wondering-signature 3D mechanical push button with physical bottom rim bevel,
 * crisp uppercase monospace text, and mechanical depression on press.
 */
export function TactileButton({
  children,
  onPress,
  variant = "primary",
  size = "lg",
  disabled = false,
  icon,
  arrow = false,
  mono = true,
  style,
}: TactileButtonProps) {
  const isSecondary = variant === "secondary";
  const isNeutral = variant === "neutral";

  // Colors:
  // Primary: Mầm green face with darker green bevel rim
  // Secondary: Clean white face with warm beige bevel rim (matches image exactly)
  // Neutral: Warm clay grey face with darker grey bevel rim
  const faceBg = isSecondary
    ? "#FFFFFF"
    : isNeutral
      ? "#8D8882"
      : "#237335";

  const rimBg = isSecondary
    ? "#C5BBAE"
    : isNeutral
      ? "#68645F"
      : "#164B22";

  const textColor = isSecondary ? "#262320" : "#FFFFFF";
  const borderColor = isSecondary ? "#DDD5C6" : rimBg;

  const height = size === "lg" ? 52 : size === "md" ? 42 : 34;
  const borderRadius = size === "lg" ? 18 : size === "md" ? 15 : 12;
  const bevel = size === "sm" ? 3 : 4;

  const handlePress = () => {
    if (disabled) return;
    triggerHaptic("light");
    playSound("tap");
    onPress();
  };

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.wrapper,
        { height: height + bevel },
        disabled && { opacity: 0.45 },
        style,
      ]}
    >
      {({ pressed }) => (
        <>
          {/* Bottom bevel rim (anchored to bottom) */}
          <View
            style={[
              styles.rim,
              {
                height,
                borderRadius,
                backgroundColor: rimBg,
                top: bevel,
              },
            ]}
          />

          {/* Top face that mechanically depresses when pressed */}
          <View
            style={[
              styles.face,
              {
                height,
                borderRadius,
                backgroundColor: faceBg,
                borderColor,
                top: pressed ? bevel : 0,
              },
            ]}
          >
            {arrow && (
              <Text
                style={[
                  styles.arrowText,
                  { color: textColor, marginRight: 6 },
                ]}
              >
                ↗
              </Text>
            )}
            {icon && (
              <View style={{ marginRight: 6 }}>
                <Icon
                  name={icon}
                  size={size === "lg" ? 17 : 14}
                  color={textColor}
                />
              </View>
            )}
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                mono && {
                  fontFamily: monoFont,
                  letterSpacing: size === "lg" ? 1.6 : 1.3,
                  fontWeight: "800",
                },
                {
                  color: textColor,
                  fontSize: size === "lg" ? 14 : size === "md" ? 12.5 : 11,
                },
              ]}
            >
              {typeof children === "string" && mono
                ? children.toLocaleUpperCase("vi")
                : children}
            </Text>
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "relative",
    width: "100%",
  },
  rim: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  face: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    borderWidth: 1.5,
  },
  arrowText: {
    fontSize: 14,
    fontWeight: "700",
  },
  label: {
    fontWeight: "700",
    textAlign: "center",
  },
});
