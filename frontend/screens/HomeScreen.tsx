import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { Course, Progress } from "../types/course";
import type { UserProfile } from "../services/auth-api";
import { CourseArt } from "../components/course/CourseArt";
import { Icon } from "../components/ui/Icon";
import { MamMascot } from "../components/mascot/MamMascot";
import { theme as t, ui } from "../components/ui/ui";
import { totalLessons } from "../lib/curriculum";
import { currentStreak } from "../lib/learning";
import { ArtChip, Scrim, SectionHeader } from "../components/ui/MamKit";

interface MamHomeDashboardProps {
  user: UserProfile | null;
  courses: Course[];
  activeCourse: Course;
  completed: Progress["completed"];
  streak: number;
  lastStudy: string;
  xp: number;
  onContinueCourse: (course: Course) => void;
  onSelectCourse: (course: Course) => void;
  onExplore: () => void;
  onCreateCourse: () => void;
  onOpenGoals: () => void;
}

export function MamHomeDashboard({
  user,
  courses,
  activeCourse,
  completed,
  streak,
  lastStudy,
  xp,
  onContinueCourse,
  onSelectCourse,
  onExplore,
  onCreateCourse,
  onOpenGoals,
}: MamHomeDashboardProps) {
  // Vietnamese given name
  const userName = user?.name?.trim()
    ? user.name.trim().split(/\s+/).pop()
    : "bạn";

  const completedLessons = activeCourse.lessons.filter(
    (_, i) => completed[`${activeCourse.id}:${i}`],
  ).length;
  const total = totalLessons(activeCourse);
  const percent = total > 0 ? Math.round((completedLessons / total) * 100) : 0;

  // Next lesson
  const nextLessonIndex = activeCourse.lessons.findIndex(
    (_, i) => !completed[`${activeCourse.id}:${i}`],
  );
  const currentLessonIdx = nextLessonIndex >= 0 ? nextLessonIndex : 0;
  const currentLessonTitle =
    activeCourse.lessons[currentLessonIdx]?.title || "Khám phá bài học";
  const isFinished = completedLessons === total && total > 0;

  // Format today's date in natural Vietnamese (e.g. "Thứ bảy, 28 tháng 11")
  const today = new Date();
  const dayName = today.toLocaleDateString("vi-VN", { weekday: "long" });
  const formattedDay = dayName.charAt(0).toUpperCase() + dayName.slice(1);
  const dateFormatted = `${formattedDay}, ${today.getDate()} tháng ${today.getMonth() + 1}`;

  // Other suggested courses
  const otherCourses = courses.filter((c) => c.id !== activeCourse.id);

  return (
    <View style={styles.container}>
      {/* 1. EDITORIAL HEADER: Khoáng đạt, không đóng khung hộp thô cứng */}
      <View style={styles.editorialGreeting}>
        {/* Date line & Quick Stats */}
        <View style={styles.topMetaRow}>
          <Text style={styles.dateLineText}>{dateFormatted}</Text>

          <View style={styles.pillStatsRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mục tiêu chuỗi ngày"
              onPress={onOpenGoals}
              style={styles.pillStatBadge}
            >
              <Icon name="flame" size={13} color="#C05621" />
              <Text style={styles.pillStatText}>
                {currentStreak(streak, lastStudy)} ngày
              </Text>
            </Pressable>

            <View style={styles.pillStatBadge}>
              <Icon name="star" size={13} color="#B7791F" />
              <Text style={styles.pillStatText}>{xp} XP</Text>
            </View>
          </View>
        </View>

        {/* Headline & Mascot companion */}
        <View style={styles.headlineRow}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={styles.greetingTitle}>
              Hôm nay bạn muốn{"\n"}tìm hiểu gì, {userName}?
            </Text>
            <Text style={styles.greetingSubtitle}>
              Mỗi ngày một mầm nhỏ tri thức đâm chồi.
            </Text>
          </View>
          <View style={styles.mascotWrapper}>
            <MamMascot size={66} mood="happy" interactive />
          </View>
        </View>
      </View>

      {/* 2. DAILY FEATURED STORY CARD: Phong cách tạp chí tri thức hiện đại */}
      <View style={styles.heroSectionHeader}>
        <View style={styles.sectionTitleRow}>
          <Icon name="sprout" size={16} color={t.accent} />
          <Text style={styles.sectionLabel}>Bài học dành cho bạn</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => onContinueCourse(activeCourse)}
          hitSlop={8}
        >
          <Text style={styles.sectionActionText}>Lộ trình khóa học ▶</Text>
        </Pressable>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Bắt đầu bài học: ${currentLessonTitle}`}
        onPress={() => onContinueCourse(activeCourse)}
        style={({ pressed }) => [
          styles.heroCard,
          pressed && { opacity: 0.96, transform: [{ scale: 0.995 }] },
        ]}
      >
        {/* Artwork Header */}
        <View style={styles.heroArtwork}>
          <CourseArt
            id={activeCourse.id}
            title={activeCourse.title}
            category={activeCourse.category}
          />
          <View style={styles.heroArtChip}>
            <ArtChip label={activeCourse.category} />
          </View>
        </View>

        {/* Content Body */}
        <View style={styles.heroBody}>
          <View style={styles.lessonMetaRow}>
            <Text style={styles.lessonMetaTag}>
              {isFinished
                ? "Đã hoàn thành"
                : `Bài ${currentLessonIdx + 1}/${total} · 3 phút đọc`}
            </Text>
          </View>

          <Text numberOfLines={2} style={styles.heroTitle}>
            {currentLessonTitle}
          </Text>

          <Text numberOfLines={1} style={styles.heroCourseSub}>
            Thuộc khóa: {activeCourse.title}
          </Text>

          {/* Minimalist Progress Track */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBarTrack}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${isFinished ? 100 : percent}%` },
                ]}
              />
            </View>
            <View style={styles.progressLabelRow}>
              <Text style={styles.progressLabelText}>
                Tiến độ: {completedLessons}/{total} bài học
              </Text>
              <Text style={styles.progressPercentText}>{percent}%</Text>
            </View>
          </View>

          {/* High-End Tactile Action Button */}
          <View style={styles.ctaButton}>
            <Text style={styles.ctaButtonText}>
              {isFinished ? "Xem lại bài học" : "Bắt đầu học ngay"}
            </Text>
            <Text style={styles.ctaButtonArrow}>→</Text>
          </View>
        </View>
      </Pressable>

      {/* 3. SUGGESTIONS SECTION: Khoá học gợi ý */}
      <View style={{ marginTop: 32, marginBottom: 14 }}>
        <SectionHeader
          icon="sparkle"
          title="Chủ đề tuyển chọn"
          chip="Gợi ý"
          action="Xem tất cả"
          onAction={onExplore}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalScroll}
      >
        {otherCourses.slice(0, 6).map((c) => {
          const cCompleted = c.lessons.filter(
            (_, i) => completed[`${c.id}:${i}`],
          ).length;
          const cTotal = totalLessons(c);

          return (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              accessibilityLabel={`Khóa học ${c.title}`}
              onPress={() => onSelectCourse(c)}
              style={styles.suggestionCard}
            >
              <CourseArt id={c.id} title={c.title} category={c.category} />
              <Scrim />
              <View style={styles.suggestionTop}>
                <ArtChip
                  icon={cCompleted > 0 ? "check" : "notes"}
                  label={
                    cCompleted > 0
                      ? `${cCompleted}/${cTotal} bài`
                      : `${cTotal} bài`
                  }
                />
              </View>
              <View style={styles.suggestionBottom}>
                <Text style={styles.suggestionCategory}>{c.category}</Text>
                <Text numberOfLines={2} style={styles.suggestionTitle}>
                  {c.title}
                </Text>
              </View>
            </Pressable>
          );
        })}

        {/* Add Course Card with AI */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tạo khóa học mới với AI"
          onPress={onCreateCourse}
          style={styles.createCourseCard}
        >
          <View style={styles.createIconCircle}>
            <Icon name="sparkle" size={24} color={t.accent} />
          </View>
          <Text style={styles.createCardTitle}>Tạo khóa mới</Text>
          <Text style={styles.createCardSub}>
            Học bất kỳ chủ đề nào bạn tò mò cùng AI
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 32,
  },

  // 1. Editorial Greeting
  editorialGreeting: {
    marginBottom: 24,
    paddingTop: 4,
  },
  topMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  dateLineText: {
    fontSize: 13,
    fontWeight: "500",
    color: t.muted,
  },
  pillStatsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  pillStatBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(226, 217, 204, 0.45)",
    paddingHorizontal: 9,
    paddingVertical: 4.5,
    borderRadius: 12,
    gap: 4,
  },
  pillStatText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: t.ink,
  },
  headlineRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  greetingTitle: {
    fontSize: 25,
    fontWeight: "700",
    color: t.ink,
    lineHeight: 32,
    letterSpacing: -0.6,
  },
  greetingSubtitle: {
    fontSize: 13.5,
    color: t.muted,
    lineHeight: 19,
    marginTop: 4,
  },
  mascotWrapper: {
    width: 68,
    height: 68,
    alignItems: "center",
    justifyContent: "center",
  },

  // 2. Hero Section Header & Card
  heroSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingHorizontal: 2,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sectionLabel: {
    fontSize: 13.5,
    fontWeight: "600",
    color: t.accent,
  },
  sectionActionText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: t.muted,
  },
  heroCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(226, 217, 204, 0.6)",
    shadowColor: t.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 3,
  },
  heroArtwork: {
    height: 180,
    backgroundColor: t.soft,
    position: "relative",
  },
  heroArtChip: {
    position: "absolute",
    top: 14,
    left: 14,
  },
  heroBody: {
    padding: 20,
  },
  lessonMetaRow: {
    marginBottom: 6,
  },
  lessonMetaTag: {
    fontSize: 12,
    fontWeight: "600",
    color: t.accent,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: t.ink,
    lineHeight: 28,
    letterSpacing: -0.4,
  },
  heroCourseSub: {
    fontSize: 13,
    color: t.muted,
    marginTop: 5,
  },
  progressContainer: {
    marginTop: 16,
    marginBottom: 18,
  },
  progressBarTrack: {
    height: 5,
    backgroundColor: "#EFECE6",
    borderRadius: 2.5,
    overflow: "hidden",
    marginBottom: 6,
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: t.accent,
    borderRadius: 2.5,
  },
  progressLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressLabelText: {
    fontSize: 11.5,
    color: t.muted,
  },
  progressPercentText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: t.ink,
  },
  ctaButton: {
    backgroundColor: "#1D472B",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#1D472B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 2,
  },
  ctaButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: -0.2,
  },
  ctaButtonArrow: {
    fontSize: 16,
    fontWeight: "700",
    color: "#86BC64",
  },

  // 3. Suggestions Carousel
  horizontalScroll: {
    gap: 14,
    paddingRight: 18,
    paddingBottom: 6,
  },
  suggestionCard: {
    width: 224,
    height: 160,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(226, 217, 204, 0.7)",
    overflow: "hidden",
    backgroundColor: t.soft,
  },
  suggestionTop: {
    position: "absolute",
    top: 10,
    left: 10,
  },
  suggestionBottom: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 12,
    gap: 2,
  },
  suggestionCategory: {
    fontSize: 11,
    fontWeight: "500",
    color: "rgba(255,255,255,0.9)",
  },
  suggestionTitle: {
    fontSize: 14.5,
    fontWeight: "600",
    color: "#FFFFFF",
    lineHeight: 19,
  },
  createCourseCard: {
    width: 160,
    height: 160,
    backgroundColor: "rgba(255,255,255,0.6)",
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: t.line,
    borderStyle: "dashed",
    padding: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  createIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: t.selected,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  createCardTitle: {
    fontSize: 13.5,
    fontWeight: "700",
    color: t.ink,
    textAlign: "center",
  },
  createCardSub: {
    fontSize: 11,
    color: t.muted,
    textAlign: "center",
    lineHeight: 15,
  },
});
