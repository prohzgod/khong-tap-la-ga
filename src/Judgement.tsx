import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, Vibration, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from './theme';
import { Answer, DAY_NAMES, Profile, Verdict, bmi, parseKey } from './logic';
import Schedule, { daysShort } from './Schedule';

const ND = Platform.OS !== 'web';

type Props = {
  profile: Profile; verdict: Verdict; onAnswer: (a: Answer) => void;
  onChangeDays: (days: number[]) => void; initialSettingsOpen?: boolean;
};

export default function Judgement({ profile, verdict, onAnswer, onChangeDays, initialSettingsOpen }: Props) {
  const insets = useSafeAreaInsets();
  const [settings, setSettings] = useState(!!initialSettingsOpen);
  const v = verdict;

  let body: React.ReactNode;
  if (v.level === 2) body = <Apocalypse v={v} onAnswer={onAnswer} />;
  else if (v.isTrainingDay && !v.todayAnswer) body = <Question v={v} p={profile} onAnswer={onAnswer} />;
  else if (v.todayAnswer === 'yes') body = <Victory v={v} />;
  else if (v.todayAnswer === 'loser') body = <Shame v={v} p={profile} />;
  else body = <Rest v={v} />;

  const today = parseKey(v.today);
  const hell = v.level === 2;

  return (
    <View style={[s.screen, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 14 }]}>
      {hell && <BloodPulse />}
      <View style={s.header}>
        <Text numberOfLines={1} style={[s.headerText, hell && { color: C.red }]}>
          {DAY_NAMES[today.getDay()]} · {today.getDate()}/{today.getMonth() + 1}
        </Text>
        {hell ? (
          <Text style={[s.headerText, { color: C.red }]}>LOSER</Text>
        ) : (
          // Cấp 2 thì hết đường, không có cài đặt gì nữa
          <Pressable onPress={() => setSettings(true)} hitSlop={12} style={({ pressed }) => [s.chip, pressed && { borderColor: C.red }]}>
            <Text style={s.chipText}>{daysShort(profile.days)}</Text>
            <Text style={s.chipEdit}>SỬA</Text>
          </Pressable>
        )}
      </View>
      <View style={[s.rule, hell && { backgroundColor: C.red }]} />

      <View style={{ flex: 1 }}>{body}</View>

      <Schedule
        visible={settings && !hell}
        profile={profile}
        onClose={() => setSettings(false)}
        onSave={(d) => { onChangeDays(d); setSettings(false); }}
      />

      <View style={[s.rule, hell && { backgroundColor: C.blood }]} />
      <View style={s.stats}>
        <Stat label="CHUỖI TẬP" value={v.yesStreak} tone={v.yesStreak > 0 ? C.gold : C.dim} />
        <Stat label="LẦN LÀM GÀ" value={v.totalLoser} tone={v.totalLoser > 0 ? C.red : C.dim} />
        <Stat label="BMI" value={bmi(profile)} tone={C.bone} />
      </View>
    </View>
  );
}

/* ================= CÂU HỎI (cấp 0 & 1) ================= */

function Question({ v, p, onAnswer }: { v: Verdict; p: Profile; onAnswer: (a: Answer) => void }) {
  const angry = v.level === 1;
  const pulse = useLoop(1, 1.045, 900);
  const shake = useShake(angry ? 2600 : 0);

  const yes = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onAnswer('yes');
  };
  const no = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    Vibration.vibrate(angry ? [0, 120, 60, 260] : 120);
    onAnswer('loser');
  };

  return (
    <View style={s.center}>
      <Text style={[s.kicker, angry && { color: C.red }]}>
        {angry ? `⚠ ĐÃ ${v.loserDays} NGÀY KHÔNG TẬP` : `BUỔI TẬP #${v.sessionNo}`}
      </Text>

      {angry ? (
        <Animated.View style={{ transform: [{ translateX: shake }] }}>
          <Text style={[s.q, { fontSize: 44, lineHeight: 52 }]}>
            {p.name.toUpperCase()}, {p.age} TUỔI,{'\n'}
            <Text style={{ color: C.red }}>{p.weightKg}KG</Text> MỠ ĐANG{'\n'}CƯỜI VÀO MẶT MÀY.
          </Text>
          <Text style={[s.q2, { color: C.bone }]}>
            HÔM NAY ĐI TẬP, HAY TIẾP TỤC LÀM{' '}
            <Text style={{ color: C.red }}>CON GÀ CÔNG NGHIỆP</Text> ĂN XONG NẰM?
          </Text>
        </Animated.View>
      ) : (
        <View>
          <Text style={s.q}>CÓ ĐI TẬP</Text>
          <Text style={s.q2}>
            HAY LƯỜI BỎ TẬP NHƯ{'\n'}MẤY CON <Text style={{ color: C.red }}>GÀ LOSER</Text>?
          </Text>
        </View>
      )}

      <View style={{ flex: 1, minHeight: 24 }} />

      <Animated.View style={{ transform: [{ scale: pulse }] }}>
        <Pressable onPress={yes} style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.95 : 1 }] })}>
          <LinearGradient
            colors={[C.gold, C.ember, C.red]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={[s.yesBtn, angry && { paddingVertical: 20 }]}
          >
            <Text style={[s.yesText, angry && { fontSize: 56 }]}>CÓ</Text>
            <Text style={s.yesSub}>{angry ? 'CHỨNG MINH ĐI' : 'TÔI ĐI TẬP'}</Text>
          </LinearGradient>
        </Pressable>
      </Animated.View>

      {angry ? (
        <Animated.View style={{ transform: [{ translateX: shake }] }}>
          <Pressable onPress={no} style={({ pressed }) => [s.noAngry, pressed && { opacity: 0.8 }]}>
            <LinearGradient colors={['#2A0000', C.blood]} style={s.noAngryInner}>
              <Text style={s.noAngryText}>🐔 Ừ, TÔI LÀ CON GÀ LOSER</Text>
              <Text style={s.noAngrySub}>BẤM ĐI. NHỤC THÊM MỘT NGÀY NỮA.</Text>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      ) : (
        <Pressable onPress={no} style={({ pressed }) => [s.noBtn, pressed && { borderColor: C.red }]}>
          <Text style={s.noText}>🐔 TÔI LÀ LOSER</Text>
        </Pressable>
      )}
    </View>
  );
}

/* ================= CẤP 2: HẾT ĐƯỜNG ================= */

function Apocalypse({ v, onAnswer }: { v: Verdict; onAnswer: (a: Answer) => void }) {
  const shake = useShake(1400, 10);
  const [taps, setTaps] = useState(0);
  const slam = useRef(new Animated.Value(2.2)).current;
  useEffect(() => {
    Vibration.vibrate([0, 300, 100, 300]);
    Animated.spring(slam, { toValue: 1, friction: 4, tension: 60, useNativeDriver: ND }).start();
  }, [slam]);

  const accept = () => {
    Vibration.vibrate(400);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    if (v.isTrainingDay && !v.todayAnswer) onAnswer('loser');
    setTaps((t) => t + 1);
  };

  return (
    <View style={s.center}>
      <Text style={[s.kicker, { color: C.red }]}>{v.loserDays} NGÀY. KHÔNG CÒN GÌ ĐỂ NÓI.</Text>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Animated.View style={{ transform: [{ scale: slam }, { translateX: shake }] }}>
          <Text style={s.doom}>XÓA{'\n'}APP ĐI{'\n'}<Text style={{ color: C.red }}>LOSER!</Text></Text>
        </Animated.View>
        <Text style={s.doomSub}>
          {taps === 0
            ? 'Không còn nút CÓ. Không còn câu hỏi. Mày đã tự chọn.'
            : `ĐÃ NHẬN ${taps} LẦN. GIỜ THÌ GIỮ ICON, BẤM XÓA.`}
        </Text>
      </View>
      <Pressable onPress={accept} style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.96 : 1 }] })}>
        <View style={s.doomBtn}>
          <Text style={s.doomBtnText}>OKE TÔI LÀ LOSER</Text>
        </View>
      </Pressable>
    </View>
  );
}

/* ================= KẾT QUẢ ================= */

const WIN = [
  'NÓI ĐƯỢC THÌ LÀM ĐƯỢC. CÚT RA PHÒNG TẬP.',
  'TỐT. GIỜ ĐI ĐI, ĐỪNG ĐỨNG ĐÓ NGẮM ĐIỆN THOẠI.',
  'MỘT BUỔI KHÔNG LÀM MÀY KHÁC ĐI. MỘT NĂM THÌ CÓ.',
  'TẠ KHÔNG TỰ NÂNG ĐÂU. ĐI.',
];
const LOSE = [
  'ĐÃ GHI SỔ. TÊN MÀY NẰM CẠNH ĐÀN GÀ.',
  'CÁI GHẾ SOFA HÔM NAY THẮNG MÀY.',
  'KHÔNG AI NHỚ NGÀY MÀY NGHỈ. CHỈ CÓ BỤNG MÀY NHỚ.',
  'MAI MÀ CÒN THẾ NỮA THÌ BIẾT TAY.',
];
const REST = [
  'NGHỈ CHO CƠ HỒI. KHÔNG PHẢI NGHỈ CHO LƯỜI.',
  'ĂN ĐỦ ĐẠM. NGỦ ĐỦ GIẤC. MAI CHIẾN.',
  'HÔM NAY ĐƯỢC THA. ĐỪNG QUEN.',
];
const pick = (arr: string[], key: string) =>
  arr[key.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % arr.length];

function Victory({ v }: { v: Verdict }) {
  const slam = useSlam();
  return (
    <View style={s.center}>
      <Text style={[s.kicker, { color: C.gold }]}>ĐÃ XÁC NHẬN · BUỔI #{v.sessionNo}</Text>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Animated.Text style={[s.big, { color: C.gold, transform: [{ scale: slam }] }]}>ĐÚNG LÀ{'\n'}CHIẾN BINH.</Animated.Text>
        <Text style={s.line}>{pick(WIN, v.today)}</Text>
        {v.yesStreak > 1 && <Text style={[s.badge, { color: C.gold, borderColor: C.gold }]}>🔥 {v.yesStreak} BUỔI LIÊN TIẾP</Text>}
      </View>
    </View>
  );
}

function Shame({ v, p }: { v: Verdict; p: Profile }) {
  const slam = useSlam();
  const left = Math.max(0, (v.level === 1 ? 14 : 7) - v.loserDays);
  return (
    <View style={s.center}>
      <Text style={[s.kicker, { color: C.red }]}>ĐÃ GHI NHẬN · GÀ LẦN THỨ {v.totalLoser}</Text>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Animated.Text style={[s.big, { color: C.red, transform: [{ scale: slam }] }]}>🐔{'\n'}LOSER.</Animated.Text>
        <Text style={s.line}>{pick(LOSE, v.today)}</Text>
        <Text style={[s.badge, { color: C.red, borderColor: C.red }]}>
          {v.level === 0
            ? `CÒN ${left} NGÀY NỮA LÀ BỊ CHỬI NẶNG`
            : `CÒN ${left} NGÀY NỮA LÀ HẾT ĐƯỜNG QUAY LẠI`}
        </Text>
        <Text style={[s.line, { color: C.dimmer, marginTop: 18, fontSize: 13 }]}>
          {p.weightKg}KG VẪN Ở ĐÓ. NÓ KHÔNG NGHỈ ĐÂU.
        </Text>
      </View>
    </View>
  );
}

function Rest({ v }: { v: Verdict }) {
  const n = v.nextTrainingDay;
  return (
    <View style={s.center}>
      <Text style={s.kicker}>KHÔNG CÓ LỊCH</Text>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Text style={s.big}>HÔM NAY{'\n'}NGHỈ.</Text>
        <Text style={s.line}>{pick(REST, v.today)}</Text>
        {n && <Text style={[s.badge, { color: C.bone, borderColor: C.line }]}>BUỔI TỚI: {DAY_NAMES[n.getDay()]} {n.getDate()}/{n.getMonth() + 1}</Text>}
        {v.loserDays > 0 && (
          <Text style={[s.badge, { color: C.red, borderColor: C.red, marginTop: 10 }]}>
            ⚠ ĐANG NỢ {v.loserDays} NGÀY LÀM GÀ
          </Text>
        )}
      </View>
    </View>
  );
}

/* ================= linh tinh ================= */

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={[s.statValue, { color: tone }]}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

function BloodPulse() {
  const o = useLoop(0.05, 0.28, 700);
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: o }]}>
      <LinearGradient colors={[C.red, 'transparent', C.red]} style={{ flex: 1 }} />
    </Animated.View>
  );
}

function useLoop(from: number, to: number, ms: number) {
  const a = useRef(new Animated.Value(from)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(a, { toValue: to, duration: ms, easing: Easing.inOut(Easing.quad), useNativeDriver: ND }),
      Animated.timing(a, { toValue: from, duration: ms, easing: Easing.inOut(Easing.quad), useNativeDriver: ND }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [a, from, to, ms]);
  return a;
}

/** Rung ngang định kỳ. every=0 → tắt */
function useShake(every: number, amp = 7) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!every) return;
    const seq = Animated.sequence([
      ...[amp, -amp, amp * 0.7, -amp * 0.7, amp * 0.3, 0].map((x) =>
        Animated.timing(a, { toValue: x, duration: 55, useNativeDriver: ND })),
      Animated.delay(every),
    ]);
    const loop = Animated.loop(seq);
    loop.start();
    return () => loop.stop();
  }, [a, every, amp]);
  return a;
}

function useSlam() {
  const a = useRef(new Animated.Value(1.8)).current;
  useEffect(() => {
    Animated.spring(a, { toValue: 1, friction: 5, tension: 80, useNativeDriver: ND }).start();
  }, [a]);
  return a;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg, paddingHorizontal: 22 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: C.line,
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 3,
  },
  chipText: { fontFamily: F.bold, color: C.bone, fontSize: 11, letterSpacing: 1.5 },
  chipEdit: { fontFamily: F.black, color: C.red, fontSize: 10, letterSpacing: 2 },
  headerText: { fontFamily: F.bold, color: C.dim, fontSize: 11, letterSpacing: 2.5 },
  rule: { height: 1, backgroundColor: C.line },
  center: { flex: 1, paddingVertical: 22 },
  kicker: { fontFamily: F.bold, color: C.dim, fontSize: 12, letterSpacing: 3, marginBottom: 14 },
  q: { fontFamily: F.display, color: C.bone, fontSize: 76, lineHeight: 84 },
  q2: { fontFamily: F.display, color: '#A39C93', fontSize: 30, lineHeight: 38, marginTop: 8 },

  yesBtn: {
    alignItems: 'center', paddingVertical: 26, borderRadius: 6,
    shadowColor: C.ember, shadowOpacity: 0.75, shadowRadius: 30, shadowOffset: { width: 0, height: 0 }, elevation: 16,
  },
  yesText: { fontFamily: F.display, color: '#120000', fontSize: 72, lineHeight: 80, letterSpacing: 6 },
  yesSub: { fontFamily: F.black, color: '#3A0700', fontSize: 11, letterSpacing: 4 },

  noBtn: {
    marginTop: 14, alignItems: 'center', paddingVertical: 15, borderRadius: 6,
    borderWidth: 1, borderColor: C.dimmer, borderStyle: 'dashed',
  },
  noText: { fontFamily: F.bold, color: C.dim, fontSize: 13, letterSpacing: 2.5 },

  noAngry: { marginTop: 14, borderRadius: 6, overflow: 'hidden', borderWidth: 1.5, borderColor: C.red },
  noAngryInner: { alignItems: 'center', paddingVertical: 22 },
  noAngryText: { fontFamily: F.display, color: C.bone, fontSize: 26, letterSpacing: 1.5 },
  noAngrySub: { fontFamily: F.bold, color: '#FF8A8A', fontSize: 10, letterSpacing: 2.5, marginTop: 4 },

  doom: { fontFamily: F.display, color: C.bone, fontSize: 104, lineHeight: 108, letterSpacing: -1 },
  doomSub: { fontFamily: F.bold, color: '#C9A3A3', fontSize: 14, lineHeight: 21, marginTop: 18 },
  doomBtn: {
    backgroundColor: C.red, alignItems: 'center', paddingVertical: 26, borderRadius: 6,
    shadowColor: C.red, shadowOpacity: 0.9, shadowRadius: 34, shadowOffset: { width: 0, height: 0 }, elevation: 20,
  },
  doomBtnText: { fontFamily: F.display, color: '#0A0000', fontSize: 38, letterSpacing: 2 },

  big: { fontFamily: F.display, color: C.bone, fontSize: 80, lineHeight: 86 },
  line: { fontFamily: F.bold, color: '#A39C93', fontSize: 16, lineHeight: 24, marginTop: 16 },
  badge: {
    alignSelf: 'flex-start', marginTop: 22, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8,
    fontFamily: F.black, fontSize: 11, letterSpacing: 2, borderRadius: 3,
  },

  stats: { flexDirection: 'row', paddingTop: 14 },
  statValue: { fontFamily: F.display, fontSize: 30 },
  statLabel: { fontFamily: F.bold, color: C.dimmer, fontSize: 9, letterSpacing: 2 },
});
