import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme as t } from "../styles/theme";
import type { Course, Progress } from "../types/course";
import { TactileButton } from "../components/ui/TactileButton";
import { Icon } from "../components/ui/Icon";
import { MamMascot } from "../components/mascot/MamMascot";
import { triggerHaptic, playSound } from "../lib/feedback";

type Props = Pick<Progress, "completed" | "reviews"> & {
  courses: Course[];
  onGrade: (key: string, remembered: boolean) => void;
  onExplore: () => void;
};

const INK = "#231B15";
const CARD_BG = "#FDFBF5";
const CARD_BORDER = "rgba(35, 27, 21, 0.13)";

export function Review({
  courses,
  completed,
  reviews,
  onGrade,
  onExplore,
}: Props) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const [revealed, setRevealed] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);
  const [sessionCount, setSessionCount] = useState(0);

  const cards = courses
    .flatMap((course) =>
      course.lessons.map((lesson, i) => ({
        key: `${course.id}:${i}`,
        lesson,
        course,
      })),
    )
    .filter((c) => completed[c.key]);

  const due = cards.filter((c) => !reviews[c.key] || reviews[c.key].due <= now);
  const card = due[0];

  const grade = (remembered: boolean) => {
    if (!card) return;
    onGrade(card.key, remembered);
    setRevealed(false);
    setChoice(null);
    setSessionCount((c) => c + 1);
  };

  const isCorrect = choice !== null && card ? choice === card.lesson.quiz.answer : false;

  return (
    <View style={styles.container}>
      {/* 1. Header tinh tế, chuẩn Editorial của Mầm */}
      <View style={styles.header}>
        <View style={styles.tagBadge}>
          <Icon name="review" size={13} color="#27843D" />
          <Text style={styles.tagText}>LẶP LẠI NGẮT QUÃNG</Text>
        </View>
        <Text style={styles.title}>Ôn tập kiến thức</Text>
        <Text style={styles.subtitle}>
          Củng cố trí nhớ dài hạn bằng các câu hỏi ngắn theo chu kỳ tối ưu não bộ.
        </Text>
      </View>

      {/* 2. Thẻ Tóm tắt Thống kê nhã nhặn */}
      <View style={styles.statsCard}>
        <View style={styles.statCol}>
          <Text style={[styles.statNumber, { color: due.length > 0 ? "#C05621" : "#27843D" }]}>
            {due.length}
          </Text>
          <Text style={styles.statLabel}>Cần ôn hôm nay</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statCol}>
          <Text style={styles.statNumber}>{cards.length}</Text>
          <Text style={styles.statLabel}>Bài đã hoàn thành</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statCol}>
          <Text style={styles.statNumber}>{sessionCount}</Text>
          <Text style={styles.statLabel}>Đã ôn đợt này</Text>
        </View>
      </View>

      {/* 3. Thẻ Câu hỏi ôn tập (Nếu có bài đến hạn) */}
      {card ? (
        <View style={styles.quizCard}>
          {/* Header câu hỏi: Khóa học & Bookmark */}
          <View style={styles.cardTopRow}>
            <View style={styles.coursePill}>
              <Text style={styles.courseEmoji}>{card.course.emoji}</Text>
              <Text numberOfLines={1} style={styles.courseTitle}>
                {card.course.title}
              </Text>
            </View>
            <Icon name="bookmark" size={17} color="rgba(35, 27, 21, 0.35)" />
          </View>

          {/* Nội dung câu hỏi */}
          <Text style={styles.questionText}>{card.lesson.quiz.question}</Text>

          {/* Danh sách lựa chọn 3D cơ học nhấn lún */}
          <View style={styles.optionsList}>
            {card.lesson.quiz.choices.map((text, i) => {
              const isSelected = choice === i;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  disabled={revealed}
                  key={i}
                  onPress={() => {
                    if (revealed) return;
                    triggerHaptic("selection");
                    playSound("tap");
                    setChoice(i);
                  }}
                  style={styles.optionWrap}
                >
                  {({ pressed }) => (
                    <>
                      <View
                        style={[
                          styles.optionRim,
                          isSelected && styles.optionRimSelected,
                        ]}
                      />
                      <View
                        style={[
                          styles.optionFace,
                          isSelected && styles.optionFaceSelected,
                          { top: pressed && !revealed ? 3 : 0 },
                        ]}
                      >
                        <View
                          style={[
                            styles.optionBadge,
                            isSelected && styles.optionBadgeSelected,
                          ]}
                        >
                          <Text
                            style={[
                              styles.optionBadgeText,
                              isSelected && styles.optionBadgeTextSelected,
                            ]}
                          >
                            {String.fromCharCode(65 + i)}
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.optionText,
                            isSelected && styles.optionTextSelected,
                          ]}
                        >
                          {text}
                        </Text>
                      </View>
                    </>
                  )}
                </Pressable>
              );
            })}
          </View>

          {/* Chưa lật đáp án: Nút 3D Tactile "Xem đáp án" */}
          {!revealed ? (
            <View style={{ marginTop: 6 }}>
              <TactileButton
                variant="primary"
                disabled={choice === null}
                onPress={() => {
                  triggerHaptic("medium");
                  playSound(choice === card.lesson.quiz.answer ? "success" : "reveal");
                  setRevealed(true);
                }}
              >
                XEM ĐÁP ÁN & GIẢI THÍCH
              </TactileButton>
            </View>
          ) : (
            /* Đã lật đáp án: Hộp giải thích chuẩn sơ đồ viền mực + Nút chấm điểm */
            <View style={styles.revealedSection}>
              <View
                style={[
                  styles.feedbackBox,
                  {
                    backgroundColor: isCorrect ? "#E6EDCF" : "#FCE1DA",
                    borderColor: INK,
                  },
                ]}
              >
                <View style={styles.feedbackHeader}>
                  <View
                    style={[
                      styles.feedbackPill,
                      {
                        backgroundColor: isCorrect ? "#869E45" : "#F0735E",
                        borderColor: INK,
                      },
                    ]}
                  >
                    <Text style={styles.feedbackPillText}>
                      {isCorrect ? "✓ Chính xác!" : "! Cùng ghi nhớ lại"}
                    </Text>
                  </View>
                </View>
                <Text style={styles.feedbackText}>{card.lesson.quiz.why}</Text>
              </View>

              <View style={styles.gradeActions}>
                {isCorrect ? (
                  <TactileButton
                    variant="primary"
                    onPress={() => {
                      triggerHaptic("success");
                      playSound("tap");
                      grade(true);
                    }}
                  >
                    TIẾP TỤC · ĐÃ NHỚ RÕ →
                  </TactileButton>
                ) : (
                  <>
                    <TactileButton
                      variant="primary"
                      onPress={() => {
                        triggerHaptic("light");
                        playSound("tap");
                        grade(false);
                      }}
                    >
                      ÔN LẠI SAU 10 PHÚT
                    </TactileButton>
                    <TactileButton
                      variant="secondary"
                      onPress={() => {
                        triggerHaptic("success");
                        playSound("tap");
                        grade(true);
                      }}
                    >
                      VẪN TÍNH LÀ ĐÃ NHỚ
                    </TactileButton>
                  </>
                )}
              </View>
            </View>
          )}
        </View>
      ) : (
        /* 4. Trạng thái Trống / Hoàn thành với linh vật Mầm Mascot đồng hành */
        <View style={styles.emptyCard}>
          <MamMascot
            size={96}
            mood={cards.length ? "happy" : "thinking"}
            interactive
          />
          <Text style={styles.emptyTitle}>
            {cards.length ? "Bạn đã ôn xong hôm nay!" : "Chưa có bài nào cần ôn"}
          </Text>
          <Text style={styles.emptyDesc}>
            {cards.length
              ? `Xuất sắc! Bạn đã hoàn thành ${sessionCount > 0 ? sessionCount : cards.length} câu ôn tập. Các kiến thức đã nhớ sẽ tự động lặp lại theo chu kỳ 1, 3, 7, 14 và 30 ngày để chuyển vào trí nhớ dài hạn.`
              : "Hãy hoàn thành bài học đầu tiên để kích hoạt chu trình lặp lại ngắt quãng. Câu hỏi ôn tập sẽ xuất hiện tại đây khi đến lịch."}
          </Text>
          <View style={{ width: "100%", marginTop: 8 }}>
            <TactileButton variant="primary" onPress={onExplore}>
              KHÁM PHÁ BÀI HỌC MỚI ↗
            </TactileButton>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 18,
    paddingTop: 10,
    paddingBottom: 24,
  },
  header: {
    gap: 6,
  },
  tagBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(39, 132, 61, 0.08)",
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: 999,
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: "rgba(39, 132, 61, 0.2)",
  },
  tagText: {
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 1.2,
    color: "#237335",
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: INK,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: "#6D6459",
  },
  // Khối Thống kê 3 cột
  statsCard: {
    backgroundColor: CARD_BG,
    borderRadius: 20,
    borderWidth: 1.2,
    borderColor: CARD_BORDER,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  statCol: {
    alignItems: "center",
    gap: 3,
    flex: 1,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "800",
    color: INK,
    letterSpacing: -0.3,
  },
  statLabel: {
    fontSize: 11.5,
    color: "#787065",
    fontWeight: "500",
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: "rgba(35, 27, 21, 0.1)",
  },
  // Thẻ Câu hỏi ôn tập
  quizCard: {
    backgroundColor: CARD_BG,
    borderWidth: 1.2,
    borderColor: CARD_BORDER,
    borderRadius: 24,
    padding: 20,
    gap: 16,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  coursePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(35, 27, 21, 0.05)",
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: 999,
    maxWidth: "80%",
  },
  courseEmoji: {
    fontSize: 13,
  },
  courseTitle: {
    fontSize: 12.5,
    fontWeight: "600",
    color: INK,
  },
  questionText: {
    fontSize: 17,
    lineHeight: 25,
    fontWeight: "700",
    color: INK,
  },
  optionsList: {
    gap: 11,
  },
  // Lựa chọn 3D cơ học
  optionWrap: {
    position: "relative",
    width: "100%",
    minHeight: 52,
  },
  optionWrapSelected: {},
  optionRim: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 3.5,
    bottom: 0,
    backgroundColor: "#C5BBAE",
    borderRadius: 15,
  },
  optionRimSelected: {
    backgroundColor: "#164B22",
  },
  optionFace: {
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: "#DDD5C6",
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  optionFaceSelected: {
    backgroundColor: "#F2F8F4",
    borderColor: "#27843D",
    borderWidth: 1.8,
  },
  optionBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "rgba(35, 27, 21, 0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
  optionBadgeSelected: {
    backgroundColor: "#27843D",
  },
  optionBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#6D6459",
  },
  optionBadgeTextSelected: {
    color: "#FFFFFF",
  },
  optionText: {
    fontSize: 14.5,
    lineHeight: 21,
    color: INK,
    flex: 1,
    fontWeight: "500",
  },
  optionTextSelected: {
    color: "#164B22",
    fontWeight: "600",
  },
  // Phần Đáp án và phản hồi
  revealedSection: {
    gap: 14,
    marginTop: 4,
  },
  feedbackBox: {
    borderRadius: 16,
    borderWidth: 1.8,
    padding: 16,
    gap: 8,
  },
  feedbackHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  feedbackPill: {
    borderRadius: 999,
    borderWidth: 1.5,
    paddingHorizontal: 11,
    paddingVertical: 3.5,
  },
  feedbackPillText: {
    fontSize: 12,
    fontWeight: "700",
    color: INK,
  },
  feedbackText: {
    fontSize: 14.5,
    lineHeight: 22,
    color: INK,
    fontWeight: "500",
  },
  gradeActions: {
    gap: 10,
    marginTop: 2,
  },
  // Thẻ trạng thái trống / Đã hoàn thành
  emptyCard: {
    backgroundColor: CARD_BG,
    borderRadius: 24,
    borderWidth: 1.2,
    borderColor: CARD_BORDER,
    paddingVertical: 32,
    paddingHorizontal: 22,
    alignItems: "center",
    gap: 12,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: INK,
    textAlign: "center",
    letterSpacing: -0.2,
  },
  emptyDesc: {
    fontSize: 14,
    lineHeight: 22,
    color: "#6D6459",
    textAlign: "center",
    maxWidth: 320,
  },
});
