import { useCallback, useEffect, useState } from 'react';
import { AppState, Platform, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Anton_400Regular } from '@expo-google-fonts/anton';
import {
  BeVietnamPro_500Medium, BeVietnamPro_800ExtraBold, BeVietnamPro_900Black,
} from '@expo-google-fonts/be-vietnam-pro';
import Onboarding from './src/Onboarding';
import Judgement from './src/Judgement';
import { Answer, Log, Profile, dateKey, judge, loadAll, saveLog, saveProfile, withNewDays } from './src/logic';
import { C } from './src/theme';
import { demoState } from './src/demo';
import { rescheduleAll } from './src/notifications';

export default function App() {
  const [fontsLoaded] = useFonts({
    Anton_400Regular, BeVietnamPro_500Medium, BeVietnamPro_800ExtraBold, BeVietnamPro_900Black,
  });
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [log, setLog] = useState<Log>({});
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const demo = __DEV__ && Platform.OS === 'web' ? demoState() : null;
    if (demo) {
      setProfile(demo.profile); setLog(demo.log); setReady(true);
      return;
    }
    loadAll().then(({ profile, log }) => { setProfile(profile); setLog(log); setReady(true); });
  }, []);

  // Qua ngày mới hoặc mở lại app → phán xử lại
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => st === 'active' && setNow(new Date()));
    const t = setInterval(() => {
      const n = new Date();
      if (dateKey(n) !== dateKey(now)) setNow(n);
    }, 30_000);
    return () => { sub.remove(); clearInterval(t); };
  }, [now]);

  // Hẹn lại thông báo mỗi khi hồ sơ, câu trả lời hoặc ngày thay đổi
  useEffect(() => {
    if (!profile || Platform.OS === 'web') return;
    rescheduleAll(profile, log).catch(() => {});
  }, [profile, log, now]);

  const onSign = useCallback((p: Profile) => { setProfile(p); saveProfile(p); }, []);
  const onChangeDays = useCallback((days: number[]) => {
    setProfile((cur) => {
      if (!cur) return cur;
      const next = withNewDays(cur, days);
      saveProfile(next);
      return next;
    });
  }, []);
  const onAnswer = useCallback((a: Answer) => {
    setLog((cur) => {
      const k = dateKey(new Date());
      if (cur[k]) return cur; // một ngày trả lời một lần, không cãi
      const next = { ...cur, [k]: a };
      saveLog(next);
      return next;
    });
  }, []);

  if (!fontsLoaded || !ready) return <View style={{ flex: 1, backgroundColor: C.bg }} />;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        {profile
          ? <Judgement
              profile={profile}
              verdict={judge(profile, log, now)}
              onAnswer={onAnswer}
              onChangeDays={onChangeDays}
              initialSettingsOpen={__DEV__ && Platform.OS === 'web' && typeof window !== 'undefined' && window.location.search.includes('settings')}
            />
          : <Onboarding onDone={onSign} />}
      </View>
    </SafeAreaProvider>
  );
}
