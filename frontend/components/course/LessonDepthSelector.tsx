import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { theme as t, ui } from "../ui/ui";
import { Icon } from "../ui/Icon";
import { MamMascot } from "../mascot/MamMascot";
import { TactileButton } from "../ui/TactileButton";
import { triggerHaptic, playSound } from "../../lib/feedback";
import type { Lesson } from "../../types/course";
import { getLessonOneSentence, getLessonTakeaways } from "../../../shared/lib/lesson-depth";

export type ReadingMode = "sentence" | "takeaways" | "full";

interface LessonDepthPillProps {
  mode: ReadingMode;
  onChangeMode: (mode: ReadingMode) => void;
}

export function LessonDepthPill({ mode, onChangeMode }: LessonDepthPillProps) {
  const tabs: { key: ReadingMode; label: string }[] = [
    { key: "sentence", label: "1 câu" },
    { key: "takeaways", label: "Ý chính" },
    { key: "full", label: "Đầy đủ" },
  ];

  return (
    <View style={styles.pillContainer}>
      {tabs.map((tab) => {
        const isActive = mode === tab.key;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={`Chế độ ${tab.label}`}
            onPress={() => {
              if (mode !== tab.key) {
                triggerHaptic("selection");
                playSound("tap");
                onChangeMode(tab.key);
              }
            }}
            style={[styles.tabButton, isActive && styles.tabButtonActive]}
          >
            <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

interface OneSentenceViewProps {
  lesson: Lesson;
  courseTitle: string;
  onReadFull: () => void;
  onTestYourself: () => void;
  onAskTutor?: (question: string) => void;
}

export function OneSentenceView({
  lesson,
  courseTitle,
  onReadFull,
  onTestYourself,
  onAskTutor,
}: OneSentenceViewProps) {
  const sentence = getLessonOneSentence(lesson);

  return (
    <View style={styles.sentenceScreen}>
      <View style={styles.sentenceContent}>
        <Text style={styles.quoteMark}>“</Text>
        <Text style={styles.sentenceText}>{sentence}</Text>
        <Text style={styles.conceptTag}>
          {lesson.title} · {courseTitle}
        </Text>
      </View>

      <View style={styles.footerActionContainer}>
        {onAskTutor ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hỏi Mầm AI về câu này"
            onPress={() => {
              triggerHaptic("selection");
              playSound("tap");
              onAskTutor(
                `Giải thích giúp mình câu đúc kết này nhé: "${sentence}" — Làm sao để áp dụng vào thực tế?`
              );
            }}
            style={styles.aiHelperPill}
          >
            <MamMascot size={26} mood="happy" interactive />
            <Text style={styles.aiHelperText}>Hỏi Mầm AI về câu này</Text>
            <Text style={styles.aiHelperArrow}>→</Text>
          </Pressable>
        ) : null}

        <View style={{ gap: 10, width: "100%", marginTop: 14 }}>
          <TactileButton
            variant="primary"
            size="lg"
            onPress={onTestYourself}
          >
            LÀM TRẮC NGHIỆM ÔN TẬP
          </TactileButton>
          <TactileButton
            variant="secondary"
            size="md"
            arrow
            onPress={onReadFull}
          >
            ĐỌC BÀI HỌC ĐẦY ĐỦ
          </TactileButton>
        </View>
      </View>
    </View>
  );
}

interface TakeawaysViewProps {
  lesson: Lesson;
  courseTitle: string;
  onReadFull: () => void;
  onTestYourself: () => void;
  onAskTutor?: (question: string) => void;
}

export function TakeawaysView({
  lesson,
  courseTitle,
  onReadFull,
  onTestYourself,
  onAskTutor,
}: TakeawaysViewProps) {
  const takeaways = getLessonTakeaways(lesson);
  const icons = ["🌱", "💡", "⚡", "🎯", "✨"];

  return (
    <View style={styles.takeawaysScreen}>
      <View style={{ marginBottom: 18 }}>
        <Text style={styles.takeawaysHeader}>Đúc kết cốt lõi</Text>
        <Text style={styles.takeawaysSub}>
          {takeaways.length} điểm quan trọng nhất của bài “{lesson.title}”
        </Text>
      </View>

      <View style={{ gap: 12 }}>
        {takeaways.map((item, idx) => (
          <View key={idx} style={styles.takeawayCard}>
            <View style={styles.takeawayIconWrap}>
              <Text style={{ fontSize: 16 }}>{icons[idx % icons.length]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.takeawayNumber}>Ý CHÍNH #{idx + 1}</Text>
              <Text style={styles.takeawayBody}>{item}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.footerActionContainer}>
        {onAskTutor ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hỏi Mầm AI đào sâu"
            onPress={() => {
              triggerHaptic("selection");
              playSound("tap");
              onAskTutor(
                `Mình vừa đọc các ý chính của bài "${lesson.title}". Bạn cho mình một ví dụ đời thường nhất để hiểu sâu hơn nhé!`
              );
            }}
            style={styles.aiHelperPill}
          >
            <MamMascot size={26} mood="happy" interactive />
            <Text style={styles.aiHelperText}>Nhờ Mầm AI phân tích ví dụ</Text>
            <Text style={styles.aiHelperArrow}>→</Text>
          </Pressable>
        ) : null}

        <View style={{ gap: 10, width: "100%", marginTop: 14 }}>
          <TactileButton
            variant="primary"
            size="lg"
            onPress={onTestYourself}
          >
            LÀM TRẮC NGHIỆM ÔN TẬP
          </TactileButton>
          <TactileButton
            variant="secondary"
            size="md"
            arrow
            onPress={onReadFull}
          >
            ĐỌC BÀI HỌC ĐẦY ĐỦ
          </TactileButton>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pillContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(38, 35, 32, 0.06)",
    borderRadius: 22,
    padding: 3,
    alignSelf: "center",
    marginTop: 4,
    marginBottom: 12,
  },
  tabButton: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 18,
  },
  tabButtonActive: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: "#787268",
  },
  tabLabelActive: {
    fontWeight: "700",
    color: "#262320",
  },

  // OneSentenceView styles
  sentenceScreen: {
    minHeight: 480,
    justifyContent: "space-between",
    paddingTop: 40,
    paddingBottom: 20,
    paddingHorizontal: 8,
  },
  sentenceContent: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
  },
  quoteMark: {
    fontSize: 48,
    lineHeight: 48,
    fontFamily: "serif",
    color: t.accent,
    opacity: 0.35,
    marginBottom: -16,
  },
  sentenceText: {
    fontSize: 24,
    lineHeight: 36,
    fontWeight: "700",
    color: "#262320",
    textAlign: "center",
    letterSpacing: -0.4,
    paddingHorizontal: 10,
  },
  conceptTag: {
    fontSize: 14,
    color: "#787268",
    textAlign: "center",
    marginTop: 20,
    fontWeight: "500",
  },

  // TakeawaysView styles
  takeawaysScreen: {
    minHeight: 480,
    paddingTop: 10,
    paddingBottom: 20,
  },
  takeawaysHeader: {
    fontSize: 23,
    fontWeight: "700",
    color: t.ink,
    letterSpacing: -0.4,
  },
  takeawaysSub: {
    fontSize: 13.5,
    color: t.muted,
    marginTop: 4,
  },
  takeawayCard: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#EAE4D8",
    padding: 16,
    shadowColor: t.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  takeawayIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "rgba(39, 132, 61, 0.08)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  takeawayNumber: {
    fontSize: 10.5,
    fontWeight: "700",
    color: t.accent,
    letterSpacing: 0.6,
    marginBottom: 3,
  },
  takeawayBody: {
    fontSize: 15,
    lineHeight: 22,
    color: t.ink,
    fontWeight: "500",
  },

  // Common footer actions
  footerActionContainer: {
    marginTop: 32,
    alignItems: "center",
  },
  aiHelperPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(35, 27, 21, 0.04)",
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 999,
    gap: 8,
    borderWidth: 1,
    borderColor: "rgba(35, 27, 21, 0.07)",
  },
  aiHelperText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: "#262320",
  },
  aiHelperArrow: {
    fontSize: 13,
    color: t.accent,
    fontWeight: "700",
  },
});
