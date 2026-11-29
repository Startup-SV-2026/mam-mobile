import { MascotLoading } from "../components/mascot/MascotLoading";
import { MamMascot } from "../components/mascot/MamMascot";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Svg, { Line, Path, Polyline } from "react-native-svg";
import { Action, theme as t, ui, TactileButton } from "../components/ui/ui";
import { triggerHaptic, playSound } from "../lib/feedback";
import {
  COURSE_LEVELS,
  isCourseBrief,
  type CourseBrief,
} from "../lib/course-chat";
import type { CourseBuilderController } from "../hooks/useCourseBuilder";

const fields: {
  key: Exclude<keyof CourseBrief, "level">;
  label: string;
  max: number;
}[] = [
  { key: "topic", label: "Chủ đề", max: 150 },
  { key: "goal", label: "Mục tiêu", max: 600 },
  { key: "experience", label: "Kiến thức đã có", max: 600 },
  { key: "focus", label: "Nội dung ưu tiên", max: 600 },
  { key: "format", label: "Cách học và bài tập", max: 600 },
  { key: "pace", label: "Nhịp học", max: 600 },
];

const SUGGESTION_SETS = [
  [
    {
      emoji: "💼",
      badgeBg: "#EDF5EE",
      title: "Tiếng Anh giao tiếp công việc",
      desc: "Thuyết trình, đàm phán & email chuyên nghiệp",
    },
    {
      emoji: "🧠",
      badgeBg: "#FDF0EC",
      title: "Tâm lý học hành vi con người",
      desc: "Hiểu sâu về thiên kiến nhận thức & ra quyết định",
    },
    {
      emoji: "🌌",
      badgeBg: "#EEF2FA",
      title: "Khám phá bí ẩn Vũ trụ",
      desc: "Lỗ đen, thuyết tương đối & nguồn gốc không gian",
    },
  ],
  [
    {
      emoji: "⚡",
      badgeBg: "#FEF7E6",
      title: "Tư duy phản biện sắc bén",
      desc: "Phân tích ngụy biện, đánh giá dữ kiện & lập luận",
    },
    {
      emoji: "🌿",
      badgeBg: "#EDF5EE",
      title: "Triết học Stoic trong đời sống",
      desc: "Làm chủ cảm xúc & an yên trước nghịch cảnh",
    },
    {
      emoji: "💰",
      badgeBg: "#FDF5E6",
      title: "Tài chính & Đầu tư căn bản",
      desc: "Xây dựng ngân sách, quản lý dòng tiền & sinh lời",
    },
  ],
  [
    {
      emoji: "🎨",
      badgeBg: "#F5EDF8",
      title: "Tư duy thiết kế cho người mới",
      desc: "Bố cục, thị giác & cách biến ý tưởng thành sản phẩm",
    },
    {
      emoji: "🎙",
      badgeBg: "#FDF0EC",
      title: "Kỹ năng kể chuyện & Thuyết trình",
      desc: "Thu hút người nghe & truyền cảm hứng hành động",
    },
    {
      emoji: "🧬",
      badgeBg: "#EDF7F6",
      title: "Bí mật cơ thể & Não bộ người",
      desc: "Khoa học giấc ngủ, dopamine & tối ưu năng lượng",
    },
  ],
];

export function CourseBuilder({
  builder: b,
  onChange,
}: {
  builder: CourseBuilderController;
  onChange: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [setIndex, setSetIndex] = useState(0);
  const [isFocused, setIsFocused] = useState(false);

  // Multi-choice options state for follow-up questions
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);

  // Source modal state (100% tiếng Việt)
  const [showSourceModal, setShowSourceModal] = useState(false);
  const [sourceText, setSourceText] = useState("");
  const [selectedFileName, setSelectedFileName] = useState("");
  const [attachedSource, setAttachedSource] = useState<{
    urlOrText?: string;
    fileName?: string;
  } | null>(null);

  const mascotScale = useRef(new Animated.Value(1)).current;

  const waiting = b.busy || b.creating;
  const last = b.turns.at(-1);
  const question = last?.reply?.kind === "question" ? last.reply : null;

  // Reset selected options when turns update
  useEffect(() => {
    setSelectedOptions([]);
  }, [b.turns.length]);

  const handleToggleOption = (option: string) => {
    triggerHaptic("selection");
    playSound("tap");
    setSelectedOptions((prev) =>
      prev.includes(option)
        ? prev.filter((o) => o !== option)
        : [...prev, option],
    );
  };

  const handleConfirmSelectedOptions = () => {
    if (selectedOptions.length === 0) return;
    triggerHaptic("medium");
    playSound("tap");
    const answer = selectedOptions.join(" và ");
    void b.submit(answer);
    setSelectedOptions([]);
    onChange();
  };

  const handleMascotTap = () => {
    triggerHaptic("selection");
    playSound("tap");

    // Playful bounce animation
    Animated.sequence([
      Animated.timing(mascotScale, {
        toValue: 1.18,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(mascotScale, {
        toValue: 1,
        friction: 4,
        tension: 140,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleShuffleSuggestions = () => {
    triggerHaptic("selection");
    playSound("tap");
    setSetIndex((prev) => (prev + 1) % SUGGESTION_SETS.length);
  };

  const handlePickFile = (accept: string) => {
    triggerHaptic("selection");
    playSound("tap");
    if (Platform.OS === "web" && typeof document !== "undefined") {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = accept;
      input.onchange = (e: any) => {
        const file = e.target?.files?.[0];
        if (file) {
          setSelectedFileName(file.name);
        }
      };
      input.click();
    } else {
      const mockName = accept.includes("pdf")
        ? "Tai-lieu-tham-khao.pdf"
        : "Hinh-anh-ghi-chu.png";
      setSelectedFileName(mockName);
    }
  };

  const handleSaveSource = () => {
    triggerHaptic("medium");
    playSound("tap");
    setAttachedSource({
      urlOrText: sourceText.trim() || undefined,
      fileName: selectedFileName.trim() || undefined,
    });
    setShowSourceModal(false);
  };

  const handleSubmitWithSource = () => {
    let finalInput = b.input.trim();
    if (attachedSource) {
      const sourceDetail = attachedSource.fileName
        ? `[Tài liệu đính kèm: ${attachedSource.fileName}]${attachedSource.urlOrText ? ` - ${attachedSource.urlOrText}` : ""}`
        : `[Nguồn tham khảo: ${attachedSource.urlOrText}]`;
      finalInput = finalInput
        ? `${finalInput}\n\n${sourceDetail}`
        : `Thiết kế khóa học dựa trên nguồn tài liệu:\n${sourceDetail}`;
    }
    void b.submit(finalInput);
    setAttachedSource(null);
    setSourceText("");
    setSelectedFileName("");
    onChange();
  };

  if (b.creating)
    return (
      <View style={{ gap: 20, paddingTop: 16 }}>
        <View
          style={[
            styles.briefCard,
            {
              minHeight: 360,
              justifyContent: "center",
              backgroundColor: t.selected,
            },
          ]}
        >
          <MascotLoading
            label={
              b.creationStep === "outline"
                ? "Đang tạo đề cương…"
                : "Đang soạn bài 1.1…"
            }
            detail={
              b.creationStep === "outline"
                ? "Sắp xếp các chương theo mục tiêu của bạn."
                : "Chỉ soạn bài đầu tiên. Các bài sau được tạo khi bạn học."
            }
            size={148}
          />
          <View style={[ui.row, { justifyContent: "center", gap: 8 }]}>
            <Text
              style={{
                fontSize: 12.5,
                fontWeight: "600",
                color: b.creationStep === "lesson" ? t.accent : t.ink,
              }}
            >
              {b.creationStep === "lesson" ? "✓ Đề cương" : "Đề cương"}
            </Text>
            <Text style={{ color: t.muted }}>→</Text>
            <Text
              style={{
                fontSize: 12.5,
                fontWeight: "600",
                color: b.creationStep === "lesson" ? t.ink : t.muted,
              }}
            >
              Bài 1.1
            </Text>
          </View>
        </View>
        <TactileButton variant="secondary" size="md" onPress={b.stop}>
          DỪNG TẠO
        </TactileButton>
      </View>
    );

  return (
    <View style={styles.container}>
      {b.turns.length === 0 ? (
        <View style={{ gap: 26, paddingTop: 6 }}>
          {/* Header Row: Editorial greeting + Anchored Mascot Halo */}
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle}>Bạn muốn học gì hôm nay?</Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Chạm vào Mầm"
              onPress={handleMascotTap}
              style={styles.mascotHalo}
            >
              <Animated.View style={{ transform: [{ scale: mascotScale }] }}>
                <MamMascot
                  size={64}
                  mood={b.input.trim() || attachedSource ? "happy" : "idle"}
                  interactive={false}
                />
              </Animated.View>
            </Pressable>
          </View>

          {/* Gợi ý chủ đề dạng Editorial Cards */}
          <View style={{ gap: 12 }}>
            <View style={styles.suggestionsHeader}>
              <View style={styles.suggestionsTitleRow}>
                <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth={2.4}>
                  <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </Svg>
                <Text style={styles.suggestionsLabel}>CHỦ ĐỀ GỢI Ý</Text>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Đổi gợi ý chủ đề khác"
                onPress={handleShuffleSuggestions}
                hitSlop={8}
                style={({ pressed }) => [
                  styles.shuffleButton,
                  pressed && { opacity: 0.65, transform: [{ scale: 0.96 }] },
                ]}
              >
                <Text style={styles.shuffleText}>↻ Đổi chủ đề</Text>
              </Pressable>
            </View>

            <View style={styles.suggestionsContainer}>
              {SUGGESTION_SETS[setIndex].map((item) => {
                const isSelected = b.input === item.title;
                return (
                  <Pressable
                    key={item.title}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => {
                      triggerHaptic("selection");
                      playSound("tap");
                      b.setInput(item.title);
                    }}
                    style={({ pressed }) => [
                      styles.suggestionCard,
                      isSelected && styles.suggestionCardSelected,
                      pressed && { transform: [{ scale: 0.985 }] },
                    ]}
                  >
                    <View style={[styles.cardIconBox, { backgroundColor: item.badgeBg }]}>
                      <Text style={styles.cardEmoji}>{item.emoji}</Text>
                    </View>

                    <View style={styles.cardTextCol}>
                      <Text
                        style={[
                          styles.cardTitle,
                          isSelected && { color: "#164424" },
                        ]}
                      >
                        {item.title}
                      </Text>
                      <Text style={styles.cardDesc} numberOfLines={1}>
                        {item.desc}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.cardActionCircle,
                        isSelected && styles.cardActionCircleSelected,
                      ]}
                    >
                      {isSelected ? (
                        <Text style={styles.checkIcon}>✓</Text>
                      ) : (
                        <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth={2.4}>
                          <Path d="M5 12h14M12 5l7 7-7 7" />
                        </Svg>
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      ) : (
        <View style={{ gap: 18 }}>
          <View style={[ui.row, { justifyContent: "space-between", alignItems: "center" }]}>
            <Text style={styles.sectionHeaderLabel}>THIẾT KẾ KHÓA HỌC</Text>
            <Pressable
              accessibilityRole="button"
              disabled={waiting}
              onPress={() => {
                b.reset();
                setEditing(false);
                setAttachedSource(null);
              }}
              style={{ paddingVertical: 6, paddingHorizontal: 10 }}
            >
              <Text style={{ color: t.accent, fontSize: 13.5, fontWeight: "600" }}>Bắt đầu lại</Text>
            </Pressable>
          </View>

          {/* Chat turns */}
          {b.turns.map((m, i) => (
            <View
              key={i}
              style={{
                gap: 4,
                alignSelf: m.role === "user" ? "flex-end" : "stretch",
                maxWidth: "100%",
              }}
            >
              <View
                style={[
                  styles.chatBubble,
                  m.role === "user" ? styles.userBubble : styles.botBubble,
                ]}
              >
                <Text style={styles.bubbleRole}>
                  {m.role === "user" ? "BẠN" : "MẦM"}
                </Text>
                <Text
                  selectable
                  style={styles.bubbleText}
                >
                  {m.content}
                </Text>
              </View>
              {m.role === "user" && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Sửa câu trả lời ${i + 1}`}
                  disabled={waiting}
                  onPress={() => {
                    b.edit(i);
                    setEditing(false);
                    onChange();
                  }}
                  style={{ padding: 6, alignSelf: "flex-end" }}
                >
                  <Text style={{ fontSize: 12, color: t.muted, fontWeight: "500" }}>Sửa</Text>
                </Pressable>
              )}
            </View>
          ))}

          {b.busy && <MascotLoading compact label="Mầm đang trả lời…" />}

          {/* Multi-choice options from Assistant with multi-select support */}
          {question && !waiting && !b.error && (
            <View style={{ gap: 12 }}>
              <View style={{ gap: 9 }}>
                {question.options.map((option) => {
                  const isSelected = selectedOptions.includes(option);
                  return (
                    <Pressable
                      key={option}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: isSelected }}
                      accessibilityLabel={option}
                      onPress={() => handleToggleOption(option)}
                      style={({ pressed }) => [
                        styles.optionButton,
                        isSelected && styles.optionButtonSelected,
                        pressed && { opacity: 0.88, transform: [{ scale: 0.985 }] },
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          isSelected && styles.optionTextSelected,
                        ]}
                      >
                        {option}
                      </Text>

                      <View
                        style={[
                          styles.optionCheckbox,
                          isSelected && styles.optionCheckboxSelected,
                        ]}
                      >
                        {isSelected && <Text style={styles.optionCheckmark}>✓</Text>}
                      </View>
                    </Pressable>
                  );
                })}
              </View>

              {/* Action button to confirm multiple selections */}
              {selectedOptions.length > 0 && (
                <TactileButton
                  variant="primary"
                  size="md"
                  arrow
                  onPress={handleConfirmSelectedOptions}
                >
                  {selectedOptions.length === 1
                    ? "TIẾP TỤC VỚI LỰA CHỌN NÀY"
                    : `TIẾP TỤC (${selectedOptions.length} LỰA CHỌN)`}
                </TactileButton>
              )}

              {/* Helper text or fallback */}
              <View style={{ gap: 4, alignItems: "center" }}>
                {selectedOptions.length === 0 && (
                  <Text style={styles.multiChoiceHint}>
                    Có thể chọn một hoặc nhiều mục bạn quan tâm
                  </Text>
                )}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    triggerHaptic("selection");
                    void b.submit("Chưa xác định; hãy đề xuất giúp mình.");
                    setSelectedOptions([]);
                    onChange();
                  }}
                  style={{ paddingVertical: 6, paddingHorizontal: 12 }}
                >
                  <Text style={{ color: t.muted, fontSize: 13, fontWeight: "500" }}>
                    Để Mầm đề xuất
                  </Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* Course Brief Confirmation Card */}
          {b.brief && (
            <View style={styles.briefCard}>
              <View style={[ui.row, { justifyContent: "space-between", alignItems: "center" }]}>
                <Text style={{ fontSize: 18, fontWeight: "700", color: t.ink, letterSpacing: -0.3 }}>
                  Khóa học của bạn
                </Text>
                <Pressable
                  accessibilityRole="button"
                  disabled={waiting}
                  onPress={() => setEditing(!editing)}
                  style={{ paddingVertical: 4, paddingHorizontal: 8 }}
                >
                  <Text style={{ color: t.accent, fontSize: 13.5, fontWeight: "600" }}>
                    {editing ? "Xong" : "Chỉnh sửa"}
                  </Text>
                </Pressable>
              </View>
              <Text style={{ fontSize: 13.5, color: t.muted, marginTop: -4 }}>
                Chia theo chương · Soạn từng bài khi học
              </Text>

              {fields.map((f) => (
                <View key={f.key} style={{ gap: 5 }}>
                  <Text style={{ fontSize: 12, color: t.muted, fontWeight: "600" }}>
                    {f.label}
                  </Text>
                  {editing ? (
                    <TextInput
                      accessibilityLabel={f.label}
                      editable={!waiting}
                      multiline
                      maxLength={f.max}
                      value={b.brief![f.key]}
                      onChangeText={(v) =>
                        b.setBrief((old) => (old ? { ...old, [f.key]: v } : old))
                      }
                      style={styles.fieldInput}
                      selectionColor={t.accent}
                    />
                  ) : (
                    <Text style={{ color: t.ink, fontSize: 14.5, lineHeight: 22 }}>
                      {b.brief![f.key]}
                    </Text>
                  )}
                </View>
              ))}

              <View style={{ gap: 8 }}>
                <Text style={{ fontSize: 12, color: t.muted, fontWeight: "600" }}>
                  Trình độ
                </Text>
                {editing ? (
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                    {COURSE_LEVELS.map((level) => (
                      <Pressable
                        key={level}
                        accessibilityRole="button"
                        disabled={waiting}
                        accessibilityState={{ selected: level === b.brief!.level }}
                        onPress={() =>
                          b.setBrief((old) => (old ? { ...old, level } : old))
                        }
                        style={{
                          paddingVertical: 8,
                          paddingHorizontal: 12,
                          borderRadius: 12,
                          backgroundColor:
                            level === b.brief!.level ? t.selected : t.soft,
                        }}
                      >
                        <Text
                          style={{
                            color: t.ink,
                            fontSize: 12.5,
                            fontWeight: level === b.brief!.level ? "700" : "500",
                          }}
                        >
                          {level}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                ) : (
                  <Text style={{ color: t.ink, fontSize: 14.5 }}>
                    {b.brief.level}
                  </Text>
                )}
              </View>

              <TactileButton
                variant="primary"
                size="lg"
                icon="sparkle"
                disabled={waiting || !isCourseBrief(b.brief)}
                onPress={() => {
                  Keyboard.dismiss();
                  void b.create();
                }}
              >
                TẠO KHÓA HỌC
              </TactileButton>
            </View>
          )}

          {/* Error message */}
          {b.error ? (
            <View style={{ gap: 12 }}>
              <Text
                accessibilityRole="alert"
                style={{ color: t.danger, fontSize: 14, lineHeight: 22 }}
              >
                {b.error}
              </Text>
              {b.canRetry && !waiting && (
                <TactileButton
                  variant="secondary"
                  size="md"
                  onPress={() => {
                    void b.retry();
                    onChange();
                  }}
                >
                  THỬ LẠI
                </TactileButton>
              )}
            </View>
          ) : null}
        </View>
      )}

      {/* CHAT BOX (Ô NHẬP LIỆU HERO) CỐ ĐỊNH Ở DƯỚI CÙNG */}
      {!b.brief && (!last || last.role === "assistant") && !waiting && (
        <View
          style={[
            styles.inputCard,
            isFocused && styles.inputCardFocused,
          ]}
        >
          <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
            <TextInput
              accessibilityLabel={b.turns.length ? "Trả lời Mầm" : "Chủ đề muốn học"}
              placeholder={
                b.turns.length
                  ? "Viết câu trả lời của bạn…"
                  : "Mô tả điều bạn muốn học hôm nay…"
              }
              placeholderTextColor="#9A9085"
              selectionColor={t.accent}
              multiline
              maxLength={500}
              value={b.input}
              onChangeText={b.setInput}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              style={styles.textInput}
            />
            {b.input.length > 0 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Xóa nội dung đang nhập"
                onPress={() => {
                  triggerHaptic("selection");
                  b.setInput("");
                }}
                hitSlop={8}
                style={styles.clearBtn}
              >
                <Text style={styles.clearBtnText}>✕</Text>
              </Pressable>
            )}
          </View>

          {/* Huy hiệu nguồn tài liệu đã gắn (nếu có) */}
          {attachedSource && (
            <View style={styles.attachedSourcePill}>
              <View style={styles.attachedSourceIconCircle}>
                <Svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="#27843D" strokeWidth={2.4}>
                  <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <Polyline points="14 2 14 8 20 8" />
                </Svg>
              </View>
              <Text numberOfLines={1} style={styles.attachedSourceLabel}>
                {attachedSource.fileName || attachedSource.urlOrText}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Gỡ nguồn tài liệu"
                onPress={() => {
                  triggerHaptic("selection");
                  setAttachedSource(null);
                }}
                hitSlop={8}
                style={styles.removeSourceBtn}
              >
                <Text style={styles.removeSourceText}>✕</Text>
              </Pressable>
            </View>
          )}

          {/* Hàng nút dưới: Biểu tượng Tải lên bên trái, Nút Bắt đầu bên phải */}
          <View style={styles.inputBottomRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Thêm nguồn tài liệu"
              onPress={() => {
                triggerHaptic("selection");
                playSound("tap");
                setShowSourceModal(true);
              }}
              style={({ pressed }) => [
                styles.uploadIconButton,
                attachedSource && styles.uploadIconButtonActive,
                pressed && { transform: [{ scale: 0.94 }] },
              ]}
            >
              <Svg
                width={18}
                height={18}
                viewBox="0 0 24 24"
                fill="none"
                stroke={attachedSource ? t.accent : "#5E564E"}
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <Polyline points="17 8 12 3 7 8" />
                <Line x1="12" y1="3" x2="12" y2="15" />
              </Svg>
            </Pressable>

            <View style={{ flex: 1 }}>
              <TactileButton
                size="md"
                arrow
                disabled={!b.input.trim() && !attachedSource}
                onPress={handleSubmitWithSource}
              >
                {b.turns.length ? "GỬI TRẢ LỜI" : "BẮT ĐẦU"}
              </TactileButton>
            </View>
          </View>
        </View>
      )}

      {waiting && (
        <Pressable
          accessibilityRole="button"
          onPress={b.stop}
          style={{ padding: 12, alignSelf: "center" }}
        >
          <Text style={{ color: t.muted, fontWeight: "500" }}>Dừng</Text>
        </Pressable>
      )}

      {/* Hộp thoại Thêm nguồn tài liệu (100% tiếng Việt) */}
      <Modal
        visible={showSourceModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSourceModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalOverlay}
        >
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setShowSourceModal(false)}
          />

          <View style={styles.modalContent}>
            {/* Header hộp thoại */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Thêm nguồn tài liệu</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Đóng hộp thoại"
                onPress={() => setShowSourceModal(false)}
                hitSlop={10}
                style={styles.modalCloseBtn}
              >
                <Text style={styles.modalCloseText}>✕</Text>
              </Pressable>
            </View>

            {/* Dòng hướng dẫn */}
            <Text style={styles.modalSub}>
              Dán liên kết (URL) hoặc nội dung văn bản để Mầm dùng làm tài liệu thiết kế khóa học
            </Text>

            {/* Ô nhập liên kết hoặc văn bản */}
            <TextInput
              placeholder="Dán URL (https://...) hoặc nội dung tài liệu..."
              placeholderTextColor="#9A9085"
              selectionColor={t.accent}
              multiline
              value={sourceText}
              onChangeText={setSourceText}
              style={styles.modalTextInput}
            />

            {/* Tệp đã chọn */}
            {selectedFileName ? (
              <View style={styles.fileSelectedRow}>
                <Text numberOfLines={1} style={styles.fileSelectedText}>
                  📄 {selectedFileName}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Gỡ tệp đã chọn"
                  onPress={() => setSelectedFileName("")}
                  hitSlop={6}
                >
                  <Text style={styles.fileRemoveText}>✕</Text>
                </Pressable>
              </View>
            ) : null}

            {/* Dải phân cách HOẶC */}
            <View style={styles.modalDividerRow}>
              <View style={styles.modalDividerLine} />
              <Text style={styles.modalDividerText}>HOẶC</Text>
              <View style={styles.modalDividerLine} />
            </View>

            {/* Hai nút chọn tệp */}
            <View style={styles.modalFileButtonsRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Chọn file PDF"
                onPress={() => handlePickFile("application/pdf, .pdf")}
                style={({ pressed }) => [
                  styles.modalFileBtn,
                  pressed && { transform: [{ scale: 0.97 }] },
                ]}
              >
                <Text style={styles.modalFileBtnIcon}>📄</Text>
                <Text style={styles.modalFileBtnText}>CHỌN TỆP PDF</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Chọn hình ảnh"
                onPress={() => handlePickFile("image/*")}
                style={({ pressed }) => [
                  styles.modalFileBtn,
                  pressed && { transform: [{ scale: 0.97 }] },
                ]}
              >
                <Text style={styles.modalFileBtnIcon}>🖼</Text>
                <Text style={styles.modalFileBtnText}>CHỌN HÌNH ẢNH</Text>
              </Pressable>
            </View>

            {/* Dòng dung lượng tối đa */}
            <Text style={styles.modalHelperText}>
              Tối đa 4 tệp PDF (50 MB) · Tối đa 10 hình ảnh (10 MB)
            </Text>

            {/* Nút lưu tài liệu */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Lưu nguồn tài liệu"
              disabled={!sourceText.trim() && !selectedFileName}
              onPress={handleSaveSource}
              style={({ pressed }) => [
                styles.modalSaveBtn,
                !sourceText.trim() && !selectedFileName && styles.modalSaveBtnDisabled,
                pressed && { transform: [{ scale: 0.98 }] },
              ]}
            >
              <Text
                style={[
                  styles.modalSaveBtnText,
                  !sourceText.trim() && !selectedFileName && styles.modalSaveBtnTextDisabled,
                ]}
              >
                LƯU NGUỒN TÀI LIỆU
              </Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 24,
    paddingTop: 24,
    paddingBottom: 32,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingTop: 6,
  },
  headerTitle: {
    fontSize: 25,
    fontWeight: "800",
    color: "#1E1813",
    letterSpacing: -0.6,
    lineHeight: 32,
  },
  headerSub: {
    fontSize: 14,
    color: "#7E746A",
    lineHeight: 20,
    marginTop: 2,
  },
  mascotHalo: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "rgba(39, 132, 61, 0.08)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.2,
    borderColor: "rgba(39, 132, 61, 0.15)",
  },
  suggestionsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 2,
  },
  suggestionsTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  suggestionsLabel: {
    fontSize: 11.5,
    fontWeight: "800",
    color: "#8A7E73",
    letterSpacing: 0.9,
  },
  shuffleButton: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: "rgba(226, 217, 204, 0.55)",
  },
  shuffleText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#463E36",
  },
  suggestionsContainer: {
    gap: 10,
  },
  suggestionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1.2,
    borderColor: "rgba(226, 217, 204, 0.85)",
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 12,
    shadowColor: "#2A231C",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.035,
    shadowRadius: 8,
    elevation: 1,
  },
  suggestionCardSelected: {
    borderColor: t.accent,
    backgroundColor: "#F2F9F3",
  },
  cardIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cardEmoji: {
    fontSize: 20,
  },
  cardTextCol: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    color: "#231B15",
    fontSize: 14.8,
    fontWeight: "700",
    letterSpacing: -0.2,
    lineHeight: 20,
  },
  cardDesc: {
    color: "#877D72",
    fontSize: 12.5,
    fontWeight: "500",
    lineHeight: 16,
  },
  cardActionCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "rgba(226, 217, 204, 0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  cardActionCircleSelected: {
    backgroundColor: t.accent,
  },
  checkIcon: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  sectionHeaderLabel: {
    fontSize: 11.5,
    fontWeight: "700",
    letterSpacing: 0.8,
    color: t.muted,
  },
  chatBubble: {
    padding: 16,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1.2,
  },
  userBubble: {
    backgroundColor: t.selected,
    borderColor: "rgba(39, 132, 61, 0.2)",
    borderBottomRightRadius: 6,
  },
  botBubble: {
    backgroundColor: t.surface,
    borderColor: t.line,
    borderBottomLeftRadius: 6,
  },
  bubbleRole: {
    fontSize: 10.5,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: t.accent,
  },
  bubbleText: {
    fontSize: 15.5,
    lineHeight: 24,
    color: t.ink,
    letterSpacing: -0.2,
  },
  optionButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1.2,
    borderColor: "rgba(226, 217, 204, 0.9)",
    paddingVertical: 13,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    shadowColor: "#2A231C",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  optionButtonSelected: {
    backgroundColor: "#F2F9F3",
    borderColor: t.accent,
  },
  optionText: {
    color: t.ink,
    fontSize: 14.5,
    fontWeight: "600",
    lineHeight: 21,
    flex: 1,
  },
  optionTextSelected: {
    color: "#164424",
    fontWeight: "700",
  },
  optionCheckbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: "rgba(226, 217, 204, 0.9)",
    backgroundColor: "#FAF8F3",
    alignItems: "center",
    justifyContent: "center",
  },
  optionCheckboxSelected: {
    borderColor: t.accent,
    backgroundColor: t.accent,
  },
  optionCheckmark: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  multiChoiceHint: {
    fontSize: 12,
    color: t.muted,
    textAlign: "center",
    fontWeight: "500",
  },
  inputCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: "rgba(226, 217, 204, 0.9)",
    padding: 16,
    gap: 12,
    shadowColor: "#2A2016",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 2,
    marginTop: 8,
  },
  inputCardFocused: {
    borderColor: t.accent,
    shadowColor: t.accent,
    shadowOpacity: 0.08,
    shadowRadius: 18,
  },
  clearBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(226, 217, 204, 0.6)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  clearBtnText: {
    fontSize: 10.5,
    color: "#6D645A",
    fontWeight: "700",
  },
  textInput: {
    flex: 1,
    minHeight: 64,
    fontSize: 15.5,
    lineHeight: 23,
    color: "#231B15",
    textAlignVertical: "top",
    padding: 0,
  },
  attachedSourcePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F0F7F2",
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: "rgba(39, 132, 61, 0.25)",
    paddingVertical: 7,
    paddingHorizontal: 10,
  },
  attachedSourceIconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#E2F2E5",
    alignItems: "center",
    justifyContent: "center",
  },
  attachedSourceLabel: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: "600",
    color: "#164424",
  },
  removeSourceBtn: {
    padding: 2,
  },
  removeSourceText: {
    fontSize: 12,
    color: "#68846C",
    fontWeight: "700",
  },
  inputBottomRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  uploadIconButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#F7F4EE",
    borderWidth: 1.2,
    borderColor: "rgba(226, 217, 204, 0.9)",
    alignItems: "center",
    justifyContent: "center",
  },
  uploadIconButtonActive: {
    borderColor: t.accent,
    backgroundColor: "#EDF7EE",
  },
  briefCard: {
    backgroundColor: t.surface,
    borderRadius: 22,
    borderWidth: 1.2,
    borderColor: t.line,
    padding: 18,
    gap: 16,
    shadowColor: t.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
  },
  fieldInput: {
    borderWidth: 1.2,
    borderColor: t.line,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    fontSize: 14,
    lineHeight: 22,
    padding: 12,
    color: t.ink,
  },
  /* Hộp thoại Modal Thêm nguồn tài liệu */
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(35, 27, 21, 0.45)",
  },
  modalContent: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 22,
    gap: 12,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 26,
    elevation: 10,
    borderWidth: 1.2,
    borderColor: t.line,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: t.ink,
    letterSpacing: -0.4,
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalCloseText: {
    fontSize: 16,
    color: t.muted,
    fontWeight: "700",
  },
  modalSub: {
    fontSize: 13.5,
    color: t.muted,
    lineHeight: 19,
    marginTop: -2,
  },
  modalTextInput: {
    minHeight: 88,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: t.line,
    backgroundColor: "#FAF8F3",
    padding: 12,
    fontSize: 14.5,
    lineHeight: 21,
    color: t.ink,
    textAlignVertical: "top",
  },
  fileSelectedRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#EDF7EE",
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "rgba(39, 132, 61, 0.3)",
  },
  fileSelectedText: {
    fontSize: 13,
    color: "#164424",
    fontWeight: "600",
    flex: 1,
    marginRight: 8,
  },
  fileRemoveText: {
    fontSize: 12,
    color: t.muted,
    fontWeight: "700",
  },
  modalDividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 4,
  },
  modalDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: t.line,
  },
  modalDividerText: {
    fontSize: 11,
    fontWeight: "700",
    color: t.muted,
    letterSpacing: 1,
  },
  modalFileButtonsRow: {
    flexDirection: "row",
    gap: 10,
  },
  modalFileBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.4,
    borderColor: t.line,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  modalFileBtnIcon: {
    fontSize: 15,
  },
  modalFileBtnText: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: t.ink,
  },
  modalHelperText: {
    fontSize: 11.5,
    color: t.muted,
    textAlign: "center",
    marginTop: -2,
  },
  modalSaveBtn: {
    height: 48,
    borderRadius: 16,
    backgroundColor: t.accent,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
    shadowColor: t.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  modalSaveBtnDisabled: {
    backgroundColor: "#E8E2D8",
    elevation: 0,
    shadowOpacity: 0,
  },
  modalSaveBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  modalSaveBtnTextDisabled: {
    color: "#9F988F",
  },
});
