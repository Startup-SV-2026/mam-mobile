import React from "react";
import { View, Text, StyleSheet } from "react-native";
import type { Course, Lesson, LessonPage } from "../../types/course";
import { ui, theme as t, TactileButton, IconButton, monoFont } from "../ui/ui";
import { MamMascot } from "../mascot/MamMascot";

interface SavedCardsProps {
  courses: Course[];
  savedKeys: string[];
  filterCourseId: string | null;
  onBack: () => void;
  onReadCard: (courseId: string, lessonIndex: number, pageIndex: number) => void;
  onToggleSave: (key: string) => void;
}

export function SavedCards({
  courses,
  savedKeys,
  filterCourseId,
  onBack,
  onReadCard,
  onToggleSave,
}: SavedCardsProps) {
  const savedPages = courses
    .filter((c: Course) => !filterCourseId || c.id === filterCourseId)
    .flatMap((c: Course) =>
      c.lessons.flatMap((l: Lesson, i: number) =>
        l.pages.map((p: LessonPage, j: number) => ({
          course: c,
          lesson: i,
          page: j,
          content: p,
          key: `${c.id}:${i}:${j}`,
        })),
      ),
    )
    .filter((p) => savedKeys.includes(p.key));

  return (
    <View style={styles.container}>
      {/* Top Header Row */}
      <View style={styles.topRow}>
        <TactileButton
          variant="secondary"
          size="sm"
          icon="back"
          onPress={onBack}
          style={{ width: "auto", minWidth: 100 }}
        >
          HỒ SƠ
        </TactileButton>
        <Text style={styles.headerTitle}>Thẻ đã lưu ({savedPages.length})</Text>
      </View>

      {savedPages.length ? (
        savedPages.map((p) => (
          <View key={p.key} style={styles.savedCard}>
            <View style={styles.cardHeader}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text numberOfLines={1} style={styles.courseTag}>
                  {p.course.title.toLocaleUpperCase("vi")}
                </Text>
                <Text style={styles.cardTitle}>
                  {p.content.title}
                </Text>
              </View>
              <IconButton
                name="bookmark"
                label="Bỏ lưu thẻ"
                selected
                onPress={() => onToggleSave(p.key)}
              />
            </View>

            <Text style={styles.takeawayText}>
              {p.content.takeaway}
            </Text>

            <TactileButton
              variant="secondary"
              size="md"
              arrow
              onPress={() => onReadCard(p.course.id, p.lesson, p.page)}
            >
              ĐỌC LẠI THẺ NÀY
            </TactileButton>
          </View>
        ))
      ) : (
        <View style={styles.emptyCard}>
          <MamMascot size={76} mood="idle" interactive />
          <Text style={styles.emptyTitle}>Chưa có thẻ nào được lưu</Text>
          <Text style={styles.emptyDesc}>
            Khi đọc bài, chạm vào biểu tượng đánh dấu để lưu lại những thẻ kiến thức cốt lõi vào bộ sưu tập của bạn.
          </Text>
          <View style={{ marginTop: 8, width: "100%", maxWidth: 220 }}>
            <TactileButton variant="primary" size="md" onPress={onBack}>
              QUAY LẠI HỒ SƠ
            </TactileButton>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    paddingTop: 6,
    paddingBottom: 32,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: t.ink,
    letterSpacing: -0.2,
  },
  savedCard: {
    backgroundColor: t.surface,
    borderWidth: 1.5,
    borderColor: t.line,
    borderRadius: 22,
    padding: 18,
    gap: 12,
    shadowColor: t.shadow,
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  courseTag: {
    fontFamily: monoFont,
    fontSize: 11,
    letterSpacing: 1.2,
    color: t.accent,
    fontWeight: "800",
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 18,
    lineHeight: 25,
    fontWeight: "700",
    color: t.ink,
    letterSpacing: -0.3,
  },
  takeawayText: {
    fontSize: 14.5,
    lineHeight: 22,
    color: "#574F46",
  },
  emptyCard: {
    backgroundColor: t.surface,
    borderWidth: 1.5,
    borderColor: t.line,
    borderRadius: 26,
    padding: 28,
    alignItems: "center",
    gap: 12,
    marginTop: 10,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: t.ink,
    letterSpacing: -0.3,
    textAlign: "center",
  },
  emptyDesc: {
    fontSize: 14.5,
    lineHeight: 22,
    color: t.muted,
    textAlign: "center",
    maxWidth: 290,
  },
});
