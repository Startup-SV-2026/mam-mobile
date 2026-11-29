import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { ui, theme as t, Sprout } from "../components/ui/ui";
import { Icon } from "../components/ui/Icon";
import { TactileButton } from "../components/ui/TactileButton";
import { currentStreak } from "../lib/learning";
import type { UserProfile } from "../services/auth-api";

interface ProfileScreenProps {
  user: UserProfile | null;
  xp: number;
  doneCount: number;
  streak: number;
  lastStudy: string;
  savedCount: number;
  onOpenAuth: () => void;
  onLogout: () => void;
  onOpenSaved: () => void;
  onOpenPodcast: () => void;
  onOpenLibrary: () => void;
  onOpenReview: () => void;
  onRequestReset: () => void;
}

const INK = "#231B15";
const CARD_BG = "#FDFBF5";
const CARD_BORDER = "rgba(35, 27, 21, 0.13)";

export function ProfileScreen({
  user,
  xp,
  doneCount,
  streak,
  lastStudy,
  savedCount,
  onOpenAuth,
  onLogout,
  onOpenSaved,
  onOpenPodcast,
  onOpenLibrary,
  onOpenReview,
  onRequestReset,
}: ProfileScreenProps) {
  const streakDays = currentStreak(streak, lastStudy);

  return (
    <View style={styles.container}>
      {/* 1. Header Profile Avatar & Info */}
      <View style={styles.avatarSection}>
        <Sprout size={76} />
        <View style={{ alignItems: "center", gap: 4 }}>
          <Text style={styles.userName}>
            {user ? user.name : "Khách thăm Mầm"}
          </Text>
          <Text style={styles.userEmail}>
            {user ? user.email : "Tiến độ lưu cục bộ trên thiết bị này"}
          </Text>
        </View>
      </View>

      {/* 2. Thẻ Tóm tắt Thống kê 3 Cột chuẩn Editorial */}
      <View style={styles.statsCard}>
        {/* Cột 1: Điểm XP */}
        <View style={styles.statCol}>
          <Text style={[styles.statNumber, { color: "#B7791F" }]}>
            {xp}
          </Text>
          <View style={styles.statLabelRow}>
            <Icon name="star" size={12} color="#B7791F" />
            <Text style={styles.statLabel}>Điểm XP</Text>
          </View>
        </View>

        <View style={styles.statDivider} />

        {/* Cột 2: Bài đã học */}
        <View style={styles.statCol}>
          <Text style={[styles.statNumber, { color: "#27843D" }]}>
            {doneCount}
          </Text>
          <View style={styles.statLabelRow}>
            <Icon name="sprout" size={12} color="#27843D" />
            <Text style={styles.statLabel}>Bài đã học</Text>
          </View>
        </View>

        <View style={styles.statDivider} />

        {/* Cột 3: Chuỗi ngày */}
        <View style={styles.statCol}>
          <Text style={[styles.statNumber, { color: streakDays > 0 ? "#C05621" : "#8A8175" }]}>
            {streakDays}
          </Text>
          <View style={styles.statLabelRow}>
            <Icon name="flame" size={12} color={streakDays > 0 ? "#C05621" : "#8A8175"} />
            <Text style={styles.statLabel}>Ngày liên tiếp</Text>
          </View>
        </View>
      </View>

      {/* 3. Account Status Card */}
      <View style={styles.accountCard}>
        <View style={styles.accountHeaderRow}>
          <View
            style={[
              styles.accountIconBadge,
              { backgroundColor: user ? "rgba(39, 132, 61, 0.1)" : "rgba(35, 27, 21, 0.06)" },
            ]}
          >
            <Icon
              name={user ? "check" : "profile"}
              color={user ? "#27843D" : "#787065"}
              size={18}
            />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.accountStatusTitle}>
              {user ? "Tài khoản đồng bộ đám mây" : "Chưa đăng nhập tài khoản"}
            </Text>
            <Text style={styles.accountStatusDesc}>
              {user
                ? "Tiến độ học, ghi chú và thẻ lưu được lưu trữ an toàn."
                : "Đăng nhập để đồng bộ tiến độ xuyên suốt giữa các thiết bị."}
            </Text>
          </View>
        </View>

        <TactileButton
          variant={user ? "secondary" : "primary"}
          size="md"
          onPress={user ? onLogout : onOpenAuth}
        >
          {user ? "ĐĂNG XUẤT" : "ĐĂNG NHẬP / TẠO TÀI KHOẢN"}
        </TactileButton>
      </View>

      {/* 4. Danh sách tính năng chính (Nút 3D Tactile đồng bộ nhã nhặn) */}
      <View style={styles.featureList}>
        <TactileButton
          variant="secondary"
          size="md"
          icon="bookmark"
          onPress={onOpenSaved}
        >
          {`THẺ ĐÃ LƯU (${savedCount})`}
        </TactileButton>

        <TactileButton
          variant="secondary"
          size="md"
          icon="headphones"
          onPress={onOpenPodcast}
        >
          PODCAST · NGHE BÀI GIẢNG
        </TactileButton>

        <TactileButton
          variant="secondary"
          size="md"
          icon="library"
          onPress={onOpenLibrary}
        >
          THƯ VIỆN BÀI HỌC
        </TactileButton>

        <TactileButton
          variant="secondary"
          size="md"
          icon="review"
          onPress={onOpenReview}
        >
          ÔN TẬP KIẾN THỨC
        </TactileButton>
      </View>

      {/* 5. Thông tin dữ liệu thiết bị & Nút reset */}
      <View style={styles.dataCard}>
        <Text style={styles.dataTitle}>Dữ liệu học tập</Text>
        <Text style={styles.dataDesc}>
          Tiến độ bài học, ghi chú và thẻ đã lưu đang được bảo toàn trên thiết bị này.
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onRequestReset}
        style={styles.resetBtn}
      >
        <Text style={styles.resetText}>Xóa dữ liệu dùng thử</Text>
      </Pressable>

      <Text style={styles.versionText}>MẦM · 0.3</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 32,
    gap: 18,
  },
  avatarSection: {
    alignItems: "center",
    gap: 12,
    paddingVertical: 18,
  },
  userName: {
    fontSize: 23,
    fontWeight: "700",
    color: INK,
    letterSpacing: -0.3,
  },
  userEmail: {
    fontSize: 13.5,
    color: "#6D6459",
  },
  // Thẻ thống kê 3 cột liền mạch
  statsCard: {
    backgroundColor: CARD_BG,
    borderRadius: 20,
    borderWidth: 1.2,
    borderColor: CARD_BORDER,
    paddingVertical: 16,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  statCol: {
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  statLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6D6459",
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: "rgba(35, 27, 21, 0.1)",
  },
  // Thẻ tài khoản
  accountCard: {
    backgroundColor: CARD_BG,
    borderRadius: 20,
    borderWidth: 1.2,
    borderColor: CARD_BORDER,
    padding: 18,
    gap: 14,
  },
  accountHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  accountIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  accountStatusTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: INK,
  },
  accountStatusDesc: {
    fontSize: 13,
    lineHeight: 18,
    color: "#6D6459",
  },
  // Danh sách tính năng
  featureList: {
    gap: 12,
  },
  dataCard: {
    backgroundColor: CARD_BG,
    borderRadius: 18,
    borderWidth: 1.2,
    borderColor: CARD_BORDER,
    padding: 16,
    gap: 6,
    marginTop: 8,
  },
  dataTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: INK,
  },
  dataDesc: {
    fontSize: 13,
    lineHeight: 19,
    color: "#6D6459",
  },
  resetBtn: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
  },
  resetText: {
    fontSize: 13,
    color: "#C05621",
    fontWeight: "600",
  },
  versionText: {
    textAlign: "center",
    fontSize: 11,
    fontWeight: "700",
    color: "#8A8175",
    letterSpacing: 1.5,
  },
});
