import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Course, Progress } from "../types/course";
import { plannedLessons, totalLessons } from "../lib/curriculum";
import { CourseArt } from "../components/course/CourseArt";
import { Icon } from "../components/ui/Icon";
import { theme as t, ui } from "../components/ui/ui";
import { lessonState } from "../lib/roadmap";
import { MamMascot } from "../components/mascot/MamMascot";

interface MamRoadmapProps {
  course: Course;
  completed: Progress["completed"];
  onSelect: (index: number) => void;
  onNotes: () => void;
  onPodcast: () => void;
  onTutor: () => void;
  onSidebarToggle: () => void;
  onBack?: () => void;
  generation: { busy: boolean; error: string; retry: () => void };
}

// Gentle zigzag path matching Wondering app
const ZIGZAG_OFFSETS = [0, 16, 28, 14, -8, 10, 22, 6, -6, 16];

export function MamRoadmap({
  course,
  completed,
  onSelect,
  onNotes,
  onPodcast,
  onTutor,
  onSidebarToggle,
  onBack,
  generation,
}: MamRoadmapProps) {
  const count = course.lessons.filter(
    (_, i) => completed[`${course.id}:${i}`],
  ).length;
  const total = totalLessons(course);

  // Group lessons by sections/chapters
  const sections: {
    title: string;
    items: {
      entry: ReturnType<typeof plannedLessons>[number];
      lesson: Course["lessons"][number] | undefined;
      index: number;
    }[];
  }[] = [];

  plannedLessons(course).forEach((entry, index) => {
    const lesson = course.lessons[index];
    const title = entry.section || "Chương 1";
    let group = sections[sections.length - 1];
    if (!group || group.title !== title) {
      group = { title, items: [] };
      sections.push(group);
    }
    group.items.push({ entry, lesson, index });
  });

  return (
    <View style={styles.container}>
      {onBack && (
        <Pressable
          accessibilityRole="button"
          onPress={onBack}
          style={[ui.row, { gap: 6, alignItems: "center", marginBottom: 12, paddingVertical: 4 }]}
        >
          <Icon name="back" size={18} color={t.accent} />
          <Text style={{ fontSize: 13.5, fontWeight: "600", color: t.accent }}>Trang chủ</Text>
        </Pressable>
      )}

      {/* 1. Course Hero Card (Bo góc 22px chuẩn Wondering) */}
      <View style={styles.courseHeroCard}>
        <View style={styles.artBox}>
          <CourseArt
            id={course.id}
            title={course.title}
            category={course.category}
            size={68}
          />
        </View>
        <View style={styles.heroInfo}>
          <Pressable
            accessibilityRole="button"
            onPress={onSidebarToggle}
            style={[ui.row, { gap: 6, alignItems: "center" }]}
          >
            <Text numberOfLines={1} style={styles.heroTitle}>
              {course.title}
            </Text>
            <Text style={{ fontSize: 12, color: t.muted, lineHeight: 12 }}>{"⌃\n⌄"}</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={onPodcast}
            style={styles.podcastButton}
          >
            <Icon name="headphones" size={17} color={t.muted} />
            <Text style={styles.podcastLabel}>Podcast</Text>
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={onTutor}
          accessibilityLabel="Tùy chọn khóa học"
          style={styles.moreButton}
        >
          <Icon name="more" size={20} color={t.muted} />
        </Pressable>
      </View>

      {/* 2. Chapter / Section Card (Bo góc 20px, font chuẩn Wondering) */}
      {sections.map((section, sIdx) => {
        const sectionLessonsDone = section.items.filter(
          ({ index }) => completed[`${course.id}:${index}`],
        ).length;

        // Clean up redundant "Chương 1 · Chương 1:" prefix to match Wondering's clean format
        const cleanSectionTitle = section.title
          .replace(/^chương\s+\d+\s*[·:–-]\s*/iu, "")
          .replace(/^chương\s+\d+\s*[·:–-]\s*/iu, "")
          .trim();
        const displayTitle = `${sIdx + 1}. ${cleanSectionTitle || section.title}`;

        return (
          <View key={sIdx} style={styles.sectionContainer}>
            {/* Section Header Card with Notes action icon */}
            <View style={styles.sectionCard}>
              <View style={{ flex: 1, paddingVertical: 14, paddingHorizontal: 18 }}>
                <Text numberOfLines={2} style={styles.sectionNumberTitle}>
                  {displayTitle}
                </Text>
                <Text style={styles.sectionSubtitle}>
                  {sectionLessonsDone}/{section.items.length} bài hoàn thành
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ghi chú chương"
                onPress={onNotes}
                style={styles.notesIconButton}
              >
                <Icon name="notes" size={20} color={t.muted} />
              </Pressable>
            </View>

            {/* 3. Zigzag Vertical Node Path */}
            <View style={styles.pathTree}>
              {section.items.map(({ entry, lesson, index }, itemIdx) => {
                const state = lessonState(course, index, completed);
                const preparing = !lesson && generation.busy && state === "current";
                const offset = ZIGZAG_OFFSETS[itemIdx % ZIGZAG_OFFSETS.length];

                return (
                  <View
                    key={index}
                    style={[
                      styles.nodeRow,
                      { transform: [{ translateX: offset }] },
                    ]}
                  >
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={entry.title}
                      disabled={state === "locked" || preparing}
                      onPress={() => (lesson ? onSelect(index) : generation.retry())}
                      style={({ pressed }) => [
                        styles.nodeWrap,
                        pressed && { transform: [{ translateY: 3 }] },
                      ]}
                    >
                      <View
                        style={[
                          styles.nodeRim,
                          state === "done" && { backgroundColor: t.nodeDoneRim },
                          state === "current" && { backgroundColor: t.nodeCurrentRim },
                          state === "locked" && { backgroundColor: t.nodeLockedRim },
                        ]}
                      />
                      <View
                        style={[
                          styles.nodeFace,
                          state === "done" && { backgroundColor: t.nodeDone },
                          state === "current" && { backgroundColor: t.nodeCurrent },
                          state === "locked" && { backgroundColor: t.nodeLocked },
                        ]}
                      >
                        {preparing ? (
                          <MamMascot size={34} mood="thinking" />
                        ) : state === "done" ? (
                          <Icon name="check" size={22} color={t.nodeDoneCheck} />
                        ) : state === "locked" ? (
                          <Icon name="lock" size={17} color={t.muted} />
                        ) : (
                          <Text style={styles.nodeNumber}>{entry.number}</Text>
                        )}
                      </View>
                    </Pressable>

                    {/* Lesson Label on the right of node */}
                    <Pressable
                      onPress={() => (lesson ? onSelect(index) : generation.retry())}
                      disabled={state === "locked" || preparing}
                      style={styles.nodeLabelBox}
                    >
                      <Text
                        numberOfLines={2}
                        style={[
                          styles.nodeTitle,
                          state === "locked" && { color: t.muted },
                        ]}
                      >
                        {entry.title}
                      </Text>
                      {state === "locked" ? (
                        <Text style={styles.nodeSubTitle}>
                          Hoàn thành bài trước để mở
                        </Text>
                      ) : state === "current" ? (
                        <Text style={[styles.nodeSubTitle, { color: t.accent, fontWeight: "600" }]}>
                          Đang học · Chạm để tiếp tục
                        </Text>
                      ) : (
                        <Text style={styles.nodeSubTitle}>
                          Đã hoàn thành
                        </Text>
                      )}
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </View>
        );
      })}

      <View style={{ height: 110 }} />
    </View>
  );
}

const NODE = 58;
const RIM = 5;

const styles = StyleSheet.create({
  container: {
    gap: 18,
    paddingTop: 8,
  },
  courseHeroCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 22,
    borderWidth: 1.2,
    borderColor: t.line,
    backgroundColor: t.surface,
    gap: 14,
    shadowColor: t.shadow,
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  artBox: {
    width: 68,
    height: 68,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: t.line,
    backgroundColor: t.soft,
  },
  heroInfo: {
    flex: 1,
    gap: 8,
  },
  heroTitle: {
    fontSize: 16.5,
    fontWeight: "700",
    color: t.ink,
    letterSpacing: -0.3,
    flexShrink: 1,
  },
  podcastButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
  },
  podcastLabel: {
    fontSize: 13.5,
    fontWeight: "600",
    color: t.muted,
  },
  moreButton: {
    padding: 8,
    alignSelf: "flex-end",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionContainer: {
    gap: 20,
  },
  sectionCard: {
    flexDirection: "row",
    alignItems: "stretch",
    borderRadius: 20,
    borderWidth: 1.2,
    borderColor: t.line,
    backgroundColor: t.surface,
    overflow: "hidden",
    shadowColor: t.shadow,
    shadowOpacity: 0.03,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  sectionNumberTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: t.ink,
    letterSpacing: -0.3,
    lineHeight: 22,
  },
  sectionSubtitle: {
    fontSize: 13,
    fontWeight: "500",
    color: t.muted,
    marginTop: 3,
  },
  notesIconButton: {
    width: 56,
    alignItems: "center",
    justifyContent: "center",
    borderLeftWidth: 1,
    borderColor: t.line,
  },
  pathTree: {
    gap: 20,
    paddingVertical: 6,
    alignItems: "center",
  },
  nodeRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "86%",
    gap: 16,
  },
  nodeWrap: {
    width: NODE,
    height: NODE + RIM,
  },
  nodeRim: {
    position: "absolute",
    top: RIM,
    left: 0,
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    backgroundColor: t.nodeLockedRim,
  },
  nodeFace: {
    position: "absolute",
    top: 0,
    left: 0,
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    backgroundColor: t.nodeLocked,
    alignItems: "center",
    justifyContent: "center",
  },
  nodeNumber: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  nodeLabelBox: {
    flex: 1,
  },
  nodeTitle: {
    fontSize: 15.5,
    fontWeight: "600",
    color: t.ink,
    lineHeight: 21,
    letterSpacing: -0.2,
  },
  nodeSubTitle: {
    fontSize: 12,
    color: t.muted,
    marginTop: 2,
    lineHeight: 16,
  },
});
