import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import { triggerHaptic, playSound } from "../../lib/feedback";
import { monoFont } from "../ui/TactileButton";
import { Icon } from "../ui/Icon";
import { MonoButton } from "../ui/MamKit";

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
  accent: string;
  badgeBg: string;
  badgeBorder: string;
  buttonActionText: string;
  answerLabel: string;
  mistakeLabel: string;
  iconType: "sprout" | "balance" | "spark";
}

const INK = "#231B15";
const CARD_BG = "#FDFBF5";
const CARD_BORDER = "rgba(35, 27, 21, 0.13)";

const THEMES: ThemeConfig[] = [
  // 0: Mầm Botanical Green - Tươi mát, chiêm nghiệm tự nhiên (Trang 0, 3, 6...)
  {
    name: "botanical",
    badgeLabel: "GÓC SUY NGẪM",
    accent: "#27843D",
    badgeBg: "rgba(39, 132, 61, 0.08)",
    badgeBorder: "rgba(39, 132, 61, 0.22)",
    buttonActionText: "Xem góc nhìn & lời giải",
    answerLabel: "LỜI GIẢI",
    mistakeLabel: "ĐIỂM DỄ NHẦM LẪN",
    iconType: "sprout",
  },
  // 1: Warm Terracotta - Trầm ấm, đối chiếu tư duy & phá vỡ lối mòn (Trang 1, 4, 7...)
  {
    name: "terracotta",
    badgeLabel: "ĐỔI GÓC NHÌN",
    accent: "#C05621",
    badgeBg: "rgba(192, 86, 33, 0.08)",
    badgeBorder: "rgba(192, 86, 33, 0.22)",
    buttonActionText: "Khám phá chiều sâu vấn đề",
    answerLabel: "GÓC NHÌN MỞ KHÓA",
    mistakeLabel: "LỐI MÒN QUEN THUỘC",
    iconType: "balance",
  },
  // 2: Nordic Slate Blue - Trầm tĩnh, tự vấn & đúc kết bản thân (Trang 2, 5, 8...)
  {
    name: "slate",
    badgeLabel: "TỰ VẤN BẢN THÂN",
    accent: "#2A5C82",
    badgeBg: "rgba(42, 92, 130, 0.08)",
    badgeBorder: "rgba(42, 92, 130, 0.22)",
    buttonActionText: "Mở khóa đúc kết bài học",
    answerLabel: "ĐÚC KẾT BÀI HỌC",
    mistakeLabel: "CẠM BẪY CẦN TRÁNH",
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

  // Luân chuyển 3 phong cách theo trang để tinh tế thay đổi góc nhìn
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
      <View style={styles.card}>
        {/* Header tinh gọn chuẩn editorial đồng bộ với LessonFigure */}
        <View style={styles.headerRow}>
          <View
            style={[
              styles.badge,
              {
                backgroundColor: cfg.badgeBg,
                borderColor: cfg.badgeBorder,
              },
            ]}
          >
            <ThemeIcon type={cfg.iconType} color={cfg.accent} />
            <Text style={[styles.badgeText, { color: cfg.accent }]}>
              {cfg.badgeLabel}
            </Text>
          </View>
          <View style={styles.bookmarkWrapper}>
            <Icon name="bookmark" size={17} color="rgba(35, 27, 21, 0.35)" />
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
          /* Nút 3D tactile cơ học nhấn lún */
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              triggerHaptic("medium");
              playSound("reveal");
              setRevealed(true);
            }}
            style={styles.revealWrap}
          >
            {({ pressed }) => (
              <>
                <View style={styles.revealRim} />
                <View style={[styles.revealFace, { top: pressed ? 3.5 : 0 }]}>
                  <Text style={styles.revealBtnText}>
                    {cfg.buttonActionText.toLocaleUpperCase("vi")}
                  </Text>
                  <Text style={styles.revealArrow}>↗</Text>
                </View>
              </>
            )}
          </Pressable>
        ) : (
          <View style={styles.revealedContent}>
            {/* Box Lời giải / Góc nhìn mở khóa - Đồng bộ viền trái 4px và bo tròn 16 như Diagram Cards */}
            <View
              style={[
                styles.editorialBox,
                { borderLeftColor: cfg.accent },
              ]}
            >
              <View style={styles.boxHeaderRow}>
                <View
                  style={[
                    styles.boxIconBadge,
                    {
                      backgroundColor: cfg.badgeBg,
                      borderColor: cfg.accent,
                    },
                  ]}
                >
                  <Text style={[styles.boxIconText, { color: cfg.accent }]}>
                    ✓
                  </Text>
                </View>
                <Text
                  style={[
                    styles.tagMono,
                    { color: cfg.accent },
                  ]}
                >
                  {cfg.answerLabel}
                </Text>
              </View>
              <Text style={styles.answerText}>{selfCheck.answer}</Text>
            </View>

            {/* Box Điểm dễ nhầm lẫn / Lối mòn (nếu có) */}
            {commonMistake ? (
              <View
                style={[
                  styles.editorialBox,
                  { borderLeftColor: "#F0735E" },
                ]}
              >
                <View style={styles.boxHeaderRow}>
                  <View
                    style={[
                      styles.boxIconBadge,
                      {
                        backgroundColor: "rgba(240, 115, 94, 0.12)",
                        borderColor: "#F0735E",
                      },
                    ]}
                  >
                    <Text style={[styles.boxIconText, { color: "#C05621" }]}>
                      !
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.tagMono,
                      { color: "#C05621" },
                    ]}
                  >
                    {cfg.mistakeLabel}
                  </Text>
                </View>
                <Text style={styles.mistakeText}>{commonMistake}</Text>
              </View>
            ) : null}

            {/* Nút thu gọn 3D cơ học đồng bộ hệ thống */}
            <View style={styles.collapseWrapper}>
              <MonoButton
                label="Thu gọn ▲"
                onPress={() => setRevealed(false)}
              />
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    marginVertical: 18,
  },
  card: {
    backgroundColor: CARD_BG,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: CARD_BORDER,
    padding: 20,
    gap: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 24,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeText: {
    fontFamily: monoFont,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  bookmarkWrapper: {
    padding: 2,
  },
  questionText: {
    fontSize: 16.5,
    lineHeight: 24,
    fontWeight: "700",
    color: INK,
  },
  hintRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "rgba(35, 27, 21, 0.04)",
    borderRadius: 12,
    padding: 12,
  },
  hintIcon: {
    fontSize: 13.5,
    marginTop: 1,
  },
  hintText: {
    fontSize: 13.5,
    lineHeight: 20,
    color: "#6D6459",
    flex: 1,
    fontStyle: "italic",
  },
  // Nút 3D cơ học unrevealed
  revealWrap: {
    position: "relative",
    height: 48,
    width: "100%",
    marginTop: 4,
  },
  revealRim: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 3.5,
    height: 44,
    backgroundColor: "#C5BBAE",
    borderRadius: 14,
  },
  revealFace: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#DDD5C6",
    paddingHorizontal: 16,
  },
  revealBtnText: {
    fontFamily: monoFont,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.2,
    color: "#262320",
  },
  revealArrow: {
    fontSize: 14,
    fontWeight: "700",
    color: "#262320",
  },
  revealedContent: {
    gap: 12,
    marginTop: 2,
  },
  // Khối hộp editorial đồng bộ với ComparisonCards trong LessonFigure
  editorialBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: CARD_BORDER,
    borderLeftWidth: 4,
    padding: 16,
    gap: 10,
  },
  boxHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  boxIconBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  boxIconText: {
    fontSize: 11,
    fontWeight: "800",
  },
  tagMono: {
    fontFamily: monoFont,
    fontSize: 11.5,
    fontWeight: "800",
    letterSpacing: 1.4,
  },
  answerText: {
    fontSize: 14.5,
    lineHeight: 22,
    color: INK,
  },
  mistakeText: {
    fontSize: 14,
    lineHeight: 21,
    color: "#3D352E",
  },
  collapseWrapper: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
});
