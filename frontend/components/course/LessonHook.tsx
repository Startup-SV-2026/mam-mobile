import React from "react";
import { View, Text, StyleSheet } from "react-native";
import type { Lesson } from "../../types/course";
import { theme as t } from "../ui/ui";
import { Icon } from "../ui/Icon";

interface LessonHookProps {
  lesson: Lesson;
  courseTitle?: string;
}

export function LessonHook({ lesson, courseTitle }: LessonHookProps) {
  // Derive hook text
  const quoteText =
    lesson.openingQuote?.text?.trim() ||
    extractProvocativeHook(lesson);

  const label =
    lesson.openingQuote?.label?.trim() ||
    courseTitle ||
    lesson.title;

  return (
    <View style={s.container}>
      <View style={s.centerCard}>
        <View style={s.topTag}>
          <Icon name="sprout" size={13} color={t.accent} />
          <Text style={s.topTagText}>KHỞI ĐỘNG SUY NGHĨ</Text>
        </View>

        <Text style={s.quoteMark}>“</Text>

        <Text style={s.quoteText}>
          {quoteText.replace(/^["'“]|["'”]$/g, "")}
        </Text>

        <View style={s.metaRow}>
          <View style={s.line} />
          <Text style={s.label}>{label}</Text>
          <View style={s.line} />
        </View>

        <Text style={s.hintBottom}>
          Chạm "Tiếp tục" bên dưới để tìm câu trả lời →
        </Text>
      </View>
    </View>
  );
}

function extractProvocativeHook(lesson: Lesson): string {
  // If there's an objective with a question or punchy thought
  if (lesson.objective && lesson.objective.length > 10) {
    return lesson.objective;
  }
  // Or check first page body for the first sentence
  const firstBody = lesson.pages[0]?.body || "";
  const firstSentence = firstBody.split(/\n|\. |\? |! /)[0]?.trim();
  if (firstSentence && firstSentence.length > 15) {
    return firstSentence + (firstSentence.endsWith("?") ? "" : ".");
  }
  return lesson.title;
}

const s = StyleSheet.create({
  container: {
    minHeight: 460,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  centerCard: {
    width: "100%",
    maxWidth: 420,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 36,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(226, 217, 204, 0.6)",
    shadowColor: t.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 2,
  },
  topTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(39, 132, 61, 0.08)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    gap: 5,
    marginBottom: 16,
  },
  topTagText: {
    fontSize: 10.5,
    fontWeight: "700",
    color: t.accent,
    letterSpacing: 0.8,
  },
  quoteMark: {
    fontSize: 48,
    lineHeight: 48,
    fontFamily: "Georgia",
    color: t.accent,
    opacity: 0.35,
    marginBottom: -16,
  },
  quoteText: {
    fontSize: 23,
    lineHeight: 35,
    fontWeight: "700",
    color: "#231B15",
    textAlign: "center",
    letterSpacing: -0.4,
    marginBottom: 24,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },
  line: {
    width: 24,
    height: 1,
    backgroundColor: "#E2D9CC",
  },
  label: {
    fontSize: 12.5,
    fontWeight: "600",
    color: "#787268",
  },
  hintBottom: {
    fontSize: 12,
    color: t.muted,
    fontStyle: "italic",
    textAlign: "center",
  },
});
