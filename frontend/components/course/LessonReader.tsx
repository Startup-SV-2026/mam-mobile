import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import type { Lesson, LessonPage } from "../../types/course";
import { ui, theme as t } from "../ui/ui";
import { Icon } from "../ui/Icon";
import { FlashcardView } from "./FlashcardView";
import { LessonIllustration } from "./LessonIllustration";
import { LessonFigure } from "./LessonFigure";
import { FormattedBody } from "./FormattedBody";
import { SelfCheckCard } from "./SelfCheckCard";
import { triggerHaptic, playSound } from "../../lib/feedback";

interface LessonContentProps {
  pageIndex: number;
  activeLesson: Lesson;
  page: LessonPage;
  courseId: string;
  courseTitle: string;
  lessonIndex: number;
  onOpenAIStatus?: () => void;
  onAskTutor?: (question: string) => void;
}

export function LessonContent({
  pageIndex,
  activeLesson,
  page,
  courseId,
  courseTitle,
  lessonIndex,
  onOpenAIStatus,
  onAskTutor,
}: LessonContentProps) {
  const showIllustration = pageIndex === 0 || !!page.illustration?.id;
  const followUpProse = page.example
    ? `${page.example.scenario.trim()}\n\n${page.example.explanation.trim()}`
    : "";

  return (
    <>
      <View style={{ marginTop: 12, marginBottom: 14 }}>
        <Text
          style={{
            fontSize: 24,
            fontWeight: "700",
            lineHeight: 33,
            color: t.ink,
            letterSpacing: -0.3,
          }}
        >
          {page.emoji ? `${page.emoji} ` : ""}{page.title || activeLesson.title}
        </Text>
      </View>

      <FormattedBody body={page.body} />
      {page.vocab ? <FlashcardView {...page.vocab} /> : null}

      {showIllustration ? (
        <>
          <LessonIllustration
            key={`${courseId}:${lessonIndex}:${pageIndex}`}
            lesson={activeLesson}
            courseTitle={courseTitle}
            pageIndex={pageIndex}
            onStatus={onOpenAIStatus}
          />
          {followUpProse ? (
            <View style={{ marginTop: 14 }}>
              <FormattedBody body={followUpProse} />
            </View>
          ) : null}
          {page.visual ? (
            <LessonFigure page={page} lesson={activeLesson} index={pageIndex} />
          ) : null}
        </>
      ) : (
        <>
          <LessonFigure page={page} lesson={activeLesson} index={pageIndex} />
          {followUpProse ? (
            <View style={{ marginTop: 6, marginBottom: 8 }}>
              <FormattedBody body={followUpProse} />
            </View>
          ) : null}
        </>
      )}

      {/* Active Reflection Card with 3 distinct UI variations */}
      <SelfCheckCard
        selfCheck={page.selfCheck}
        commonMistake={page.commonMistake}
        pageIndex={pageIndex}
      />

      {/* Contextual AI Copilot Button (Dynamic prompt per slide) */}
      {onAskTutor ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            triggerHaptic("selection");
            playSound("tap");
            const prompt =
              pageIndex % 3 === 0
                ? `Giải thích giúp mình trang "${page.title}" bằng một ví dụ đời thường hơn nhé.`
                : pageIndex % 3 === 1
                  ? `Trang "${page.title}" có điểm nào người mới học hay hiểu nhầm không bạn?`
                  : `Làm sao áp dụng nội dung trang "${page.title}" vào thực tế hàng ngày?`;
            onAskTutor(prompt);
          }}
          style={styles.copilotCard}
        >
          <View style={styles.copilotLeft}>
            <View style={styles.copilotIconCircle}>
              <Text style={styles.copilotEmoji}>
                {pageIndex % 3 === 0 ? "💡" : pageIndex % 3 === 1 ? "🔍" : "⚡"}
              </Text>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.copilotTitle}>
                {pageIndex % 3 === 0
                  ? "Chưa hiểu rõ trang này?"
                  : pageIndex % 3 === 1
                    ? "Cần thêm ví dụ thực tế?"
                    : "Muốn đào sâu bài học?"}
              </Text>
              <Text style={styles.copilotSub}>
                {pageIndex % 3 === 0
                  ? "Chạm để hỏi nhanh Gia sư Mầm AI"
                  : pageIndex % 3 === 1
                    ? "Nhờ Mầm AI phân tích tình huống"
                    : "Phản biện đa chiều cùng Mầm AI"}
              </Text>
            </View>
          </View>
          <View style={styles.copilotAction}>
            <Text style={styles.copilotActionText}>Hỏi ngay →</Text>
          </View>
        </Pressable>
      ) : null}
    </>
  );
}

interface QuizContentProps {
  activeLesson: Lesson;
  answer: number | null;
  checked: boolean;
  isCorrect: boolean;
  onSelectAnswer: (index: number) => void;
}

export function QuizContent({
  activeLesson,
  answer,
  checked,
  isCorrect,
  onSelectAnswer,
}: QuizContentProps) {
  return (
    <View style={{ paddingTop: 8, paddingBottom: 16 }}>
      <View style={{ alignItems: "center", marginBottom: 12 }}>
        <View style={styles.quizTag}>
          <Icon name="review" size={13} color="#27843D" />
          <Text style={styles.quizTagText}>CÂU HỎI ÔN TẬP · 1 PHÚT</Text>
        </View>
      </View>

      <Text style={styles.quizQuestion}>
        {activeLesson.quiz.question}
      </Text>

      <View style={{ gap: 12, marginTop: 20 }}>
        {activeLesson.quiz.choices.map((choice, i) => {
          const isSelected = answer === i;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              disabled={checked && isCorrect}
              key={i}
              onPress={() => {
                triggerHaptic("selection");
                playSound("tap");
                onSelectAnswer(i);
              }}
              style={styles.quizOptionWrap}
            >
              {({ pressed }) => (
                <>
                  <View
                    style={[
                      styles.quizOptionRim,
                      isSelected && styles.quizOptionRimSelected,
                    ]}
                  />
                  <View
                    style={[
                      styles.quizOptionFace,
                      isSelected && styles.quizOptionFaceSelected,
                      { top: pressed && !(checked && isCorrect) ? 3.5 : 0 },
                    ]}
                  >
                    <View
                      style={[
                        styles.optionLetterBadge,
                        isSelected && styles.optionLetterBadgeSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionLetterText,
                          isSelected && styles.optionLetterTextSelected,
                        ]}
                      >
                        {String.fromCharCode(65 + i)}
                      </Text>
                    </View>

                    <Text
                      style={[
                        styles.optionChoiceText,
                        isSelected && { color: "#164B22", fontWeight: "600" },
                      ]}
                    >
                      {choice}
                    </Text>

                    {isSelected && (
                      <View style={styles.optionCheck}>
                        <Icon name="check" size={13} color="#FFFFFF" />
                      </View>
                    )}
                  </View>
                </>
              )}
            </Pressable>
          );
        })}
      </View>

      {checked && (
        <View
          style={[
            styles.quizFeedbackCard,
            {
              backgroundColor: isCorrect ? "#E6EDCF" : "#FCE1DA",
              borderColor: "#231B15",
            },
          ]}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View
              style={[
                styles.feedbackPill,
                {
                  backgroundColor: isCorrect ? "#869E45" : "#F0735E",
                  borderColor: "#231B15",
                },
              ]}
            >
              <Text style={styles.feedbackPillText}>
                {isCorrect ? "✓ Chính xác tuyệt đối!" : "! Cùng lưu ý nhé"}
              </Text>
            </View>
          </View>
          <Text style={styles.quizFeedbackWhy}>
            {activeLesson.quiz.why}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  quizTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(39, 132, 61, 0.08)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    gap: 5,
  },
  quizTagText: {
    fontSize: 12,
    fontWeight: "600",
    color: t.accent,
  },
  quizQuestion: {
    fontSize: 22,
    lineHeight: 31,
    fontWeight: "700",
    color: t.ink,
    textAlign: "center",
    letterSpacing: -0.3,
    paddingHorizontal: 4,
  },
  quizOptionWrap: {
    position: "relative",
    width: "100%",
    minHeight: 58,
  },
  quizOptionRim: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 4,
    bottom: 0,
    backgroundColor: "#C5BBAE",
    borderRadius: 16,
  },
  quizOptionRimSelected: {
    backgroundColor: "#164B22",
  },
  quizOptionFace: {
    position: "relative",
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: "#DDD5C6",
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    minHeight: 56,
  },
  quizOptionFaceSelected: {
    borderColor: "#27843D",
    borderWidth: 1.8,
    backgroundColor: "#F2F8F4",
  },
  optionLetterBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(35, 27, 21, 0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
  optionLetterBadgeSelected: {
    backgroundColor: "#27843D",
  },
  optionLetterText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#6D6459",
  },
  optionLetterTextSelected: {
    color: "#FFFFFF",
  },
  optionChoiceText: {
    flex: 1,
    fontSize: 15.5,
    lineHeight: 22,
    color: t.ink,
    fontWeight: "500",
  },
  optionCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#27843D",
    alignItems: "center",
    justifyContent: "center",
  },
  quizFeedbackCard: {
    marginTop: 20,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.8,
    gap: 8,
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
    color: "#231B15",
  },
  quizFeedbackWhy: {
    fontSize: 14.5,
    lineHeight: 22,
    color: "#231B15",
    fontWeight: "500",
  },
  copilotCard: {
    marginTop: 10,
    marginBottom: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: "rgba(35, 27, 21, 0.03)",
    borderWidth: 1,
    borderColor: "rgba(35, 27, 21, 0.07)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  copilotLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  copilotIconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(35, 27, 21, 0.08)",
  },
  copilotEmoji: {
    fontSize: 14,
  },
  copilotTitle: {
    fontSize: 12.5,
    fontWeight: "600",
    color: "#231B15",
  },
  copilotSub: {
    fontSize: 11.5,
    color: "#787268",
    lineHeight: 15,
  },
  copilotAction: {
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: 999,
    backgroundColor: "#231B15",
  },
  copilotActionText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: "#FAF8F3",
  },
});

