import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from './theme';
import { DAY_LABELS, Profile, sameDays } from './logic';

export const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; // T2 → CN

export function daysShort(days: number[]) {
  if (days.length === 7) return 'MỖI NGÀY';
  if (days.length >= 5) return `${days.length} BUỔI / TUẦN`;
  return DAY_ORDER.filter((d) => days.includes(d)).map((d) => DAY_LABELS[d]).join(' · ');
}

type Props = {
  visible: boolean;
  profile: Profile;
  onSave: (days: number[]) => void;
  onClose: () => void;
};

/** Màn sửa lịch tập. Lịch mới áp dụng từ ngày mai. */
export default function Schedule({ visible, profile, onSave, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [days, setDays] = useState<number[]>(profile.days);
  const changed = !sameDays(days, profile.days);
  const fewer = days.length < profile.days.length;

  const toggle = (d: number) => {
    Haptics.selectionAsync().catch(() => {});
    setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]));
  };
  const save = () => {
    if (!changed || days.length === 0) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onSave(days);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} onShow={() => setDays(profile.days)}>
      <View style={[s.wrap, { paddingTop: insets.top + 28, paddingBottom: insets.bottom + 24 }]}>
        <Text style={s.kicker}>CÀI ĐẶT</Text>
        <Text style={s.title}>LỊCH TẬP</Text>
        <Text style={s.sub}>Chọn những ngày mày sẽ bị hỏi.</Text>

        <View style={s.days}>
          {DAY_ORDER.map((d) => {
            const on = days.includes(d);
            return (
              <Pressable key={d} onPress={() => toggle(d)} style={[s.day, on && s.dayOn]}>
                <Text style={[s.dayText, on && { color: C.bg }]}>{DAY_LABELS[d]}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={s.count}>
          {days.length === 0 ? 'PHẢI CHỌN ÍT NHẤT 1 NGÀY.' : `${days.length} BUỔI / TUẦN`}
        </Text>

        {fewer && days.length > 0 && (
          <Text style={s.jab}>GIẢM BUỔI TẬP? LOSER NÀO CŨNG BẮT ĐẦU NHƯ THẾ.</Text>
        )}

        <View style={s.rules}>
          <Text style={s.rule}><Text style={s.ruleHi}>Áp dụng từ ngày mai.</Text> Hôm nay vẫn bị hỏi theo lịch cũ.</Text>
          <Text style={s.rule}><Text style={s.ruleHi}>Không xóa được tội.</Text> Những buổi đã bỏ vẫn bị tính là LOSER.</Text>
        </View>

        <View style={{ flex: 1 }} />

        <Pressable
          onPress={save}
          disabled={!changed || days.length === 0}
          style={({ pressed }) => [{ transform: [{ scale: pressed ? 0.97 : 1 }] }, (!changed || !days.length) && { opacity: 0.35 }]}
        >
          <LinearGradient colors={[C.ember, C.red, C.blood]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.cta}>
            <Text style={s.ctaText}>LƯU LỊCH MỚI</Text>
          </LinearGradient>
        </Pressable>
        <Pressable onPress={onClose} style={s.close} hitSlop={10}>
          <Text style={s.closeText}>THÔI, GIỮ NGUYÊN</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: C.bg, paddingHorizontal: 22 },
  kicker: { fontFamily: F.bold, color: C.red, letterSpacing: 4, fontSize: 12, marginBottom: 10 },
  title: { fontFamily: F.display, color: C.bone, fontSize: 58, lineHeight: 66 },
  sub: { fontFamily: F.body, color: C.dim, fontSize: 14, marginTop: 6, marginBottom: 30 },
  days: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  day: {
    flex: 1, aspectRatio: 0.8, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.panel,
    alignItems: 'center', justifyContent: 'center', borderRadius: 4,
  },
  dayOn: { backgroundColor: C.red, borderColor: C.red },
  dayText: { fontFamily: F.display, color: C.dim, fontSize: 18 },
  count: { fontFamily: F.bold, color: C.dim, fontSize: 11, letterSpacing: 2 },
  jab: { fontFamily: F.black, color: C.red, fontSize: 12, letterSpacing: 1.5, marginTop: 16 },
  rules: { borderLeftWidth: 3, borderLeftColor: C.red, backgroundColor: '#140606', padding: 16, marginTop: 26, gap: 10 },
  rule: { fontFamily: F.body, color: '#B9AFA6', fontSize: 13, lineHeight: 20 },
  ruleHi: { fontFamily: F.black, color: C.bone },
  cta: {
    paddingVertical: 22, alignItems: 'center', borderRadius: 4,
    shadowColor: C.red, shadowOpacity: 0.6, shadowRadius: 24, shadowOffset: { width: 0, height: 0 }, elevation: 12,
  },
  ctaText: { fontFamily: F.display, color: C.bone, fontSize: 28, letterSpacing: 3 },
  close: { alignItems: 'center', paddingVertical: 16 },
  closeText: { fontFamily: F.bold, color: C.dim, fontSize: 12, letterSpacing: 2.5 },
});
