# KHÔNG TẬP LÀ GÀ

App gym hardcore — React Native (Expo SDK 58), chạy Android + iOS. Không login, không thừa nút.

## Chạy thử

```bash
npm install
npx expo start          # quét QR bằng Expo Go (Android/iOS)
```

Build file cài thật (không cần Xcode/Android Studio):

```bash
npx eas-cli@latest build -p android --profile preview   # ra file .apk
npx eas-cli@latest build -p ios                          # cần tài khoản Apple Developer
```

Xem trước từng cấp độ trên web (chỉ khi dev): `npx expo start --web` rồi mở
`http://localhost:8081/?demo=l0` — thay `l0` bằng `l1`, `l2`, `yes`, `loser`, `rest`, `new`.

## Luật chơi

| Tình huống | Màn hình |
|---|---|
| Lần đầu mở | Giao kèo: tên, tuổi, cao, nặng, chọn ngày tập → **KÝ BẰNG MÁU**. Ký xong không sửa được. |
| Ngày tập, chưa trả lời | **CÓ ĐI TẬP HAY LƯỜI BỎ TẬP NHƯ MẤY CON GÀ LOSER?** · nút **CÓ** / **TÔI LÀ LOSER** |
| Làm gà ≥ 7 ngày | Câu hỏi gọi thẳng tên, tuổi, số kg; nút KO to, đỏ máu, rung: **Ừ, TÔI LÀ CON GÀ LOSER** |
| Làm gà ≥ 14 ngày | Mất câu hỏi và nút CÓ. Chỉ còn **XÓA APP ĐI LOSER!** + **OKE TÔI LÀ LOSER**. Vĩnh viễn. |
| Ngày không có lịch | HÔM NAY NGHỈ + ngày tập tiếp theo |

- Mỗi ngày chỉ trả lời 1 lần, bấm rồi không đổi được.
- Ngày tập mà **không mở app = tính là LOSER**.
- Bấm CÓ là xóa nợ, đếm lại từ đầu.
- Số ngày làm gà = số ngày lịch tính từ buổi bỏ đầu tiên sau lần CÓ gần nhất.
  Ngưỡng nằm ở `LEVEL_1_DAYS` / `LEVEL_2_DAYS` trong `src/logic.ts`.

## Thông báo

Thông báo cục bộ (`expo-notifications`), không cần server. Vào ngày tập:
- **7:00**: réo đi tập. **20:00**: réo tiếp nếu chưa trả lời. Trả lời rồi thì thông báo tối tự bị gỡ.
- Nội dung gắt dần theo cấp độ (cấp 2: "XÓA APP ĐI LOSER!").
- App hẹn sẵn 14 ngày tới, hẹn lại mỗi lần mở app. Giờ nhắc nằm ở `MORNING_HOUR` / `EVENING_HOUR` trong `src/notifications.ts`.
- Giờ báo có thể lệch vài phút (Android gom báo thức để tiết kiệm pin).

## Cấu trúc

```
App.tsx              load font + dữ liệu, chọn màn hình
src/logic.ts         lưu trữ (AsyncStorage) + luật phán xử
src/Onboarding.tsx   màn giao kèo
src/Judgement.tsx    câu hỏi / kết quả / cấp 2
src/notifications.ts hẹn thông báo
src/theme.ts         màu + font (Anton, Be Vietnam Pro)
src/demo.ts          dữ liệu giả để xem trước trên web
```
