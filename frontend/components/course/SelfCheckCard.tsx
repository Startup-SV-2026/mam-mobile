import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import { triggerHaptic, playSound } from "../../lib/feedback";
import { theme } from "../../styles/theme";
import { monoFont } from "../ui/TactileButton";

export type SelfCheckVariant = "flip" | "contrast" | "poll";

export interface SelfCheckCardProps {
  selfCheck?: {
    question: string;
    hint: string;
    answer: string;
  };
  commonMistake?: string;
  pageIndex?: number;
  variant?: SelfCheckVariant;
}

interface ThemeConfig {
  name: string;
  badgeLabel: string;
  cardBg: string;
  cardBorder: string;
  accent: string;
  badgeBg: string;
  buttonBorder: string;
  buttonText: string;
  buttonActionText: string;
  answerBg: string;
  answerBorder: string;
  answerLabel: string;
  answerLabelColor: string;
  mistakeBg: string;
  mistakeBorder: string;
  mistakeLabel: string;
  mistakeLabelColor: string;
  iconType: "sprout" | "balance" | "spark";
}

const THEMES: ThemeConfig[] = [
  // 0: Mầm Botanical Green - Tươi mát, chiêm nghiệm tự nhiên (Trang 0, 3, 6...)
  {
    name: "botanical",
    badgeLabel: "GÓC SUY NGẪM",
    cardBg: "#F5FAF7",
    cardBorder: "#DCEEE2",
    accent: "#27843D",
    badgeBg: "rgba(39, 132, 61, 0.08)",
    buttonBorder: "rgba(39, 132, 61, 0.3)",
    buttonText: "#216E33",
    buttonActionText: "Xem góc nhìn & lời giải",
    answerBg: "#FFFFFF",
    answerBorder: "#D2E8DA",
    answerLabel: "LỜI GIẢI",
    answerLabelColor: "#216E33",
    mistakeBg: "#FDF8F5",
    mistakeBorder: "#F4DED8",
    mistakeLabel: "ĐIỂM DỄ NHẦM LẪN",
    mistakeLabelColor: "#A33924",
    iconType: "sprout",
  },
  // 1: Warm Terracotta - Trầm ấm, đối chiếu tư duy & phá vỡ lối mòn (Trang 1, 4, 7...)
  {
    name: "terracotta",
    badgeLabel: "ĐỔI GÓC NHÌN",
    cardBg: "#FAF5F2",
    cardBorder: "#EEDCD7",
    accent: "#A33924",
    badgeBg: "rgba(163, 57, 36, 0.08)",
    buttonBorder: "rgba(163, 57, 36, 0.3)",
    buttonText: "#8E2F1C",
    buttonActionText: "Khám phá chiều sâu vấn đề",
    answerBg: "#FFFFFF",
    answerBorder: "#F2D8D2",
    answerLabel: "GÓC NHÌN MỞ KHÓA",
    answerLabelColor: "#8E2F1C",
    mistakeBg: "#FFF8F6",
    mistakeBorder: "#F7DBD4",
    mistakeLabel: "LỐI MÒN QUEN THUỘC",
    mistakeLabelColor: "#A33924",
    iconType: "balance",
  },
  // 2: Nordic Slate Blue - Trầm tĩnh, tự vấn & đúc kết bản thân (Trang 2, 5, 8...)
  {
    name: "slate",
    badgeLabel: "TỰ VẤN BẢN THÂN",
    cardBg: "#F1F5F9",
    cardBorder: "#D2E0EB",
    accent: "#2A5C82",
    badgeBg: "rgba(42, 92, 130, 0.08)",
    buttonBorder: "rgba(42, 92, 130, 0.3)",
    buttonText: "#224A6A",
    buttonActionText: "Mở khóa đúc kết bài học",
    answerBg: "#FFFFFF",
    answerBorder: "#C8DBE8",
    answerLabel: "ĐÚC KẾT BÀN GIAO",
    answerLabelColor: "#224A6A",
    mistakeBg: "#FDF7F5",
    mistakeBorder: "#F2DDD6",
    mistakeLabel: "CẠM BẪY CẦN TRÁNH",
    mistakeLabelColor: "#A33924",
    iconType: "spark",
  },
];

function ThemeIcon({ type, color }: { type: ThemeConfig["iconType"]; color: string }) {
  if (type === "sprout") {
    return (
      <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
        <Path
          d="M12 22v-9m0 0a6 6 0 0 1 6-6h3a6 6 0 0 1-6 6h-3zm0 0a6 6 0 0 0-6-6H3a6 6 0 0 0 6 6h3z"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  }
  if (type === "balance") {
    return (
      <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
        <Path
          d="M9 17A6 6 0 1 0 9 5a6 6 0 0 0 0 12z"
          stroke={color}
          strokeWidth={1.8}
        />
        <Path
          d="M15 19a6 6 0 1 0 0-12 6 6 0 0 0 0 12z"
          stroke={color}
          strokeWidth={1.8}
          strokeDasharray="2.5 2"
        />
      </Svg>
    );
  }
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function SelfCheckCard({
  selfCheck,
  commonMistake,
  pageIndex = 0,
  variant: forcedVariant,
}: SelfCheckCardProps) {
  const [revealed, setRevealed] = useState(false);

  if (!selfCheck?.question) return null;

  // Luân chuyển 3 phong cách theo trang để phá bỏ sự đơn điệu 1 màu
  const themeIndex =
    typeof forcedVariant === "string"
      ? forcedVariant === "contrast"
        ? 1
        : forcedVariant === "poll"
          ? 2
          : 0
      : Math.abs(pageIndex) % 3;

  const cfg = THEMES[themeIndex];

  return (
    <View style={styles.cardContainer}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: cfg.cardBg,
            borderColor: cfg.cardBorder,
          },
        ]}
      >
        {/* Subtle, quiet header tag */}
        <View style={styles.badgeRow}>
          <View style={[styles.badge, { backgroundColor: cfg.badgeBg }]}>
            <ThemeIcon type={cfg.iconType} color={cfg.accent} />
            <Text style={[styles.badgeText, { color: cfg.accent }]}>
              {cfg.badgeLabel}
            </Text>
          </View>
        </View>

        {/* Reflection question */}
        <Text style={styles.questionText}>{selfCheck.question}</Text>

        {/* Optional gentle hint */}
        {selfCheck.hint ? (
          <View style={styles.hintRow}>
            <Text style={styles.hintIcon}>💡</Text>
            <Text style={styles.hintText}>{selfCheck.hint}</Text>
          </View>
        ) : null}

        {!revealed ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              triggerHaptic("medium");
              playSound("reveal");
              setRevealed(true);
            }}
            style={({ pressed }) => [
              styles.revealBtn,
              { borderColor: cfg.buttonBorder },
              pressed && styles.revealBtnPressed,
            ]}
          >
            <Text style={[styles.revealBtnText, { color: cfg.buttonText }]}>
              {cfg.buttonActionText}
            </Text>
            <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
              <Path
                d="M9 5l7 7-7 7"
                stroke={cfg.accent}
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Pressable>
        ) : (
          <View style={styles.revealedContent}>
            {/* Lối mòn nếu là dạng Đổi góc nhìn (Terracotta) */}
            {cfg.name === "terracotta" && commonMistake ? (
              <View
                style={[
                  styles.box,
                  {
                    backgroundColor: cfg.mistakeBg,
                    borderColor: cfg.mistakeBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.tagMono,
                    { color: cfg.mistakeLabelColor },
                  ]}
                >
                  {cfg.mistakeLabel}
                </Text>
                <Text style={styles.mistakeText}>{commonMistake}</Text>
              </View>
            ) : null}

            {/* Khối Lời giải / Góc nhìn mở khóa */}
            <View
              style={[
                styles.box,
                {
                  backgroundColor: cfg.answerBg,
                  borderColor: cfg.answerBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.tagMono,
                  { color: cfg.answerLabelColor },
                ]}
              >
                {cfg.answerLabel}
              </Text>
              <Text style={styles.answerText}>{selfCheck.answer}</Text>
            </View>

            {/* Common Mistake cho các dạng khác (nếu có) */}
            {cfg.name !== "terracotta" && commonMistake ? (
              <View
                style={[
                  styles.box,
                  {
                    backgroundColor: cfg.mistakeBg,
                    borderColor: cfg.mistakeBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.tagMono,
                    { color: cfg.mistakeLabelColor },
                  ]}
                >
                  {cfg.mistakeLabel}
                </Text>
                <Text style={styles.mistakeText}>{commonMistake}</Text>
              </View>
            ) : null}

            {/* Nút thu gọn thanh nhã */}
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                triggerHaptic("light");
                playSound("tap");
                setRevealed(false);
              }}
              style={styles.collapseBtn}
            >
              <Text style={styles.collapseText}>Thu gọn ▲</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    marginVertical: 14,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1.2,
    padding: 16,
    gap: 12,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: monoFont,
    fontSize: 10.5,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  questionText: {
    fontSize: 15.5,
    lineHeight: 22.5,
    fontWeight: "600",
    color: theme.ink,
  },
  hintRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    paddingHorizontal: 2,
  },
  hintIcon: {
    fontSize: 13,
    marginTop: 1,
  },
  hintText: {
    fontSize: 13,
    lineHeight: 18,
    color: "#787268",
    flex: 1,
    fontStyle: "italic",
  },
  revealBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderBottomWidth: 3.5,
    borderRadius: 15,
    borderColor: "#DDD5C6",
    borderBottomColor: "#C5BBAE",
    paddingVertical: 11,
    paddingHorizontal: 16,
    marginTop: 2,
  },
  revealBtnPressed: {
    transform: [{ translateY: 2.5 }],
    borderBottomWidth: 1.5,
  },
  revealBtnText: {
    fontSize: 13.5,
    fontWeight: "700",
  },
  revealedContent: {
    gap: 10,
    marginTop: 2,
  },
  box: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 13,
    gap: 5,
  },
  tagMono: {
    fontFamily: monoFont,
    fontSize: 10.5,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  answerText: {
    fontSize: 14,
    lineHeight: 21,
    color: theme.ink,
  },
  mistakeText: {
    fontSize: 13.5,
    lineHeight: 20,
    color: "#4A352F",
  },
  collapseBtn: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
    marginTop: 2,
  },
  collapseText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#8C7E6C",
  },
});
