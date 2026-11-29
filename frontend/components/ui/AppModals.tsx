import React from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import type { Course } from "../../types/course";
import { ui, theme as t, Action, IconButton, TactileButton, monoFont } from "./ui";
import { Icon } from "./Icon";
import { triggerHaptic, playSound } from "../../lib/feedback";
import { MamMascot } from "../mascot/MamMascot";

interface LessonActionModalProps {
  visible: boolean;
  course: Course;
  selectedLesson: number | null;
  isCompleted: boolean;
  onClose: () => void;
  onQuiz: () => void;
  onPodcast: () => void;
  onRead: () => void;
  onTutor: () => void;
}

export function LessonActionModal({
  visible,
  course,
  selectedLesson,
  isCompleted,
  onClose,
  onQuiz,
  onPodcast,
  onRead,
  onTutor,
}: LessonActionModalProps) {
  if (!visible) return null;
  const lesson = course.lessons[selectedLesson ?? 0];
  if (!lesson) return null;

  const lessonNumber = (selectedLesson ?? 0) + 1;
  const brief = lesson.oneSentence || lesson.subtitle;

  return (
    <View style={styles.overlay}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.sheet}>
        <View style={styles.dragHandle} />

        <View style={styles.headerRow}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <View style={styles.eyebrowRow}>
              <Text numberOfLines={1} style={styles.eyebrowText}>
                {`BÀI ${lessonNumber}/${course.lessons.length} · ${lesson.section || course.title}`.toLocaleUpperCase("vi")}
              </Text>
              {isCompleted && (
                <View style={styles.doneBadge}>
                  <Icon name="check" size={10} color="#216E33" />
                  <Text style={styles.doneBadgeText}>ĐÃ HỌC</Text>
                </View>
              )}
            </View>
            <Text numberOfLines={2} style={styles.lessonTitle}>
              {lesson.title}
            </Text>
          </View>
          <IconButton
            name="close"
            label="Đóng lựa chọn bài"
            onPress={onClose}
          />
        </View>

        {brief ? (
          <View style={styles.briefCard}>
            <Text numberOfLines={2} style={styles.briefText}>
              “{brief}”
            </Text>
          </View>
        ) : null}

        <View style={styles.metaRow}>
          <View style={styles.metaChip}>
            <Text style={styles.metaChipText}>⏱ {lesson.minutes || 3} phút</Text>
          </View>
          <View style={styles.metaChip}>
            <Text style={styles.metaChipText}>📖 {lesson.pages?.length || 3} thẻ học</Text>
          </View>
          <View style={styles.metaChip}>
            <Text style={styles.metaChipText}>⚡ 1 câu ôn tập</Text>
          </View>
        </View>

        <View style={{ gap: 10, marginTop: 2 }}>
          <TactileButton arrow icon="notes" onPress={onRead}>
            {isCompleted ? "ĐỌC LẠI BÀI HỌC" : "BẮT ĐẦU ĐỌC BÀI"}
          </TactileButton>

          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <TactileButton variant="secondary" icon="headphones" onPress={onPodcast}>
                PODCAST
              </TactileButton>
            </View>
            <View style={{ flex: 1 }}>
              <TactileButton variant="secondary" icon="review" onPress={onQuiz}>
                ÔN TẬP
              </TactileButton>
            </View>
          </View>
        </View>

        <View style={{ position: "relative", height: 56, marginTop: 2 }}>
          <View
            style={[
              styles.tutorRow,
              {
                position: "absolute",
                top: 3.5,
                left: 0,
                right: 0,
                height: 52,
                backgroundColor: "#D0C7B8",
                borderColor: "#C2B8A6",
              },
            ]}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hỏi gia sư Mầm về bài này"
            onPress={() => {
              triggerHaptic("light");
              playSound("tap");
              onTutor();
            }}
            style={({ pressed }) => [
              styles.tutorRow,
              {
                position: "absolute",
                top: pressed ? 3.5 : 0,
                left: 0,
                right: 0,
                height: 52,
              },
            ]}
          >
            <View style={styles.tutorIconCircle}>
              <MamMascot size={26} mood="happy" />
            </View>
            <Text style={[ui.body, { flex: 1, color: t.ink, fontWeight: "600", marginLeft: 10 }]}>
              Hỏi gia sư Mầm về bài này
            </Text>
            <Text style={{ fontFamily: monoFont, color: t.muted, fontSize: 16 }}>↗</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

interface NotesModalProps {
  visible: boolean;
  subtitle: string;
  notesText: string;
  onChangeNotes: (text: string) => void;
  onClose: () => void;
}

export function NotesModal({
  visible,
  subtitle,
  notesText,
  onChangeNotes,
  onClose,
}: NotesModalProps) {
  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.sheetContainer}
      >
        <View style={styles.sheet}>
          <View style={[ui.row, { justifyContent: "space-between" }]}>
            <Text style={ui.title}>Ghi chú của mình</Text>
            <IconButton
              name="close"
              label="Đóng ghi chú"
              onPress={onClose}
            />
          </View>
          <Text style={ui.body}>{subtitle}</Text>
          <TextInput
            selectionColor={t.accent}
            keyboardAppearance="light"
            accessibilityLabel="Nội dung ghi chú"
            placeholder="Điều mình muốn ghi nhớ..."
            placeholderTextColor={t.muted}
            multiline
            value={notesText}
            onChangeText={onChangeNotes}
            maxLength={5000}
            textAlignVertical="top"
            style={[ui.input, { minHeight: 180, lineHeight: 25 }]}
          />
          <Text style={[ui.label, { fontSize: 10.5, letterSpacing: 0.6, fontFamily: undefined }]}>
            TỰ ĐỘNG LƯU TRÊN THIẾT BỊ
          </Text>
          <TactileButton arrow onPress={onClose}>
            XONG
          </TactileButton>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

interface ResetConfirmModalProps {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ResetConfirmModal({
  visible,
  onConfirm,
  onCancel,
}: ResetConfirmModalProps) {
  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <Pressable style={styles.backdrop} onPress={onCancel} />
      <View style={styles.sheet}>
        <Text style={ui.title}>Xóa dữ liệu học?</Text>
        <Text style={ui.body}>
          Tiến độ, XP, khóa AI, thẻ đã lưu và ghi chú trên thiết bị này sẽ bị
          xóa.
        </Text>
        <View style={{ gap: 10, marginTop: 4 }}>
          <TactileButton variant="danger" onPress={onConfirm}>
            XÓA DỮ LIỆU
          </TactileButton>
          <TactileButton variant="secondary" onPress={onCancel}>
            GIỮ LẠI
          </TactileButton>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 998,
    alignItems: "center",
    justifyContent: "flex-end",
    padding: 14,
    paddingBottom: 22,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(35, 27, 21, 0.45)",
  },
  sheetContainer: {
    width: "100%",
    maxWidth: 420,
  },
  sheet: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: t.surface,
    borderRadius: 28,
    padding: 22,
    gap: 12,
    zIndex: 1,
    borderWidth: 1.5,
    borderColor: t.line,
    shadowColor: t.shadow,
    shadowOpacity: 0.14,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  dragHandle: {
    width: 42,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: "#DED8CB",
    alignSelf: "center",
    marginBottom: 2,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  eyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
    flexWrap: "wrap",
  },
  eyebrowText: {
    fontSize: 11,
    fontWeight: "700",
    color: t.accent,
    letterSpacing: 0.6,
  },
  doneBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#E5F0E7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  doneBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#216E33",
    letterSpacing: 0.4,
  },
  lessonTitle: {
    fontSize: 21,
    lineHeight: 27,
    fontWeight: "700",
    color: t.ink,
    letterSpacing: -0.3,
  },
  briefCard: {
    backgroundColor: "#F3EDE2",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E6DFC8",
  },
  briefText: {
    fontSize: 13,
    lineHeight: 19,
    color: t.ink,
    fontStyle: "italic",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metaChip: {
    backgroundColor: t.bg,
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: t.line,
  },
  metaChipText: {
    fontSize: 12,
    color: t.muted,
    fontWeight: "500",
  },
  tutorRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: t.soft,
    borderWidth: 1,
    borderColor: t.line,
  },
  tutorIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: t.surface,
    borderWidth: 1,
    borderColor: t.line,
    alignItems: "center",
    justifyContent: "center",
  },
});
