# ⚗️ Wynn Consumable Storage: Hướng dẫn sử dụng

Wynn Consumable Storage (gọi tắt Wynn Consu) là web lưu công thức craft **consu** (consumable: Food, Potion, Scroll) trong Wynncraft,
chia theo **profile**, và tính sẵn tổng nguyên liệu khi bạn muốn craft nhiều món cùng lúc.
Dữ liệu được lưu ngay trong trình duyệt của bạn, không cần tài khoản.

**Mục lục**
1. [Giao diện chính](#1-giao-diện-chính)
2. [Xem và tìm consu](#2-xem-và-tìm-consu)
3. [Thêm consu bằng ảnh](#3-thêm-consu-bằng-ảnh)
4. [Thêm consu bằng link WynnBuilder](#4-thêm-consu-bằng-link-wynnbuilder)
5. [Thêm, sửa, xoá bằng tay](#5-thêm-sửa-xoá-bằng-tay)
6. [Tính nguyên liệu với 🛠 Craft](#6-tính-nguyên-liệu-với--craft)
7. [Profile, sao lưu và nhập file](#7-profile-sao-lưu-và-nhập-file)
8. [Câu hỏi thường gặp](#8-câu-hỏi-thường-gặp)
9. [Dành cho người sửa code](#9-dành-cho-người-sửa-code)

---

## 1. Giao diện chính

| Vị trí | Nút / ô | Dùng để |
|---|---|---|
| Thanh trên | 🔍 Ô tìm kiếm | Tìm consu theo tên, ingredient hoặc chỉ số (vd `Defense`, `Psych`) |
| Thanh trên | 🛠 **Craft** | Mở hộp thoại tính nguyên liệu. Số nhỏ màu vàng là số loại consu đang chọn |
| Thanh trên | 📋 **Dán ảnh** / 📁 | Thêm consu từ ảnh chụp WynnBuilder |
| Thanh trên | 🔗 **Link** | Thêm một hoặc nhiều consu từ link Crafter của WynnBuilder (xem [mục 4](#4-thêm-consu-bằng-link-wynnbuilder)) |
| Thanh trên | **+ Thêm** | Thêm consu bằng tay |
| Góc phải | **VI / EN** | Đổi ngôn ngữ giữa tiếng Việt và tiếng Anh |
| Góc phải | ☀️ / 🌙 | Đổi nền sáng / tối |
| Thanh profile | 👤 Ô chọn profile · ＋ ✏️ 🗑️ | Chọn, tạo, đổi tên, xoá profile |
| Dưới thanh profile | Nút **💀 Raid / ⛏️ Prof / 🔥 Annihilation Consumables / 📂 Uncategorized** | Lọc theo category (xem [mục 2](#category)) |
| Dưới thanh profile | Tab **Tất cả / Food / Potion / Scroll** | Lọc theo loại |
| Dưới thanh profile | 📦 **Materials theo loại** | Bấm để xem materials cố định của từng loại |
| Cuối trang | ⬇ Xuất · 💾 Sao lưu · ⬆ Nhập | Sao lưu và nhập dữ liệu (xem [mục 7](#7-profile-sao-lưu-và-nhập-file)) |

**Ngôn ngữ và nền sáng/tối:** bấm **VI / EN** để đổi ngôn ngữ, bấm ☀️ / 🌙 để đổi nền
(☀️ = chuyển sang nền sáng, 🌙 = chuyển sang nền tối). Web nhớ lựa chọn cho lần mở sau.
Lần đầu mở, web tự theo ngôn ngữ và chế độ sáng/tối của máy bạn.
Tên profile và tên consu là dữ liệu của bạn nên giữ nguyên khi đổi ngôn ngữ.

---

## 2. Xem và tìm consu

Mỗi consu là một thẻ (card), gồm:

- **Hàng trên:** loại, level, và các nút 🛠 thêm 1 lần craft · ✏️ sửa · 🗑️ xoá.
- **Tên consu**, có icon theo loại.
- **Hiệu ứng:** số bên trái là nhỏ nhất, bên phải là lớn nhất. Xanh là cộng, đỏ là trừ.
  Các chỉ số nguyên tố có màu và icon giống WynnBuilder (✹ Fire, ❉ Water, ❋ Air, ✦ Thunder, ✤ Earth).
- **Materials**, cố định theo loại:

  | Loại | Materials cho 1 lần craft |
  |---|---|
  | 🍖 Food | 14x Mahseer Meat, 7x Heather Grains |
  | 🧪 Potion | 7x Mahseer Oil, 14x Heather Grains |
  | 📜 Scroll | 7x Mahseer Oil, 7x Redwood Paper |

- **Ingredients:** các ingredient cần cho 1 lần craft (tối đa 6 món), món nhiều nhất xếp trước.
  Ingredient có dấu **ⓘ** thì **rê chuột vào** (trên điện thoại: chạm vào) để xem **nơi drop**, toạ độ và link Wiki.
- **Chân thẻ:** 🔋 số charges (số lần dùng), ⏱ thời gian hiệu lực (phút:giây), và **📋 hash**.
  Bấm vào hash để copy, rồi dán vào WynnBuilder để xem lại công thức.

Thẻ luôn hiện số materials đầy đủ cho 1 lần craft. Muốn tính với Speed thì bật trong hộp thoại Craft ([mục 6](#speed)).

<a id="category"></a>
### Category

Consu được chia theo các category có sẵn (tên giữ nguyên tiếng Anh ở cả 2 ngôn ngữ):

| Category | Dùng cho |
|---|---|
| 💀 **Raid Consumables** | Consu dùng khi đi raid |
| ⛏️ **Prof Consumables** | Consu cho nghề (profession): tăng Gathering Speed hoặc Gathering XP |
| 🔥 **Annihilation Consumables** | Consu dùng cho sự kiện Annihilation |
| 📂 **Uncategorized** | Consu chưa được xếp vào category nào |

- **Gán category:** mở form ✏️ sửa (hoặc + Thêm) và chọn ở ô **Category**. Consu mới thêm mà không chọn sẽ nằm ở **Uncategorized**.
- **Lọc:** bấm nút category ở dưới thanh profile. **🗂️ Tất cả category** hiện mọi consu, xếp thành từng nhóm có tiêu đề.
  Có thể lọc cùng lúc theo category và theo loại (Food / Potion / Scroll).
- **Mẹo:** đang lọc một category mà bấm **+ Thêm**, **📋 Dán ảnh** hoặc **🔗 Link**, consu mới sẽ tự được chọn sẵn category đó.
- Ô tìm kiếm cũng tìm theo tên category, vd gõ `raid`.

**Chi tiết của Prof Consumables:** consu trong Prof được xếp theo loại (🍖 Food, 📜 Scroll, 🧪 Potion),
mỗi loại chia thành 2 mục đặt cạnh nhau:

| Mục | Dùng cho |
|---|---|
| ⏩ **Gathering Speed** | Consu tăng tốc độ thu thập |
| 📈 **Gathering XP** | Consu tăng kinh nghiệm thu thập |

Khi chọn category **Prof Consumables** trong form, ô **Mục Prof** hiện ra với 3 lựa chọn:
⏩ Gathering Speed, 📈 Gathering XP, hoặc ⏩📈 **Gathering Speed + XP** (consu nằm ở **cả 2 mục**, vẫn chỉ là 1 consu).
Nếu hiệu ứng có chữ `Gathering Speed` hoặc `Gathering XP`, web tự chọn sẵn mục tương ứng.

**Tự xếp vào Prof:** khi thêm bằng ảnh hoặc 🔗 Link, web chỉ tự chọn **Prof Consumables** khi hiệu ứng đạt ngưỡng,
tính theo **số nhỏ nhất (min)** của hiệu ứng:

| Điều kiện (min) | Web tự chọn |
|---|---|
| Gathering XP **≥ 12%** | ⛏️ Prof → 📈 Gathering XP |
| Gathering Speed **≥ 14%** | ⛏️ Prof → ⏩ Gathering Speed |
| Đạt cả 2 | ⛏️ Prof → ⏩📈 cả 2 mục |
| Không đạt ngưỡng nào | Category đang lọc, hoặc 📂 Uncategorized |

Ví dụ Gathering XP `9…12` có min là 9 nên **không** tự vào Prof. Bạn vẫn tự chọn Prof trong form được.

---

## 3. Thêm consu bằng ảnh

Đây là cách nhanh nhất: web tự đọc thông tin từ ảnh chụp trang **Crafter** của WynnBuilder.

### Các bước

1. Mở công thức trên WynnBuilder Crafter.
2. **Chụp màn hình cả trang Crafter**, gồm 4 khung: Type/Ing, Attack Speed, Recipe Stats và khung kết quả bên phải.
   - Windows: **Win + Shift + S**, ảnh tự vào clipboard.
   - macOS: **Cmd + Ctrl + Shift + 4**.
3. Quay lại Wynn Consu, chọn đúng profile muốn lưu, rồi làm một trong các cách sau:
   - Bấm **📋 Dán ảnh**. Lần đầu trình duyệt sẽ hỏi quyền đọc clipboard, hãy chọn **Cho phép**.
   - Hoặc bấm **Ctrl + V** trên trang, khi không đang gõ trong ô nhập.
   - Hoặc bấm **📁** để chọn file ảnh, hay kéo thả file ảnh vào trang.
4. Chờ **thanh tiến trình** ở đáy màn hình chạy hết. Thanh có ảnh nhỏ của bạn, phần trăm chung và bước đang làm
   (tải bộ đọc chữ → đọc chữ từng phần → đọc tên ingredient → phân tích).
   **Lần đầu** web phải tải bộ đọc chữ (vài MB) nên sẽ lâu hơn.
5. Form **Kiểm tra dữ liệu từ ảnh** mở ra, có ảnh của bạn ở trên cùng. Hãy:
   - Đọc các dòng cảnh báo (nếu có).
   - So lại **tên ingredient** và **hash** với ảnh.
   - **Đặt tên** cho consu, ví dụ `Def/Agi`.
   - Bấm **Lưu**.

### Web đọc được những gì

| Thông tin | Đọc từ |
|---|---|
| Loại (Food/Potion/Scroll) | Ô Type, hoặc dòng "Crafted …", hoặc suy ra từ materials |
| Ingredients | Các khung trong **Recipe Stats**. Tên giống nhau được gộp lại (vd 5x Psych Starfruit) |
| Hiệu ứng | Khung kết quả bên phải, kể cả dòng có icon nguyên tố |
| Charges, Duration, Level, Hash | Khung kết quả bên phải |

### Web kiểm tra ảnh

- ❌ **Ảnh không phải trang Crafter**: web từ chối và không mở form.
- ❌ **Trang Crafter chưa có ingredient hay hiệu ứng** (công thức trống): web cũng từ chối.
- ⚠️ **Thiếu thông tin**: form vẫn mở, kèm cảnh báo vàng:

  | Cảnh báo | Nên làm |
  |---|---|
  | Không đọc được loại consu | Chọn loại ở ô **Loại** |
  | Materials trong ảnh không khớp loại | Kiểm tra lại ô **Loại** |
  | Không đọc được ingredient / hiệu ứng | Nhập tay, hoặc chụp lại cả trang |
  | Đọc được hơn 6 ingredient | Xoá dòng thừa |
  | Tên lấy từ ô Ing 1-6, có thể bị cắt chữ | Sửa lại tên cho đủ |
  | Không đọc được charges / duration / hash | Nhập tay theo ảnh |

- ✅ **Ảnh hợp lệ, đã đọc đủ thông tin**: chỉ cần đặt tên rồi lưu.

> 💡 Hash có thể sai 1-2 ký tự giống nhau (`g` và `9`, `l` và `1`, `O` và `0`). Cách chắc nhất là
> bấm **Copy Hash** trên WynnBuilder rồi dán đè vào ô Hash.

---

## 4. Thêm consu bằng link WynnBuilder

Cách này **chính xác nhất** và đọc được **nhiều consu một lần**: web giải mã thẳng link Crafter,
không cần chụp ảnh, nên không có lỗi đọc chữ.

1. Trên WynnBuilder Crafter, bấm **Copy Link** (hoặc copy thanh địa chỉ), ví dụ
   `https://wynnbuilder.github.io/crafter/#4aKaKaKawaKaKig00`.
2. Bấm **🔗 Link** trên thanh trên và dán vào ô. Muốn thêm nhiều consu thì dán nhiều link,
   **cách nhau bằng dấu `;`** (hoặc mỗi link một dòng):
   ```
   https://wynnbuilder.github.io/crafter/#4aKaKaKawaKaKig00; https://wynnbuilder.github.io/crafter/#4aMaMaMaMaMaM4h00
   ```
   Dán được cả link đầy đủ, mã `CR-…` (nút Copy Hash) hoặc chỉ phần sau dấu `#`.
   Cũng có thể bấm **Ctrl + V** ngay trên trang (khi không đang gõ trong ô nhập), web tự mở hộp thoại này.
3. Bấm **Đọc link**.
   - **1 link:** form chi tiết mở ra như khi thêm bằng ảnh, kiểm tra rồi bấm **Lưu**.
   - **Nhiều link:** web hiện danh sách. Mỗi consu có loại, level, ingredients, hiệu ứng, 🔋 charges, ⏱ duration.
     Sửa **tên** (web đặt sẵn theo hiệu ứng, vd `Def/Agi`) và chọn **category** cho từng consu, rồi bấm **Lưu N consu**.

Web tự xử lý:

| Trường hợp | Web làm gì |
|---|---|
| Gathering XP ≥ 12% hoặc Gathering Speed ≥ 14% (theo min) | Chọn sẵn ⛏️ **Prof Consumables** và đúng mục ([xem ngưỡng](#category)) |
| Consu trùng hiệu ứng với consu đã có **trong cùng category**, hoặc với link phía trên cùng category | Hiện ⚠️ đã có ở category nào và **khoá**, không thêm. Đổi category của dòng đó là mở khoá ngay ([xem kiểm tra trùng](#kiem-tra-trung)) |
| Giống hiệu ứng nhưng ở category khác | Vẫn thêm, kèm dòng ℹ️ “Consu giống vậy đã có ở …” |
| Link sai, không phải Food / Potion / Scroll | Hiện ❌ và bỏ qua dòng đó |
| Ingredient quá mới, chưa có trong dữ liệu | Hiện ❌ “cần cập nhật dữ liệu” (xem [mục 9](#9-dành-cho-người-sửa-code)) |

Hiệu ứng được tính giống trang Crafter: có tính **hiệu lực theo vị trí** của ingredient (above, under, touching…)
và **tier của material** (ảnh hưởng duration).

---

## 5. Thêm, sửa, xoá bằng tay

- **Thêm:** bấm **+ Thêm**, chọn loại (materials tự đổi theo loại) và [category](#category), rồi điền:
  - **Ingredients:** số lượng và tên. Bấm **+ Ingredient** để thêm dòng, **✕** để xoá dòng.
  - **Hiệu ứng:** tên chỉ số, min, max. Chỉ số dạng phần trăm thì ghi thêm `%` ở cuối tên,
    ví dụ `Fire Damage %` với min `20` và max `25`. Thẻ sẽ hiện **20% … 25%**.
  - **Duration** ghi bằng **giây**, dạng `nhỏ-lớn`, ví dụ `810-816`. Thẻ sẽ hiện **13:30–13:36**.
- **Sửa:** bấm ✏️ trên thẻ.
- **Xoá:** bấm 🗑️ trên thẻ, rồi xác nhận.

Mọi thay đổi được **tự lưu** vào trình duyệt ngay lập tức.

<a id="kiem-tra-trung"></a>
**Kiểm tra trùng:** khi thêm consu mới (bằng tay, bằng ảnh hay bằng link), nếu trong profile đã có consu
**cùng loại**, **cùng category** và **trùng toàn bộ hiệu ứng** (tên stat, min, max; không xét thứ tự, không phân biệt hoa thường),
web báo **Consu bị trùng**, ghi rõ đã có ở category nào, và **không thêm**. Form vẫn mở để bạn đổi category hoặc sửa lại.

| Ví dụ: Def/Agi đã có ở 💀 Raid Consumables | Kết quả |
|---|---|
| Thêm Def/Agi y hệt vào 💀 Raid Consumables | ❌ Báo trùng, đã có ở “Raid Consumables”, không thêm |
| Thêm Def/Agi y hệt vào ⛏️ Prof Consumables | ✅ Thêm, kèm thông báo “consu giống vậy đã có ở Raid Consumables” |

- 📂 Uncategorized cũng tính là 1 category.
- Food, Potion, Scroll có hiệu ứng giống nhau **không** tính là trùng (trong game dùng cùng lúc được).
- Chỉ khác 1 hiệu ứng, hoặc khác min / max, là không trùng.
- **Sửa** consu: chỉ kiểm tra khi bạn **đổi category** (chuyển vào category đã có consu giống hệt thì bị chặn).
  Sửa mà giữ nguyên category thì lưu bình thường. Consu chưa có hiệu ứng nào không bị kiểm tra.

---

## 6. Tính nguyên liệu với 🛠 Craft

Bấm **🛠 Craft** trên thanh trên để mở hộp thoại. Mỗi profile có danh sách Craft riêng.

### Chọn consu (cột trái)

- Mỗi dòng tóm tắt: tên · 🧩 ingredients · 📦 materials · ⏱ thời gian · 🔋 charges.
- **Bấm vào một dòng** để thêm 1 lần craft. Bấm tiếp thì cộng thêm. Ô bên phải dòng hiện số đã chọn (vd `×7`).
- Gõ vào ô **🔍 Tìm consu** để lọc, rồi **Enter** để thêm món đầu tiên.
- Ở trang chính, nút 🛠 trên mỗi thẻ cũng thêm nhanh 1 lần craft.

### Đã chọn (cột phải)

- **− / số / +**: chỉnh số lần craft. Bạn cũng có thể gõ số trực tiếp.
- **Số charges nhận được**, ví dụ:

  > **21** charges
  > 7 potion × 3

  nghĩa là craft 7 potion, mỗi potion có 3 charges, tổng cộng 21 lần dùng.
- **✕**: bỏ consu khỏi danh sách.

### Tổng nguyên liệu

- Gồm **Materials** và **Ingredients** của mọi consu đã chọn, cộng dồn lại.
- Từ 64 trở lên được tính theo **stack** (1stx = 64), số gốc ghi nhỏ bên dưới:

  | Tổng | Hiển thị |
  |---|---|
  | 49 | **49** |
  | 84 | <kbd>1stx</kbd> + **20** |
  | 128 | <kbd>2stx</kbd> |
  | 133 | <kbd>2stx</kbd> + **5** |

- Dòng cuối là **tổng charges** nhận được, ví dụ **27** charges.

<a id="speed"></a>
### ⚡ Speed

Nút **⚡ Speed** nằm ở góc trên hộp thoại Craft. Khi bật, materials giảm còn một nửa,
**làm tròn xuống** (14 thành 7, 7 thành 3). Ingredients **không** giảm.

### Nút dưới cùng

- **📋 Copy danh sách**: chép danh sách ra chữ để dán vào Discord hay ghi chú, ví dụ:
  ```
  🛠 Craft
  - Def/Agi ×7 → 21 charges

  Materials:
  - 49 Mahseer Oil [1★]
  - 1stx34 Heather Grains [1★] (98)

  Ingredients:
  - 35 Rock-Hard Beak
  - 7 Oddly Untouched Marshmallow

  Tổng: 21 charges
  ```
- **🗑 Xoá hết**: làm trống danh sách.

---

## 7. Profile, sao lưu và nhập file

### Profile

Mỗi **profile** là một bộ consu có tên riêng, ví dụ `Mặc định`, `Build Warrior`, `Build Mage`.

- **Chọn profile:** dùng ô 👤 ở thanh profile.
- **＋ Profile mới:** nhập tên, profile mới bắt đầu trống.
- **✏️ Đổi tên** / **🗑️ Xoá:** áp dụng cho profile đang mở.
  ⚠️ Xoá profile là xoá luôn mọi consu trong đó, nên hãy **⬇ Xuất profile** trước nếu cần giữ.

### Dữ liệu nằm ở đâu?

Toàn bộ profile và consu được lưu **trong trình duyệt** bạn đang dùng (localStorage):
- Không cần tài khoản, không gửi lên máy chủ nào.
- **Nhưng** đổi máy, đổi trình duyệt, dùng tab ẩn danh hoặc xoá dữ liệu duyệt web thì sẽ không thấy.
  Vì vậy hãy **💾 Sao lưu tất cả** thường xuyên.

### Các nút ở cuối trang

| Nút | Làm gì | File tạo ra |
|---|---|---|
| ⬇ **Xuất profile** | Lưu profile đang mở ra file | `ten-profile.json` |
| 💾 **Sao lưu tất cả** | Lưu mọi profile vào 1 file | `wynn-consu-backup-<ngày>.json` |
| ⬆ **Nhập JSON** | Nạp consu từ file vào web | |

**Cách ⬆ Nhập JSON xử lý file:**

| File chọn | Kết quả |
|---|---|
| File profile (từ ⬇ Xuất profile) | Có profile **cùng tên** thì gộp vào đó, chưa có thì **tạo profile mới** |
| File sao lưu (từ 💾 Sao lưu tất cả) | Từng profile trong file được xử lý như dòng trên |
| File chỉ có danh sách consu `[ … ]` | Gộp vào **profile đang mở** |
| `data.js` của bản web cũ | Gộp vào **profile đang mở** |

Khi gộp: consu **trùng id** thì được thay bằng bản trong file, consu **mới** thì được thêm vào.
Tên profile so sánh không phân biệt hoa thường (`mặc định` = `Mặc định`).

**Chuyển dữ liệu sang máy khác:** bấm 💾 Sao lưu tất cả ở máy cũ, gửi file sang máy mới,
rồi bấm ⬆ Nhập JSON ở máy mới.

---

## 8. Câu hỏi thường gặp

**Bấm 📋 Dán ảnh nhưng báo "Không đọc được clipboard"?**
Trình duyệt đã chặn quyền. Bấm biểu tượng cài đặt trang ở đầu thanh địa chỉ, cho phép **Clipboard**,
hoặc dùng **Ctrl + V** thay cho nút.

**Báo "Clipboard chưa có ảnh"?**
Bạn chưa copy ảnh. Hãy chụp bằng **Win + Shift + S** (ảnh tự vào clipboard), hoặc mở ảnh rồi copy.

**Đọc ảnh lâu hoặc báo lỗi tải bộ đọc chữ?**
Lần đầu web cần mạng để tải bộ đọc chữ. Kiểm tra mạng rồi thử lại. Từ lần sau sẽ nhanh hơn.

**Ingredient bị đọc sai hoặc thiếu chữ?**
Hãy chụp **cả trang**, đủ khung Recipe Stats, và đừng thu nhỏ trình duyệt quá mức (nên để zoom 100%).
Tên sai thì sửa tay trong form trước khi lưu. Cách chắc ăn hơn là dùng **🔗 Link** ([mục 4](#4-thêm-consu-bằng-link-wynnbuilder)).

**Link báo "Không có ingredient mã … trong dữ liệu"?**
Game vừa thêm ingredient mới mà dữ liệu trong web chưa có. Người quản lý web chạy `npm run update-crafter`
rồi đưa lên GitHub là xong ([mục 9](#9-dành-cho-người-sửa-code)).

**Consu mình thêm biến mất?**
Kiểm tra xem bạn có đang mở **đúng profile** không. Nếu vẫn không thấy, có thể bạn đã đổi trình duyệt,
dùng tab ẩn danh hoặc xoá dữ liệu duyệt web. Khi đó hãy ⬆ Nhập lại file sao lưu gần nhất.

**Chữ tiếng Việt bị lệch dấu hoặc lẫn font?**
Web dùng font **Be Vietnam Pro** (thiết kế riêng cho tiếng Việt), tải từ Google Fonts.
Nếu mạng chặn Google Fonts, web sẽ dùng font của máy. Hãy tải lại trang (Ctrl + F5) khi có mạng.

**Đã dùng bản web cũ (trước khi có profile)?**
Lần đầu mở bản mới, các consu cũ trong trình duyệt và danh sách Craft sẽ tự chuyển vào profile `Mặc định`.

---

## 9. Dành cho người sửa code

Web viết bằng **React + TypeScript**, đóng gói bằng **Vite**. Đọc ảnh dùng **Tesseract.js**.
Dữ liệu ingredient / recipe để đọc link lấy từ [WynnBuilder](https://github.com/wynnbuilder/wynnbuilder.github.io).
Mỗi file code có 1 đoạn comment ở đầu tóm tắt file đó làm gì.

### Chạy trên máy

Cần cài [Node.js](https://nodejs.org) (bản LTS). Trong thư mục dự án:

```bash
npm install      # cài thư viện (làm 1 lần)
npm run dev      # chạy thử, mở địa chỉ hiện trong terminal (thường là http://localhost:5173)
npm run build    # kiểm tra kiểu TypeScript + đóng gói ra thư mục dist/
npm run lint     # kiểm tra lỗi code
```

### Đưa lên GitHub Pages

1. Push code lên nhánh `main`.
2. Trên GitHub: **Settings → Pages → Build and deployment → Source**, chọn **GitHub Actions** (làm 1 lần).
3. Mỗi lần push, workflow `.github/workflows/deploy.yml` tự build và đưa web lên. Xem tiến trình ở tab **Actions**.

### Cấu trúc thư mục

```
public/
  wynncraft-logo.png     Logo Wynncraft ở thanh trên
  favicon.svg            Icon trên tab trình duyệt
src/
  config.ts              Thông số dễ chỉnh: Speed, stack 64, loại consu, MATERIALS cố định, CATEGORIES, màu nguyên tố
  types.ts               Kiểu dữ liệu: Consu, Profile, …
  data/seed.json         Dữ liệu mẫu cho người mở web lần đầu
  data/ingredients.json  Nơi drop của ingredient (name, source, wiki) — sửa / thêm trực tiếp ở đây
  data/crafter.json      Ingredient + recipe của Food/Potion/Scroll để đọc link (tạo bằng npm run update-crafter, không sửa tay)
  lib/
    format.ts            Định dạng thời gian, stack, id…
    storage.ts           Lưu/đọc localStorage, nhập file JSON, chuyển dữ liệu từ bản cũ
    craft.ts             Tính tổng nguyên liệu, tạo bản chữ để copy
    ingredients.ts       Tra cứu nơi drop theo tên ingredient
    duplicate.ts         Kiểm tra consu trùng (cùng loại + cùng category + trùng toàn bộ hiệu ứng)
    ocr.ts               Đọc ảnh WynnBuilder + xác thực ảnh, báo tiến độ
    wynnbuilder.ts       Giải mã link / hash Crafter, tính hiệu ứng, charges, duration
  hooks/
    useAppData.ts        Toàn bộ dữ liệu + thao tác (profile, consu, craft, nhập file)
    useImageInput.ts     Dán ảnh / Ctrl+V / kéo thả → đọc ảnh
  components/
    ConsuCard.tsx        Thẻ consu
    EditorDialog.tsx     Form thêm/sửa (cả kiểm tra dữ liệu từ ảnh)
    LinkDialog.tsx       Hộp thoại thêm từ link WynnBuilder (nhiều link một lần)
    ImageProgress.tsx    Thanh tiến trình khi đọc ảnh
    ProfSections.tsx     Phần chi tiết của Prof: loại → Gathering Speed / Gathering XP
    IngredientRow.tsx    Dòng ingredient trên thẻ + khung nơi drop khi rê chuột
    CraftDialog.tsx      Hộp thoại Craft
    Bits.tsx             Mảnh nhỏ: sao, số stack, nhãn nguyên tố…
    Modal.tsx            Khung hộp thoại
    DialogProvider.tsx   Hộp thoại xác nhận / nhập tên của web (dùng qua useDialog() trong dialogContext.ts)
    Toast.tsx            Thông báo nhỏ ở đáy màn hình
  i18n/
    vi.ts, en.ts         Toàn bộ chữ trên web bằng tiếng Việt / tiếng Anh
    i18nContext.ts       Hàm dịch t() + hook useI18n()
    I18nProvider.tsx     Nhớ ngôn ngữ đang chọn
  hooks/useTheme.ts      Nền sáng / tối
  App.tsx                Trang chính
scripts/
  update-crafter-data.mjs  Tải dữ liệu mới nhất từ WynnBuilder → src/data/crafter.json
  index.css              Giao diện (đổi màu ở khối :root đầu file)
```

**Thêm hoặc sửa chữ trên web:** sửa trong `src/i18n/vi.ts`, rồi thêm bản tiếng Anh cùng tên trong `src/i18n/en.ts`
(thiếu là `npm run build` báo lỗi). Trong code dùng `t('ten.cau')`, có giá trị thì `t('toast.saved', { name })`.
Câu có đuôi `_one` là dạng số ít, dùng khi `n = 1`.

**Đổi màu:** trong `src/index.css`, khối `:root` là nền tối, khối `:root[data-theme="light"]` là nền sáng.

**Thêm nơi drop cho ingredient:** thêm 1 mục vào `src/data/ingredients.json`, ví dụ
`{ "name": "Rock-Hard Beak", "source": "Mob drop from Harpies around \`264, 67, -4777\`", "wiki": "https://…" }`
(`wiki` có thể bỏ trống; toạ độ đặt trong dấu \` sẽ hiện dạng code; ⭐ Rare Mob, 🌐 World Event, 🗿 Boss Altar, 🕳️ Cave).

**Cập nhật dữ liệu ingredient cho 🔗 Link** (khi game ra ingredient mới): chạy `npm run update-crafter`
(cần mạng, Node 18 trở lên), rồi commit file `src/data/crafter.json`.

**Thêm / đổi category:** sửa danh sách `CATEGORIES` trong `src/config.ts` và kiểu `CategoryId` trong `src/types.ts`.
Hai mục của Prof nằm ở `PROF_KINDS`, thứ tự loại trong Prof ở `PROF_TYPE_ORDER`.
Ngưỡng tự xếp vào Prof nằm ở `PROF_MIN` (`{ speed: 14, xp: 12 }`, so với min của hiệu ứng).

**Chỉnh nhanh trong `src/config.ts`:** `speedFactor` (Speed giảm còn bao nhiêu), `round` (`Math.floor` làm tròn xuống,
`Math.ceil` làm tròn lên), `stackSize` (số món 1 stack), `MATERIALS` (materials cố định từng loại).
