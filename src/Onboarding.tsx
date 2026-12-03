import { useState } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from './theme';
import { DAY_LABELS, Profile, dateKey } from './logic';

const ORDER = [1, 2, 3, 4, 5, 6, 0]; // T2 → CN

export default function Onboarding({ onDone }: { onDone: (p: Profile) => void }) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [days, setDays] = useState<number[]>([1, 3, 5]);
  const [error, setError] = useState('');

  const toggle = (d: number) => {
    Haptics.selectionAsync().catch(() => {});
    setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]));
  };

  const submit = () => {
    const a = parseInt(age, 10), h = parseFloat(height), w = parseFloat(weight);
    if (!name.trim()) return fail('TÊN CŨNG KHÔNG DÁM ĐIỀN?');
    if (!(a >= 10 && a <= 100)) return fail('TUỔI THẬT ĐI.');
    if (!(h >= 100 && h <= 250)) return fail('CHIỀU CAO TÍNH BẰNG CM.');
    if (!(w >= 30 && w <= 300)) return fail('CÂN NẶNG TÍNH BẰNG KG. ĐỪNG ĂN GIAN.');
    if (days.length === 0) return fail('KHÔNG CHỌN NGÀY NÀO = LOSER TỪ VẠCH XUẤT PHÁT.');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onDone({
      name: name.trim(), age: a, heightCm: h, weightKg: w,
      days: [...days].sort(), startDate: dateKey(new Date()),
    });
  };
  const fail = (m: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    setError(m);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[s.wrap, { paddingTop: insets.top + 28, paddingBottom: insets.bottom + 28 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={s.kicker}>GIAO KÈO MÁU</Text>
        <Text style={s.title}>KHÔNG TẬP{'\n'}<Text style={{ color: C.red }}>THÌ LÀ GÀ.</Text></Text>
        <Text style={s.sub}>Điền một lần. Không sửa. Không xóa. Không có nút quay lại.</Text>

        <Field label="TÊN" value={name} onChange={setName} placeholder="Tên thật" />
        <View style={s.row}>
          <Field label="TUỔI" value={age} onChange={setAge} placeholder="25" numeric flex />
          <Field label="CAO (CM)" value={height} onChange={setHeight} placeholder="170" numeric flex />
          <Field label="NẶNG (KG)" value={weight} onChange={setWeight} placeholder="70" numeric flex />
        </View>

        <Text style={s.label}>LỊCH TẬP</Text>
        <View style={s.days}>
          {ORDER.map((d) => {
            const on = days.includes(d);
            return (
              <Pressable key={d} onPress={() => toggle(d)} style={[s.day, on && s.dayOn]}>
                <Text style={[s.dayText, on && { color: C.bg }]}>{DAY_LABELS[d]}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={s.hint}>{days.length} BUỔI / TUẦN · NGÀY NÀO CHỌN, NGÀY ĐÓ BỊ HỎI.</Text>

        <View style={s.contract}>
          <Text style={s.contractText}>
            Tôi, <Text style={s.contractName}>{name.trim() || '________'}</Text>, cam kết đi tập đúng lịch.
            Bỏ tập quá 7 ngày, tôi chấp nhận bị chửi nặng hơn. Quá 14 ngày, tôi chấp nhận mình là LOSER
            và không còn quyền bấm CÓ nữa.
          </Text>
        </View>

        {!!error && <Text style={s.error}>{error}</Text>}

        <Pressable onPress={submit} style={({ pressed }) => [{ transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
          <LinearGradient colors={[C.ember, C.red, C.blood]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.cta}>
            <Text style={s.ctaText}>KÝ BẰNG MÁU</Text>
          </LinearGradient>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field(props: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder: string; numeric?: boolean; flex?: boolean;
}) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={[{ marginBottom: 18 }, props.flex && { flex: 1 }]}>
      <Text style={s.label}>{props.label}</Text>
      <TextInput
        value={props.value}
        onChangeText={props.onChange}
        placeholder={props.placeholder}
        placeholderTextColor={C.dimmer}
        keyboardType={props.numeric ? 'numeric' : 'default'}
        autoCapitalize="words"
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        style={[s.input, focus && { borderColor: C.red }]}
        selectionColor={C.red}
      />
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { paddingHorizontal: 22, backgroundColor: C.bg, flexGrow: 1 },
  kicker: { fontFamily: F.bold, color: C.red, letterSpacing: 4, fontSize: 12, marginBottom: 10 },
  title: { fontFamily: F.display, color: C.bone, fontSize: 58, lineHeight: 66, marginBottom: 10 },
  sub: { fontFamily: F.body, color: C.dim, fontSize: 14, marginBottom: 30, lineHeight: 20 },
  row: { flexDirection: 'row', gap: 10 },
  label: { fontFamily: F.bold, color: C.dim, fontSize: 11, letterSpacing: 2.5, marginBottom: 8 },
  input: {
    borderWidth: 1.5, borderColor: C.line, backgroundColor: C.panel, color: C.bone,
    fontFamily: F.bold, fontSize: 18, paddingHorizontal: 14, paddingVertical: 14, borderRadius: 4,
  },
  days: { flexDirection: 'row', gap: 6, marginBottom: 10 },
  day: {
    flex: 1, aspectRatio: 0.8, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.panel,
    alignItems: 'center', justifyContent: 'center', borderRadius: 4,
  },
  dayOn: { backgroundColor: C.red, borderColor: C.red },
  dayText: { fontFamily: F.display, color: C.dim, fontSize: 18 },
  hint: { fontFamily: F.bold, color: C.dimmer, fontSize: 10, letterSpacing: 1.5, marginBottom: 26 },
  contract: {
    borderLeftWidth: 3, borderLeftColor: C.red, backgroundColor: '#140606',
    padding: 16, marginBottom: 20,
  },
  contractText: { fontFamily: F.body, color: '#B9AFA6', fontSize: 13, lineHeight: 21 },
  contractName: { fontFamily: F.black, color: C.bone },
  error: { fontFamily: F.black, color: C.red, fontSize: 13, letterSpacing: 1, marginBottom: 14, textAlign: 'center' },
  cta: {
    paddingVertical: 22, alignItems: 'center', borderRadius: 4,
    shadowColor: C.red, shadowOpacity: 0.6, shadowRadius: 24, shadowOffset: { width: 0, height: 0 }, elevation: 12,
  },
  ctaText: { fontFamily: F.display, color: C.bone, fontSize: 30, letterSpacing: 3 },
});
