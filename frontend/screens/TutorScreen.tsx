import { MascotLoading } from "../components/mascot/MascotLoading";
import { MamMascot } from "../components/mascot/MamMascot";
import { fetchBackend } from "../services/backend-fetch";
import React, { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { theme as t } from "../styles/theme";
import type { Lesson } from "../types/course";
import { IconButton, TactileCircleButton, monoFont } from "../components/ui/ui";
import { triggerHaptic, playSound } from "../lib/feedback";

type Message = { role: "user" | "assistant"; content: string };

export function Tutor({
  lesson,
  courseTitle,
  onClose,
  initialQuestion,
}: {
  lesson: Lesson;
  courseTitle: string;
  onClose: () => void;
  initialQuestion?: string;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  const scroll = useRef<ScrollView>(null);
  const initialAsked = useRef(false);

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    if (initialQuestion && initialQuestion.trim() && !initialAsked.current) {
      initialAsked.current = true;
      void ask(initialQuestion.trim());
    }
  }, [initialQuestion]);

  async function ask(value = question) {
    const clean = value.trim();
    if (!clean || busy) return;
    const url = (process.env.EXPO_PUBLIC_API_URL || "http://localhost:8787").replace(/\/$/, "");
    if (!url) {
      setError(
        "Gia sư AI cần kết nối máy chủ. Bật máy chủ AI theo hướng dẫn trong README để bắt đầu.",
      );
      return;
    }
    setError("");
    setBusy(true);
    const history: Message[] = [...messages, { role: "user", content: clean }];
    const controller = new AbortController();
    request.current = controller;
    const timeout = setTimeout(() => controller.abort(), 50000);
    try {
      const response = await fetchBackend(`${url}/api/tutor`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          courseTitle,
          lessonTitle: lesson.title,
          context: lesson.pages.map((p) => `${p.title}: ${p.body}`).join("\n"),
          messages: history.slice(-12),
        }),
      });
      const body = await response.json();
      if (!response.ok || typeof body.reply !== "string" || !body.reply.trim())
        throw new Error(body.error || "Gia sư chưa phản hồi. Hãy thử lại.");
      setMessages([...history, { role: "assistant", content: body.reply }]);
      setQuestion("");
    } catch (e) {
      setError(
        e instanceof Error && e.name === "AbortError"
          ? "Hết thời gian chờ. Bạn thử lại nhé."
          : e instanceof Error
            ? e.message
            : "Không thể kết nối gia sư.",
      );
    } finally {
      clearTimeout(timeout);
      setBusy(false);
    }
  }

  return (
    <View style={s.overlay}>
      <KeyboardAvoidingView
        style={s.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={s.header}>
          <View>
            <Text style={s.title}>Hỏi Mầm</Text>
            <Text style={s.caption}>{lesson.title}</Text>
          </View>
          <IconButton name="close" label="Đóng gia sư" onPress={onClose} />
        </View>

        <ScrollView
          ref={scroll}
          onContentSizeChange={() =>
            scroll.current?.scrollToEnd({ animated: true })
          }
          contentContainerStyle={s.conversation}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={s.intro}>
            <MamMascot
              size={90}
              mood={busy ? "thinking" : "idle"}
              interactive
            />
            <Text style={s.title}>Bạn cần giải thích gì?</Text>
            <Text style={s.body}>
              Mầm có thể giải thích lại khái niệm, đưa ra ví dụ thực tế hoặc cùng bạn ôn luyện.
            </Text>
          </View>

          {messages.length === 0 &&
            [
              "Giải thích bài này đơn giản hơn",
              "Cho mình một ví dụ thực tế",
              "Đặt một câu hỏi để mình tự kiểm tra",
            ].map((q) => (
              <View key={q} style={s.suggestionContainer}>
                <View style={s.suggestionRim} />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={q}
                  disabled={busy}
                  onPress={() => {
                    triggerHaptic("light");
                    playSound("tap");
                    ask(q);
                  }}
                  style={({ pressed }) => [
                    s.suggestionFace,
                    { top: pressed ? 3.5 : 0 },
                  ]}
                >
                  <Text style={s.suggestionText}>{q}</Text>
                  <Text style={s.suggestionArrow}>↗</Text>
                </Pressable>
              </View>
            ))}

          {messages.map((m, i) => (
            <View key={i} style={[s.bubble, m.role === "user" && s.user]}>
              <Text style={[s.caption, m.role === "user" && { color: "rgba(255,255,255,0.7)" }]}>
                {m.role === "user" ? "BẠN" : "MẦM"}
              </Text>
              <Text selectable style={[s.message, m.role === "user" && { color: "#FFFFFF" }]}>
                {m.content}
              </Text>
            </View>
          ))}

          {busy && <MascotLoading compact label="Mầm đang trả lời…" />}

          {error ? (
            <Text accessibilityRole="alert" style={s.error}>
              {error}
            </Text>
          ) : null}
        </ScrollView>

        <View style={s.composer}>
          <TextInput
            accessibilityLabel="Câu hỏi cho gia sư"
            value={question}
            onChangeText={setQuestion}
            maxLength={1000}
            multiline
            placeholder="Mình muốn hỏi..."
            placeholderTextColor={t.muted}
            selectionColor={t.accent}
            keyboardAppearance="light"
            style={s.input}
          />
          <TactileCircleButton
            size={46}
            variant="dark"
            disabled={busy || !question.trim()}
            accessibilityLabel="Gửi câu hỏi"
            onPress={() => ask()}
          >
            <Text style={{ color: "#FFFFFF", fontSize: 20, fontWeight: "800" }}>↑</Text>
          </TactileCircleButton>
        </View>

        <Text style={s.note}>
          AI có thể trả lời sai. Hãy kiểm chứng thông tin quan trọng.
        </Text>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    backgroundColor: t.bg,
  },
  container: {
    flex: 1,
    backgroundColor: t.bg,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderColor: t.line,
  },
  title: { fontSize: 20, fontWeight: "700", color: t.ink, letterSpacing: -0.3 },
  caption: { fontSize: 12, color: t.muted, marginTop: 2, fontWeight: "500" },
  conversation: {
    padding: 20,
    gap: 12,
    flexGrow: 1,
  },
  intro: {
    alignItems: "center",
    paddingVertical: 18,
    gap: 8,
  },
  body: { fontSize: 14, lineHeight: 22, color: t.muted, textAlign: "center" },
  suggestionContainer: {
    position: "relative",
    height: 52,
    marginBottom: 4,
  },
  suggestionRim: {
    position: "absolute",
    top: 3.5,
    left: 0,
    right: 0,
    height: 48,
    borderRadius: 18,
    backgroundColor: "#C5BBAE",
  },
  suggestionFace: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 48,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#DDD5C6",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  suggestionText: {
    fontSize: 14,
    color: t.ink,
    fontWeight: "500",
    flex: 1,
  },
  suggestionArrow: {
    fontFamily: monoFont,
    fontSize: 15,
    fontWeight: "700",
    color: t.accent,
    marginLeft: 8,
  },
  bubble: {
    backgroundColor: t.surface,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 22,
    maxWidth: "88%",
    alignSelf: "flex-start",
    gap: 6,
    borderWidth: 1,
    borderColor: t.line,
    shadowColor: t.shadow,
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
  },
  user: {
    backgroundColor: t.deep,
    borderColor: t.deep,
    alignSelf: "flex-end",
  },
  message: { fontSize: 15, lineHeight: 23, color: t.ink },
  error: { color: t.danger, fontSize: 13, lineHeight: 20, padding: 12 },
  composer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: t.surface,
    borderTopWidth: 1,
    borderColor: t.line,
  },
  input: {
    flex: 1,
    backgroundColor: t.bg,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 22,
    maxHeight: 100,
    color: t.ink,
    borderWidth: 1,
    borderColor: t.line,
    fontSize: 15,
  },
  note: {
    fontSize: 12,
    color: "#8A8175",
    textAlign: "center",
    paddingBottom: 10,
    paddingTop: 6,
  },
});
