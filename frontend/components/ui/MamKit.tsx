import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { Icon, type IconName } from "./Icon";
import { theme as t } from "./ui";
import { triggerHaptic, playSound } from "../../lib/feedback";

// Shared Wondering-style building blocks, tinted for Mầm.

export const monoFont = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "ui-monospace, SFMono-Regular, Menlo, monospace",
});

/** Bottom-up dark scrim so white titles read well on artwork. */
export function Scrim({ height = "60%" }: { height?: number | `${number}%` }) {
  return (
    <View pointerEvents="none" style={[styles.scrim, { height }]}>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="mamScrim" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#0F1F14" stopOpacity="0" />
            <Stop offset="1" stopColor="#0F1F14" stopOpacity="0.62" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#mamScrim)" />
      </Svg>
    </View>
  );
}

/** 3D tactile monospace button, e.g. "LỘ TRÌNH", "XEM TẤT CẢ" (matching Wondering EDIT/SHARE buttons). */
export function MonoButton({
  label,
  onPress,
}: {
  label: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        triggerHaptic("light");
        playSound("tap");
        onPress?.();
      }}
      style={styles.monoWrap}
    >
      {({ pressed }) => (
        <>
          <View style={styles.monoRim} />
          <View style={[styles.monoFace, { top: pressed ? 3.5 : 0 }]}>
            <Text style={styles.monoText}>{label.toLocaleUpperCase("vi")}</Text>
          </View>
        </>
      )}
    </Pressable>
  );
}

/** Section header: accent icon + title + soft chip, optional right action. */
export function SectionHeader({
  icon,
  title,
  chip,
  action,
  onAction,
}: {
  icon?: IconName;
  title: string;
  chip?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        {icon && <Icon name={icon} size={20} color={t.primary} />}
        <Text style={styles.headerTitle}>{title}</Text>
        {chip ? (
          <View style={styles.chip}>
            <Text style={styles.chipText}>{chip}</Text>
          </View>
        ) : null}
      </View>
      {action ? <MonoButton label={action} onPress={onAction} /> : null}
    </View>
  );
}

/** Small translucent dark chip used on top of artwork. */
export function ArtChip({ icon, label }: { icon?: IconName; label: string }) {
  return (
    <View style={styles.artChip}>
      {icon && <Icon name={icon} size={13} color="#FFFFFF" />}
      <Text style={styles.artChipText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  monoWrap: {
    position: "relative",
    height: 38,
  },
  monoRim: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 3.5,
    height: 34,
    backgroundColor: "#C5BBAE",
    borderRadius: 14,
  },
  monoFace: {
    paddingVertical: 7,
    paddingHorizontal: 15,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#DDD5C6",
    alignItems: "center",
    justifyContent: "center",
  },
  monoText: {
    fontFamily: monoFont,
    fontSize: 11.5,
    letterSpacing: 1.8,
    fontWeight: "800",
    color: "#262320",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 1,
  },
  headerTitle: {
    fontSize: 21,
    fontWeight: "600",
    color: t.ink,
    letterSpacing: -0.4,
  },
  chip: {
    backgroundColor: t.soft,
    paddingVertical: 3,
    paddingHorizontal: 9,
    borderRadius: 8,
  },
  chipText: {
    fontSize: 12,
    color: t.muted,
  },
  artChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(15,31,20,0.55)",
    paddingVertical: 5,
    paddingHorizontal: 9,
    borderRadius: 11,
  },
  artChipText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "500",
  },
});
