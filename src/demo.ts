// Chỉ dùng để xem trước giao diện trên web khi dev: http://localhost:8081/?demo=l0|l1|l2|yes|loser|rest|new
// Build thật trên điện thoại không bao giờ chạy vào đây.
import { Log, Profile, dateKey } from './logic';

export function demoState(): { profile: Profile; log: Log } | null {
  if (typeof window === 'undefined') return null;
  const mode = new URLSearchParams(window.location.search).get('demo');
  if (!mode || mode === 'new') return null;

  const today = new Date();
  const ago = (n: number) => dateKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - n));
  const everyDay = [0, 1, 2, 3, 4, 5, 6];
  const base: Profile = {
    name: 'Alfred', age: 28, heightCm: 172, weightKg: 78,
    days: mode === 'rest' ? everyDay.filter((d) => d !== today.getDay()) : everyDay,
    startDate: ago(20),
  };
  const log: Log = {};
  const lastYes = { l0: 1, yes: 1, loser: 1, rest: 1, l1: 9, l2: 16 }[mode] ?? 1;
  for (let i = 20; i >= lastYes; i--) log[ago(i)] = 'yes';
  if (mode === 'yes') log[ago(0)] = 'yes';
  if (mode === 'loser') log[ago(0)] = 'loser';
  if (mode === 'l0') log[ago(1)] = 'loser';
  return { profile: base, log };
}
