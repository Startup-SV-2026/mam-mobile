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
          <Icon name="review" size={13} color={t.accent} />
          <Text style={styles.quizTagText}>Câu hỏi ôn tập · 1 phút</Text>
        </View>
      </View>

      <Text style={styles.quizQuestion}>
        {activeLesson.quiz.question}
      </Text>

      <View style={{ gap: 11, marginTop: 22 }}>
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
              style={({ pressed }) => [
                styles.option,
                isSelected && styles.optionSelected,
                pressed && { transform: [{ translateY: 3 }], borderBottomWidth: 1.5 },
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
                  isSelected && { color: "#16381E", fontWeight: "600" },
                ]}
              >
                {choice}
              </Text>

              {isSelected && (
                <View style={styles.optionCheck}>
                  <Icon name="check" size={16} color="#FFFFFF" />
                </View>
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
              backgroundColor: isCorrect ? "#F0F9F1" : "#FDF2F0",
              borderColor: isCorrect ? "#B6E5BD" : "#F7C7C2",
            },
          ]}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Text style={{ fontSize: 16 }}>{isCorrect ? "🌿" : "💭"}</Text>
            <Text
              style={{
                fontSize: 15,
                fontWeight: "700",
                color: isCorrect ? "#1F6330" : "#A83824",
              }}
            >
              {isCorrect ? "Chính xác tuyệt đối!" : "Góc nhìn cần lưu ý"}
            </Text>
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
  option: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderBottomWidth: 3.5,
    borderColor: "#E6DFD4",
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    minHeight: 64,
    shadowColor: t.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  optionSelected: {
    borderColor: t.accent,
    borderBottomColor: "#1C6B30",
    backgroundColor: "#F2F9F3",
  },
  optionLetterBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#F0ECE3",
    alignItems: "center",
    justifyContent: "center",
  },
  optionLetterBadgeSelected: {
    backgroundColor: t.accent,
  },
  optionLetterText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#787268",
  },
  optionLetterTextSelected: {
    color: "#FFFFFF",
  },
  optionChoiceText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 23,
    color: t.ink,
  },
  optionCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: t.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  quizFeedbackCard: {
    marginTop: 20,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1.5,
    gap: 6,
  },
  quizFeedbackWhy: {
    fontSize: 14.5,
    lineHeight: 22,
    color: t.ink,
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

