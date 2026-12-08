import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { Level, Log, Profile, dateKey, daysOn, judge } from './logic';

/**
 * Thông báo cục bộ: máy tự hẹn giờ, không cần server.
 * Mỗi lần mở app / trả lời / qua ngày → hủy hết và hẹn lại 14 ngày tới.
 * Ngày nào đã trả lời thì thông báo của ngày đó bị gỡ → chỉ người chưa trả lời mới bị réo tối.
 * Cấp độ của từng ngày tương lai được tính theo kịch bản xấu nhất (từ giờ tới đó không trả lời gì),
 * nên thông báo tự gắt dần; bấm CÓ là mọi thứ được tính lại.
 */

export const MORNING_HOUR = 7;
export const EVENING_HOUR = 20;
const DAYS_AHEAD = 14; // iOS giữ tối đa 64 thông báo hẹn trước; 14 ngày × 2 = tối đa 28
const CHANNEL = 'phan-xu';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

let setupDone = false;
async function ensureSetup(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  if (!setupDone) {
    if (Platform.OS === 'android') {
      // Phải tạo channel trước khi xin quyền thì Android 13+ mới hiện hộp thoại xin quyền
      await Notifications.setNotificationChannelAsync(CHANNEL, {
        name: 'Phán xử',
        description: 'Réo đi tập vào ngày có lịch',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 400, 150, 400, 150, 800],
        lightColor: '#FF1A1A',
      });
    }
    setupDone = true;
  }
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  if (!cur.canAskAgain) return false;
  const res = await Notifications.requestPermissionsAsync();
  return res.granted;
}

type Msg = { title: string; body: string };

function message(level: Level, slot: 'morning' | 'evening', p: Profile, loserDays: number): Msg {
  const name = p.name.toUpperCase();
  if (level === 2) {
    return slot === 'morning'
      ? { title: 'XÓA APP ĐI LOSER!', body: `${loserDays} ngày không tập. Mày không còn quyền bấm CÓ nữa.` }
      : { title: 'VẪN CHƯA XÓA À?', body: 'Giữ icon. Bấm Gỡ cài đặt. Đơn giản thế thôi, loser.' };
  }
  if (level === 1) {
    return slot === 'morning'
      ? { title: `${name}. ${loserDays} NGÀY RỒI ĐẤY.`, body: `${p.weightKg}kg mỡ đang cười vào mặt mày. Hôm nay đi tập hay tiếp tục làm gà?` }
      : { title: '20 GIỜ. VẪN CHƯA TRẢ LỜI.', body: `Còn ${Math.max(1, 14 - loserDays)} ngày nữa là hết đường quay lại. Mở app ra.` };
  }
  return slot === 'morning'
    ? { title: 'HÔM NAY LÀ NGÀY TẬP.', body: 'Có đi tập hay lười bỏ tập như mấy con gà loser?' }
    : { title: `${name}, CHƯA TRẢ LỜI KÌA.`, body: 'Im lặng cũng là câu trả lời. Và nó là LOSER.' };
}

export async function rescheduleAll(profile: Profile, log: Log): Promise<void> {
  if (!(await ensureSetup())) return;
  await Notifications.cancelAllScheduledNotificationsAsync();

  const now = new Date();
  const todayKey = dateKey(now);
  for (let i = 0; i < DAYS_AHEAD; i++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    if (!daysOn(profile, day).includes(day.getDay())) continue;
    const k = dateKey(day);
    if (k === todayKey && log[k]) continue; // hôm nay trả lời rồi, tha

    const v = judge(profile, log, day); // kịch bản: từ giờ tới hôm đó không trả lời gì
    for (const [slot, hour] of [['morning', MORNING_HOUR], ['evening', EVENING_HOUR]] as const) {
      const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, 0, 0);
      if (at.getTime() <= now.getTime() + 60_000) continue;
      const m = message(v.level, slot, profile, v.loserDays);
      await Notifications.scheduleNotificationAsync({
        content: { title: m.title, body: m.body, sound: true },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL },
      });
    }
  }
}
