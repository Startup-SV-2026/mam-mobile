import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { triggerHaptic, playSound } from "../../lib/feedback";
import { Icon } from "../ui/Icon";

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
  title: string;
  buttonActionText: string;
  answerLabel: string;
  answerSolid: string;
  answerSoft: string;
  mistakeLabel: string;
  mistakeSolid: string;
  mistakeSoft: string;
}

const INK = "#231B15";
const CARD_BG = "#FDFBF5";
const CARD_BORDER = "rgba(35, 27, 21, 0.13)";

// Bảng màu phẳng viền mực 1.8px đồng bộ chính xác với LessonFigure.tsx
const THEMES: ThemeConfig[] = [
  // 0: Botanical - Olive Moss & Coral Terracotta
  {
    title: "Góc suy ngẫm",
    buttonActionText: "Xem góc nhìn & lời giải",
    answerLabel: "Lời giải",
    answerSolid: "#869E45", // Olive Moss
    answerSoft: "#E6EDCF",
    mistakeLabel: "Điểm dễ nhầm lẫn",
    mistakeSolid: "#F0735E", // Coral Terracotta
    mistakeSoft: "#FCE1DA",
  },
  // 1: Terracotta - Warm Coral & Sage Teal
  {
    title: "Đổi góc nhìn",
    buttonActionText: "Khám phá chiều sâu vấn đề",
    answerLabel: "Góc nhìn mở khóa",
    answerSolid: "#58B8A5", // Sage Teal
    answerSoft: "#DCF2EE",
    mistakeLabel: "Lối mòn quen thuộc",
    mistakeSolid: "#F0735E", // Coral Terracotta
    mistakeSoft: "#FCE1DA",
  },
  // 2: Slate - Sky Blue & Warm Ochre
  {
    title: "Tự vấn bản thân",
    buttonActionText: "Mở khóa đúc kết bài học",
    answerLabel: "Đúc kết bài học",
    answerSolid: "#72C3FA", // Sky Blue
    answerSoft: "#E2F2FE",
    mistakeLabel: "Cạm bẫy cần tránh",
    mistakeSolid: "#DFB23B", // Warm Ochre
    mistakeSoft: "#F9EED0",
  },
];

export function SelfCheckCard({
  selfCheck,
  commonMistake,
  pageIndex = 0,
  variant: forcedVariant,
}: SelfCheckCardProps) {
  const [revealed, setRevealed] = useState(false);

  if (!selfCheck?.question) return null;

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
        {/* Header chuẩn editorial đồng bộ 100% với LessonFigure: Tiêu đề căn giữa + Bookmark góc phải */}
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>{cfg.title}</Text>
          <View style={styles.bookmarkWrapper}>
            <Icon name="bookmark" size={17} color="rgba(35, 27, 21, 0.35)" />
          </View>
        </View>

        {/* Question: Font sans-serif tự nhiên, đậm, căn giữa đồng bộ với layout thẻ sơ đồ */}
        <Text style={styles.questionText}>{selfCheck.question}</Text>

        {/* Hint: Phong cách tối giản như takeaway trong LessonFigure, không dùng hộp xám cồng kềnh */}
        {selfCheck.hint ? (
          <View style={styles.hintRow}>
            <Text style={styles.hintIcon}>💡</Text>
            <Text style={styles.hintText}>{selfCheck.hint}</Text>
          </View>
        ) : null}

        {!revealed ? (
          /* Nút mở lời giải: 3D tactile viền mực 1.8px đồng bộ với các hình khối trong diagram */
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
                  <Text style={styles.revealBtnText}>{cfg.buttonActionText}</Text>
                  <Text style={styles.revealArrow}>↗</Text>
                </View>
              </>
            )}
          </Pressable>
        ) : (
          <View style={styles.revealedContent}>
            {/* Box 1: Lời giải / Góc nhìn mở khóa - Đồng bộ hộp bo tròn viền mực và nền màu pastel như diagram */}
            <View
              style={[
                styles.diagramBox,
                { backgroundColor: cfg.answerSoft },
              ]}
            >
              <View
                style={[
                  styles.pillBadge,
                  { backgroundColor: cfg.answerSolid },
                ]}
              >
                <Text style={styles.pillBadgeText}>{cfg.answerLabel}</Text>
              </View>
              <Text style={styles.answerBodyText}>{selfCheck.answer}</Text>
            </View>

            {/* Box 2: Điểm dễ nhầm lẫn / Lối mòn - Hộp san hô đất viền mực */}
            {commonMistake ? (
              <View
                style={[
                  styles.diagramBox,
                  { backgroundColor: cfg.mistakeSoft },
                ]}
              >
                <View
                  style={[
                    styles.pillBadge,
                    { backgroundColor: cfg.mistakeSolid },
                  ]}
                >
                  <Text style={styles.pillBadgeText}>{cfg.mistakeLabel}</Text>
                </View>
                <Text style={styles.mistakeBodyText}>{commonMistake}</Text>
              </View>
            ) : null}

            {/* Nút thu gọn: 3D tactile nút bấm cơ học căn giữa */}
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                triggerHaptic("light");
                playSound("tap");
                setRevealed(false);
              }}
              style={styles.collapseWrap}
            >
              {({ pressed }) => (
                <>
                  <View style={styles.collapseRim} />
                  <View style={[styles.collapseFace, { top: pressed ? 3 : 0 }]}>
                    <Text style={styles.collapseText}>Thu gọn ▲</Text>
                  </View>
                </>
              )}
            </Pressable>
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
    borderRadius: 24,
    borderWidth: 1.2,
    borderColor: CARD_BORDER,
    padding: 22,
    gap: 16,
  },
  // Header: Tiêu đề căn giữa + Bookmark góc phải y hệt LessonFigure
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 22,
    position: "relative",
  },
  headerTitle: {
    fontSize: 15.5,
    lineHeight: 22,
    fontWeight: "700",
    color: INK,
    textAlign: "center",
    paddingHorizontal: 28,
  },
  bookmarkWrapper: {
    position: "absolute",
    right: 0,
    top: 2,
  },
  // Câu hỏi: Font sans-serif tiêu chuẩn, đậm, căn giữa
  questionText: {
    fontSize: 16.5,
    lineHeight: 24,
    fontWeight: "700",
    color: INK,
    textAlign: "center",
    paddingHorizontal: 4,
  },
  // Gợi ý nhẹ nhàng: Không dùng nền xám nặng nề
  hintRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
    marginTop: -4,
  },
  hintIcon: {
    fontSize: 13,
    color: "#8E806D",
  },
  hintText: {
    fontSize: 13.5,
    lineHeight: 20,
    color: "#6D5F4D",
    fontStyle: "italic",
    textAlign: "center",
    flex: 1,
  },
  // Nút 3D Tactile mở đáp án viền mực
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
    backgroundColor: INK,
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
    backgroundColor: "#72C3FA",
    borderRadius: 14,
    borderWidth: 1.8,
    borderColor: INK,
    paddingHorizontal: 16,
  },
  revealBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: INK,
  },
  revealArrow: {
    fontSize: 14,
    fontWeight: "700",
    color: INK,
  },
  revealedContent: {
    gap: 14,
    marginTop: 2,
  },
  // Khối hộp phong cách Diagram: Nền màu pastel + viền mực 1.8px bo tròn 14px
  diagramBox: {
    borderRadius: 14,
    borderWidth: 1.8,
    borderColor: INK,
    padding: 16,
    gap: 10,
  },
  pillBadge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: INK,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  pillBadgeText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: INK,
  },
  answerBodyText: {
    fontSize: 14.5,
    lineHeight: 22,
    color: INK,
    fontWeight: "500",
  },
  mistakeBodyText: {
    fontSize: 14.5,
    lineHeight: 22,
    color: INK,
    fontWeight: "500",
  },
  // Nút thu gọn 3D cơ học căn giữa
  collapseWrap: {
    position: "relative",
    height: 39,
    width: 140,
    alignSelf: "center",
    marginTop: 6,
  },
  collapseRim: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 3,
    height: 35,
    backgroundColor: INK,
    borderRadius: 12,
  },
  collapseFace: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 35,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: INK,
  },
  collapseText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: INK,
  },
});
