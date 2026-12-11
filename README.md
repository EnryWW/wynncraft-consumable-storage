# ⚗️ Wynn Consumable Storage: Hướng dẫn sử dụng

**Tiếng Việt** | [English](README.en.md)

Wynn Consumable Storage (gọi tắt Wynn Consu) là web lưu công thức craft **consu** (consumable: Food, Potion, Scroll) trong Wynncraft,
chia theo **profile**, và tính sẵn tổng nguyên liệu khi bạn muốn craft nhiều món cùng lúc.
Dữ liệu được lưu ngay trong trình duyệt của bạn, không cần tài khoản.

**Mục lục**
1. [Giao diện chính](#1-giao-diện-chính)
2. [Xem và tìm consu](#2-xem-và-tìm-consu)
3. [Thêm consu bằng ảnh](#3-thêm-consu-bằng-ảnh)
4. [Thêm consu bằng link WynnBuilder](#4-thêm-consu-bằng-link-wynnbuilder)
5. [Thêm consu có sẵn trong cơ sở dữ liệu](#5-thêm-consu-có-sẵn-trong-cơ-sở-dữ-liệu)
6. [Thêm, sửa, xoá bằng tay](#6-thêm-sửa-xoá-bằng-tay)
7. [Tính nguyên liệu với Craft](#7-tính-nguyên-liệu-với-craft)
8. [Profile, sao lưu và nhập file](#8-profile-sao-lưu-và-nhập-file)
9. [Câu hỏi thường gặp](#9-câu-hỏi-thường-gặp)
10. [Dành cho người sửa code](#10-dành-cho-người-sửa-code)

---

## 1. Giao diện chính

| Vị trí | Nút / ô | Dùng để |
|---|---|---|
| Thanh trên | 🔍 Ô tìm kiếm | Tìm consu theo tên, ingredient hoặc chỉ số (vd `Defense`, `Psych`) |
| Thanh trên | **Craft** | Mở hộp thoại tính nguyên liệu. Số nhỏ màu vàng là số loại consu đang chọn |
| Thanh trên | **+ Thêm** ▾ | Mở menu chọn cách thêm consu, mỗi cách có hướng dẫn ngắn: **Dán ảnh chụp**, **Chọn file ảnh**, **Từ link WynnBuilder** (xem [mục 4](#4-thêm-consu-bằng-link-wynnbuilder)), **Nhập tay**, **Consu có sẵn trong cơ sở dữ liệu** (xem [mục 5](#5-thêm-consu-có-sẵn-trong-cơ-sở-dữ-liệu)), và **Ảnh như thế nào là phù hợp?** |
| Góc phải | **VI / EN** | Đổi ngôn ngữ giữa tiếng Việt và tiếng Anh |
| Góc phải | ☀️ / 🌙 | Đổi nền sáng / tối |
| Thanh profile | 👤 Ô chọn profile · ＋ ✏️ 🗑️ | Chọn, tạo, đổi tên, xoá profile |
| Dưới thanh profile | Nút **💀 Raid / ⛏️ Prof / 🔥 Annihilation Consumables / 📂 Uncategorized** | Lọc theo category, **chọn được nhiều nút cùng lúc** (xem [mục 2](#category)) |
| Dưới thanh profile | Nút **Tất cả / Food / Potion / Scroll** | Lọc theo loại, **chọn được nhiều nút cùng lúc** |
| Bên phải hàng loại | **Lọc & sắp xếp** | Sắp xếp danh sách và lọc theo hiệu ứng (xem [mục 2](#loc-sap-xep)) |
| Dưới thanh profile | 📦 **Materials theo loại** | Bấm để xem số lượng materials của từng loại |
| Cuối trang | ⬇ Xuất · 💾 Sao lưu · ⬆ Nhập | Sao lưu và nhập dữ liệu (xem [mục 8](#8-profile-sao-lưu-và-nhập-file)) |

**Ngôn ngữ và nền sáng/tối:** bấm **VI / EN** để đổi ngôn ngữ, bấm ☀️ / 🌙 để đổi nền
(☀️ = chuyển sang nền sáng, 🌙 = chuyển sang nền tối). Web nhớ lựa chọn cho lần mở sau.
Lần đầu mở, web tự theo ngôn ngữ và chế độ sáng/tối của máy bạn.
Tên profile và tên consu là dữ liệu của bạn nên giữ nguyên khi đổi ngôn ngữ. Riêng profile mặc định hiện là
**Mặc định** ở tiếng Việt và **Default** ở tiếng Anh (đổi tên nó thành tên khác thì tên đó giữ nguyên).

---

## 2. Xem và tìm consu

Mỗi consu là một thẻ (card), gồm:

- **Hàng trên:** loại, level, và các nút **+ Craft** (thêm 1 lần craft) · 📖 xem công thức · ✏️ sửa · 🗑️ xoá.
  Nút **📖** mở hộp **Công thức**: Crafting Materials kèm cấp sao và bảng 6 ô ingredient đúng vị trí như WynnBuilder (giống khi bấm vào consu trong Craft, xem [mục 7](#7-tính-nguyên-liệu-với-craft)).
- **Tên consu**, có icon theo loại.
- **Hiệu ứng:** số bên trái là nhỏ nhất, bên phải là lớn nhất. Xanh là cộng, đỏ là trừ.
  Các chỉ số nguyên tố có màu và icon giống WynnBuilder (✹ Fire, ❉ Water, ❋ Air, ✦ Thunder, ✤ Earth).
- **Materials**: số lượng cố định theo loại, còn **cấp sao (1✫ đến 3✫) riêng cho từng consu**:

  | Loại | Materials cho 1 lần craft |
  |---|---|
  | 🍖 Food | 14x Mahseer Meat, 7x Heather Grains |
  | 🧪 Potion | 7x Mahseer Oil, 14x Heather Grains |
  | 📜 Scroll | 7x Mahseer Oil, 7x Redwood Paper |

  Cấp sao hiện sau tên material, sao vàng là cấp đã chọn, vd `Mahseer Oil [✫✫✫]` (3 vàng = 3✫).
  Material cấp cao làm duration dài hơn. Trong form **Thêm / Sửa**, **bấm vào sao thứ n** để chọn cấp n cho từng material.
  Consu lưu từ bản cũ (chưa có cấp) được tính là 1✫.

- **Ingredients:** các ingredient cần cho 1 lần craft (tối đa 6 món), món nhiều nhất xếp trước.
  Ingredient có dấu **ⓘ** thì **rê chuột vào** (trên điện thoại: chạm vào) để xem **nơi drop**, toạ độ và link Wiki.
- **Chân thẻ:** 🔋 số charges (số lần dùng), ⏱ thời gian hiệu lực (phút:giây), và **📋 hash**.
  Bấm vào hash để copy **link WynnBuilder** của công thức (vd `https://wynnbuilder.github.io/crafter/#4WEWEWEWEawWEKg00`),
  dán vào trình duyệt là mở đúng công thức; dán vào **+ Thêm → Từ link WynnBuilder** cũng đọc được.

Thẻ luôn hiện số materials đầy đủ cho 1 lần craft. Muốn tính với Speed thì bật trong hộp thoại Craft ([mục 7](#speed)).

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
- **Lọc:** bấm nút category ở dưới thanh profile. **Chọn được nhiều category cùng lúc**: bấm Raid rồi bấm Annihilation
  là hiện cả 2 nhóm; bấm lại một nút để bỏ chọn nút đó. **🗂️ Tất cả category** bỏ hết lựa chọn và hiện mọi consu,
  xếp thành từng nhóm có tiêu đề (chọn đủ cả 4 category cũng tự quay về Tất cả).
  Hàng loại (**Food / Potion / Scroll**) cũng chọn nhiều được theo cách y hệt, và lọc cùng lúc với category.
  Số trên mỗi nút là số consu khớp với các bộ lọc khác và ô tìm đang dùng.
- **Mẹo:** đang lọc **đúng 1** category mà thêm consu (bất kỳ cách nào trong **+ Thêm**), consu mới sẽ tự được chọn sẵn category đó.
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


<a id="loc-sap-xep"></a>
### Lọc & sắp xếp

Nút **Lọc & sắp xếp** nằm bên phải hàng Food / Potion / Scroll. Bấm vào để mở khung gồm:

- **Sắp xếp:** Thứ tự thêm vào (mặc định), Tên A → Z, Scroll → Potion → Food, Food → Potion → Scroll,
  Duration dài → ngắn, Charges nhiều → ít, hoặc **Theo hiệu ứng (cao → thấp)**: chọn thêm hiệu ứng ở ô bên cạnh,
  vd `Gathering Speed Bonus %` để consu tăng tốc nhiều nhất lên đầu. Web nhớ cách sắp xếp cho lần mở sau.
- **Lọc theo hiệu ứng:** bấm các hiệu ứng muốn có (**chọn được nhiều**), số bên cạnh là số consu có hiệu ứng đó.
  Hiệu ứng **xếp theo số consu từ nhiều đến ít**, và có **ô tìm** phía trên để lọc nhanh danh sách (vd gõ `steal`);
  hiệu ứng đang chọn luôn hiện để bỏ chọn được, Esc trong ô tìm chỉ xoá chữ.
  Tên hiệu ứng hiện gọn, bỏ đuôi `/3s`, `/5s` (vd **Life Steal**, **Mana Regen**); chữ **Elemental** có màu cầu vồng.
  Ô bên phải chọn cách khớp: **Có tất cả** (consu phải có đủ mọi hiệu ứng đã chọn) hoặc **Có ít nhất 1**.
  Chỉ tính hiệu ứng **có lợi** (số dương): consu bị trừ Gathering Speed sẽ không hiện khi lọc Gathering Speed.
- **Đặt lại:** bỏ chọn hiệu ứng và trả cách sắp xếp về thứ tự thêm vào.

Số nhỏ trên nút là số hiệu ứng đang chọn. Không có consu nào khớp thì trang hiện nút **Xoá bộ lọc**
(xoá ô tìm, category, loại và hiệu ứng đang chọn).

## 3. Thêm consu bằng ảnh

Đây là cách nhanh nhất: web tự đọc thông tin từ ảnh chụp trang **Crafter** của WynnBuilder.

> 📷 **Không chắc ảnh thế nào là đúng?** Bấm **+ Thêm → Ảnh như thế nào là phù hợp?**. Hộp hướng dẫn có **ảnh mẫu**
> đánh số từng phần web cần đọc (loại & level, cấp sao material, 6 khung ingredient, hiệu ứng, charges & duration, hash)
> và các mẹo nên / tránh. Bấm **Dán ảnh** trong hộp để dán luôn. Khi ảnh bị từ chối, thông báo lỗi cũng nhắc chỗ xem ảnh mẫu.

Ảnh phù hợp: chụp **cả hàng khung** của trang Crafter, từ ô Type bên trái đến khung kết quả bên phải, zoom trình duyệt 100%:

![Ảnh mẫu trang Crafter](public/ocr-example.png)

### Các bước

1. Mở công thức trên WynnBuilder Crafter.
2. **Chụp màn hình cả trang Crafter**, gồm 4 khung: Type/Ing, Attack Speed, Recipe Stats và khung kết quả bên phải.
   - Windows: **Win + Shift + S**, ảnh tự vào clipboard.
   - macOS: **Cmd + Ctrl + Shift + 4**.
3. Quay lại Wynn Consu, chọn đúng profile muốn lưu, rồi làm một trong các cách sau:
   - Bấm **+ Thêm → Dán ảnh chụp**. Lần đầu trình duyệt sẽ hỏi quyền đọc clipboard, hãy chọn **Cho phép**.
   - Hoặc bấm **Ctrl + V** trên trang, khi không đang gõ trong ô nhập.
   - Hoặc bấm **+ Thêm → Chọn file ảnh**, hay kéo thả file ảnh vào trang.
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
| Cấp sao của 2 material | Đọc từ **2 nguồn rồi so với nhau** (xem bên dưới) |

### Đọc cấp sao material từ ảnh

Web đọc cấp sao từ 2 nguồn độc lập:

1. **Mã hash** (CR-…): giải mã giống 🔗 Link. Web chỉ tin khi loại, ingredients và **duration tính ra** khớp với ảnh
   (cấp material làm duration thay đổi, nên duration khớp nghĩa là cấp đúng).
2. **Màu sao** trong dòng *Crafting Materials* của Recipe Stats: `[✫✫✫]` sao **vàng** là cấp đã chọn, sao **xám** là chưa.
   Web nhận đúng hình ngoặc `[ ]` + 3 sao, nên icon, nút hay chữ màu vàng khác không bị nhầm.

| Kết quả | Form hiện |
|---|---|
| 2 nguồn khớp nhau | ✅ *Cấp material 2✫ · 3✫: mã hash và màu sao khớp nhau* |
| Chỉ đọc được 1 nguồn | ✅ ghi rõ đọc từ mã hash hay từ màu sao |
| 2 nguồn khác nhau | ⚠️ ghi cả 2 kết quả. Web lấy theo hash nếu duration khớp, không thì lấy theo màu sao. Hãy kiểm tra ô sao |
| Không đọc được | ⚠️ để tạm 1✫ · 1✫, hãy chọn lại ô sao |

> 💡 Để đọc cấp chắc chắn, chụp **cả trang** để có cả hash lẫn khung Recipe Stats. Ảnh JPEG hay ảnh thu nhỏ/phóng to
> (80%–125%) vẫn đọc được màu sao.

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
  | Cấp material không khớp / không đọc được | Bấm sao ở phần **Materials** cho đúng ảnh |

- ✅ **Ảnh hợp lệ, đã đọc đủ thông tin**: chỉ cần đặt tên rồi lưu.

> 💡 Bộ đọc chữ đôi khi nhầm ký tự giống nhau trong hash (`g` và `9`, `l` và `1`, `O` và `0`, `S` và `5`…).
> Web **tự sửa** (tối đa 2 ký tự) khi bản sửa giải mã ra đúng loại, ingredients, hiệu ứng, duration và level trong ảnh,
> và ghi rõ trong form, vd *Đã tự sửa hash đọc nhầm: …i941 → …ig41*. Nếu không tự sửa được, bấm **Copy Hash**
> trên WynnBuilder rồi dán đè vào ô Hash.

---

## 4. Thêm consu bằng link WynnBuilder

Cách này **chính xác nhất** và đọc được **nhiều consu một lần**: web giải mã thẳng link Crafter,
không cần chụp ảnh, nên không có lỗi đọc chữ.

1. Trên WynnBuilder Crafter, bấm **Copy Link** (hoặc copy thanh địa chỉ), ví dụ
   `https://wynnbuilder.github.io/crafter/#4aKaKaKawaKaKig00`.
2. Bấm **+ Thêm → Từ link WynnBuilder** và dán vào ô. Muốn thêm nhiều consu thì dán nhiều link,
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
| Consu **trùng 100%** với consu đã có, hoặc với link phía trên | Hiện ⚠️ và **khoá**, không thêm. Đổi category của dòng đó là mở khoá ngay ([xem kiểm tra trùng](#kiem-tra-trung)) |
| Giống hiệu ứng nhưng khác category / cấp material / ingredients… | Vẫn thêm, kèm dòng ℹ️ *Giống hiệu ứng với … nhưng khác: …* |
| Link sai, không phải Food / Potion / Scroll | Hiện ❌ và bỏ qua dòng đó |
| Ingredient quá mới, chưa có trong dữ liệu | Hiện ❌ “cần cập nhật dữ liệu” (xem [mục 10](#10-dành-cho-người-sửa-code)) |

Hiệu ứng được tính giống trang Crafter: có tính **hiệu lực theo vị trí** của ingredient (above, under, touching…)
và **tier của material** (ảnh hưởng duration). Cấp sao của 2 material cũng được lưu theo link.

---

## 5. Thêm consu có sẵn trong cơ sở dữ liệu

Web có sẵn một **cơ sở dữ liệu** các consu thường dùng (Raid, Prof, Annihilation…), đã kiểm tra khớp với WynnBuilder.

**Mở web lần đầu**, profile **Mặc định** đã có sẵn toàn bộ consu này, dùng được ngay (vị trí ingredient cũng tự điền).
Xoá hết profile thì profile Mặc định được tạo lại cũng có sẵn như vậy. Profile tạo bằng **＋ Profile mới** thì trống,
muốn lấy consu có sẵn thì làm như dưới đây. Người đã dùng web từ trước giữ nguyên dữ liệu, web không tự chèn thêm.

1. Bấm **+ Thêm → Consu có sẵn trong cơ sở dữ liệu** (profile đang trống thì có nút này ngay giữa trang).
2. Tìm theo tên / hiệu ứng / ingredient, hoặc chọn category ở ô bên cạnh.
3. Tick các consu muốn lấy. **Chọn tất cả** tick hết những consu đang hiện (theo ô tìm và category đang chọn).
4. Bấm **Thêm n consu**. Consu được chép vào **profile đang mở**, giữ nguyên category, cấp sao và hash.

- Consu **giống 100%** với consu đã có trong profile hiện **✓ Đã có** và không chọn được, nên mở lại bao nhiêu lần cũng không bị trùng.
- Cơ sở dữ liệu **chỉ để đọc**: consu bạn thêm chỉ lưu **trong trình duyệt của bạn**. Sửa hay xoá chúng sau đó
  không làm thay đổi cơ sở dữ liệu của web, và người khác không thấy dữ liệu của bạn.

---

## 6. Thêm, sửa, xoá bằng tay

- **Thêm:** bấm **+ Thêm → Nhập tay**, chọn loại (materials tự đổi theo loại) và [category](#category), rồi điền:
  - **Materials:** bấm sao để chọn cấp cho từng material.
  - **Ingredients:** số lượng và tên. Bấm **+ Ingredient** để thêm dòng, **✕** để xoá dòng.
  - **Vị trí ingredient:** 6 ô xếp 3 hàng × 2 cột giống trang Crafter (Ing 1 trái, Ing 2 phải…), mỗi ô chọn 1 ingredient
    trong danh sách. Nút **Xếp theo danh sách ingredients** điền nhanh theo thứ tự rồi bạn đổi lại cho đúng; **Xoá vị trí** để bỏ.
    Vị trí chỉ được lưu khi tên và số lượng khớp danh sách ingredients (không khớp thì web báo ngay).
    Thêm bằng link, hoặc ảnh có hash khớp, thì web **tự điền vị trí**; consu cũ có hash (kể cả consu trong cơ sở dữ liệu)
    cũng được tự điền khi mở web. Web chỉ lưu tên và vị trí, không lưu % hiệu lực.
  - **Hiệu ứng:** tên chỉ số, min, max. Chỉ số dạng phần trăm thì ghi thêm `%` ở cuối tên,
    ví dụ `Fire Damage %` với min `20` và max `25`. Thẻ sẽ hiện **20% … 25%**.
  - **Duration** ghi bằng **giây** (`810-816`) hoặc **phút:giây** (`13:30-13:36`). Thẻ sẽ hiện **13:30–13:36**.
  - Tên không được để trống, số lượng ingredient phải từ 1 trở lên; min lớn hơn max thì web tự đổi chỗ.
  - Đã nhập gì đó mà bấm **Huỷ** / **Esc** thì web hỏi trước khi bỏ thay đổi.
- **Sửa:** bấm ✏️ trên thẻ.
- **Xoá:** bấm 🗑️ trên thẻ, rồi xác nhận.

Mọi thay đổi được **tự lưu** vào trình duyệt ngay lập tức.

<a id="kiem-tra-trung"></a>
**Kiểm tra trùng:** web chỉ chặn consu **trùng 100%** với consu đã có trong profile, tức là giống hết:
loại, **category**, **cấp sao material**, **ingredients**, **toàn bộ hiệu ứng** (tên stat, min, max), **duration**, **charges** và **level**.
Tên, ghi chú và hash không tính. Khi bị chặn, web báo **Consu bị trùng** kèm tên và category của consu đã có, form vẫn mở để bạn sửa.

Chỉ cần khác **một** mục là vẫn thêm được, kèm dòng ℹ️ cho biết khác ở đâu:

| Ví dụ: đã có Def/Agi 1✫ · 1✫ ở 📂 Uncategorized | Kết quả |
|---|---|
| Thêm Def/Agi giống hệt, cùng 1✫ · 1✫, cùng Uncategorized | ❌ Trùng 100%, không thêm |
| Thêm Def/Agi 3✫ · 2✫ (khác cấp material) | ✅ Thêm · ℹ️ *khác: cấp material, duration* |
| Thêm Def/Agi 1✫ · 1✫ vào 💀 Raid | ✅ Thêm · ℹ️ *khác: category* |
| Dán 2 link giống hệt nhau trong cùng 1 lần | Link sau bị khoá: *Trùng 100% với … ở trên* |

- Food, Potion, Scroll luôn khác nhau.
- **Sửa** consu: chỉ bị chặn khi sửa xong nó trùng 100% với một consu khác. Sửa ghi chú, tên… thì lưu bình thường.
- Consu chưa có hiệu ứng nào không bị kiểm tra.

---

## 7. Tính nguyên liệu với Craft

Bấm **Craft** trên thanh trên để mở hộp thoại. Mỗi profile có danh sách Craft riêng.

### Sắp xếp

Ô **↕ Sắp xếp** trên thanh tiêu đề hộp Craft áp dụng cho **cả 2 cột** và **bản copy**:

| Lựa chọn | Thứ tự |
|---|---|
| **Scroll → Potion → Food** (mặc định) | Theo loại; cùng loại thì giữ thứ tự thêm vào |
| **Food → Potion → Scroll** | Ngược lại |
| **Thứ tự thêm vào** | Như trước đây: consu thêm trước đứng trước |
| **Tên A → Z** | Theo tên |

Web nhớ lựa chọn cho những lần mở sau.

### Chọn consu (cột trái)

- Bấm **←** ở tiêu đề cột để **ẩn** cột này khi đã chọn xong (cột Đã chọn chiếm hết chỗ); bấm **→** để hiện lại.
  Web nhớ lựa chọn cho lần mở sau.
- Mỗi dòng tóm tắt: tên · 🧩 ingredients · 📦 materials · ⏱ thời gian · 🔋 charges.
- **Bấm vào một dòng** để thêm 1 lần craft. Bấm tiếp thì cộng thêm. Ô bên phải dòng hiện số đã chọn (vd `×7`).
- Gõ vào ô **🔍 Tìm consu** để lọc theo tên, ingredient hoặc tên category, rồi **Enter** để thêm món đầu tiên.
- Ô chọn **category** nằm ngay bên phải ô tìm: 🗂️ Tất cả · 💀 Raid · ⛏️ Prof · 🔥 Annihilation · 📂 Uncategorized,
  kèm số consu trong mỗi category. Dùng chung được với ô tìm (vd chọn 💀 Raid rồi gõ `beak`).
  Đang lọc thì ô có viền màu của category. Mỗi lần mở Craft, ô này tự quay về **Tất cả**.
- Ở trang chính, nút **+ Craft** (viền vàng) trên mỗi thẻ cũng thêm nhanh 1 lần craft.

### Đã chọn (cột phải)

- **Rê chuột** vào một consu đã chọn (bàn phím: Tab tới) để xem **hiệu ứng** và **công thức cho 1 lần craft**
  (materials kèm cấp sao, ingredients, hash). Khung này không hiện category; đang bật Speed thì materials trong khung cũng giảm theo.
- **Bấm vào consu** (trừ nút −, +, ✕ và ô số; điện thoại: chạm; bàn phím: Enter) để mở hộp **Công thức**:
  Crafting Materials kèm cấp sao và **bảng 6 ô ingredient đúng vị trí** như trang Crafter của WynnBuilder
  (3 hàng × 2 cột: Ing 1 trái, Ing 2 phải…; ô trống ghi —), hiệu ứng, hash (bấm để copy link WynnBuilder) và nút **Mở trong WynnBuilder**.
  Một số công thức cần đặt ingredient đúng ô mới ra đúng hiệu ứng, nên hãy làm theo bảng này khi craft trong game.
- **− / số / +**: chỉnh số lần craft. Bạn cũng có thể gõ số trực tiếp.
- **Số charges nhận được**, ví dụ:

  > **21** charges
  > 7 potion × 3

  nghĩa là craft 7 potion, mỗi potion có 3 charges, tổng cộng 21 lần dùng.
- **✕**: bỏ consu khỏi danh sách.

### Tổng nguyên liệu

- Gồm **Materials** và **Ingredients** của mọi consu đã chọn, cộng dồn lại.
- Materials **tách riêng theo cấp sao**: vd `Mahseer Oil [1✫]` và `Mahseer Oil [3✫]` là 2 dòng khác nhau.
- Từ 64 trở lên được tính theo **stack** (1stx = 64), số gốc ghi nhỏ bên dưới:

  | Tổng | Hiển thị |
  |---|---|
  | 49 | **49** |
  | 84 | <kbd>1stx</kbd> + **20** |
  | 128 | <kbd>2stx</kbd> |
  | 133 | <kbd>2stx</kbd> + **5** |

- Dòng cuối là **tổng charges** nhận được, ví dụ **27** charges.

<a id="speed"></a>
### Speed

Nút **Speed** nằm ở góc trên hộp thoại Craft (viền vàng khi tắt, tô vàng khi bật). Khi bật, materials giảm còn một nửa,
**làm tròn xuống** (14 thành 7, 7 thành 3). Ingredients **không** giảm.

### Nút dưới cùng

- **📋 Copy danh sách**: chép danh sách ra chữ để dán vào Discord hay ghi chú, ví dụ:
  ```
  Craft
  - Def/Agi ×7 → 21 charges

  Materials:
  - 1stx34 Heather Grains [★☆☆] (98)
  - 49 Mahseer Oil [★☆☆]

  Ingredients:
  - 35 Rock-Hard Beak
  - 7 Oddly Untouched Marshmallow

  Tổng: 21 charges
  ```
- **🗑 Xoá hết**: làm trống danh sách.
- **↩ Lần craft trước** (góc dưới bên trái): nạp lại danh sách craft gần nhất.
  - Web lưu lại danh sách (kèm trạng thái Speed) mỗi khi bạn bấm **📋 Copy danh sách** hoặc **🗑 Xoá hết**.
    Mỗi profile giữ **1 lần** gần nhất, đóng web mở lại vẫn còn.
  - Rê chuột vào nút để xem lần đó gồm những gì, vd *Lần craft trước (10/12 17:50): Def/Agi ×2, MR/WS ×1*.
  - Danh sách đang có consu thì web **hỏi trước khi thay**. Danh sách bị thay được giữ lại làm "lần craft trước",
    nên bấm lần nữa là đổi lại được.
  - Lỡ tay **Xoá hết**? Ô "Đã chọn" trống sẽ hiện nút **↩ Lần craft trước** để lấy lại ngay.
  - Consu đã bị xoá khỏi profile thì được bỏ qua, kèm thông báo.

---

## 8. Profile, sao lưu và nhập file

### Profile

Mỗi **profile** là một bộ consu có tên riêng, ví dụ `Mặc định`, `Build Warrior`, `Build Mage`.
Profile mặc định (tạo sẵn khi mở web lần đầu, **có sẵn consu của cơ sở dữ liệu**, xem [mục 5](#5-thêm-consu-có-sẵn-trong-cơ-sở-dữ-liệu))
hiện là `Mặc định` hay `Default` tuỳ ngôn ngữ đang chọn. Xoá hết profile thì web tạo lại profile mặc định có sẵn consu như lần đầu.

- **Chọn profile:** dùng ô 👤 ở thanh profile.
- **＋ Profile mới:** nhập tên, profile mới bắt đầu trống. Tên không được trùng với profile đã có (không phân biệt hoa thường).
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

Khi gộp: consu **giống 100%** consu đã có thì bỏ qua (toast báo số consu bỏ qua), còn lại đều được **thêm mới**.
Web **không bao giờ ghi đè** consu đang có, kể cả khi trùng tên.
Tên profile so sánh không phân biệt hoa thường (`build mage` = `Build Mage`); `Default` và `Mặc định` được coi là cùng 1 profile.

**Chuyển dữ liệu sang máy khác:** bấm 💾 Sao lưu tất cả ở máy cũ, gửi file sang máy mới,
rồi bấm ⬆ Nhập JSON ở máy mới.

---

## 9. Câu hỏi thường gặp

**Bấm + Thêm → Dán ảnh chụp nhưng báo "Không đọc được clipboard"?**
Trình duyệt đã chặn quyền. Bấm biểu tượng cài đặt trang ở đầu thanh địa chỉ, cho phép **Clipboard**,
hoặc dùng **Ctrl + V** thay cho menu.

**Báo "Clipboard chưa có ảnh"?**
Bạn chưa copy ảnh. Hãy chụp bằng **Win + Shift + S** (ảnh tự vào clipboard), hoặc mở ảnh rồi copy.

**Đọc ảnh lâu hoặc báo lỗi tải bộ đọc chữ?**
Lần đầu web cần mạng để tải bộ đọc chữ. Kiểm tra mạng rồi thử lại. Từ lần sau sẽ nhanh hơn.

**Ingredient bị đọc sai hoặc thiếu chữ?**
Hãy chụp **cả trang**, đủ khung Recipe Stats, và đừng thu nhỏ trình duyệt quá mức (nên để zoom 100%).
Tên sai thì sửa tay trong form trước khi lưu. Cách chắc ăn hơn là dùng **+ Thêm → Từ link WynnBuilder** ([mục 4](#4-thêm-consu-bằng-link-wynnbuilder)).

**Link báo "Không có ingredient mã … trong dữ liệu"?**
Game vừa thêm ingredient mới mà dữ liệu trong web chưa có. Người quản lý web chạy `npm run update-crafter`
rồi đưa lên GitHub là xong ([mục 10](#10-dành-cho-người-sửa-code)).

**Consu mình thêm biến mất?**
Kiểm tra xem bạn có đang mở **đúng profile** không. Nếu vẫn không thấy, có thể bạn đã đổi trình duyệt,
dùng tab ẩn danh hoặc xoá dữ liệu duyệt web. Khi đó hãy ⬆ Nhập lại file sao lưu gần nhất.

**Chữ tiếng Việt bị lệch dấu hoặc lẫn font?**
Web dùng font **Be Vietnam Pro** (thiết kế riêng cho tiếng Việt), tải từ Google Fonts.
Nếu mạng chặn Google Fonts, web sẽ dùng font của máy. Hãy tải lại trang (Ctrl + F5) khi có mạng.

**Đã dùng bản web cũ (trước khi có profile)?**
Lần đầu mở bản mới, các consu cũ trong trình duyệt và danh sách Craft sẽ tự chuyển vào profile `Mặc định`.

---

## 10. Dành cho người sửa code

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
  ocr-example.png        Ảnh mẫu trong hướng dẫn "Ảnh như thế nào là phù hợp?"
src/
  config.ts              Thông số dễ chỉnh: Speed, stack 64, loại consu, MATERIALS (số lượng cố định), CATEGORIES, giới hạn an toàn, màu nguyên tố
  types.ts               Kiểu dữ liệu: Consu, Profile, …
  data/ingredients.json  Nơi drop của ingredient (name, source, wiki) — sửa / thêm trực tiếp ở đây
  data/crafter.json      Ingredient + recipe của Food/Potion/Scroll để đọc link (tạo bằng npm run update-crafter, không sửa tay)
  data/library.json      Cơ sở dữ liệu consu có sẵn (cùng dạng file ⬇ Xuất profile), chỉ đọc; cũng là nội dung profile Mặc định khi mở web lần đầu
  lib/
    format.ts            Định dạng thời gian, stack, id…
    storage.ts           Lưu/đọc localStorage, nhập file JSON, chuyển dữ liệu từ bản cũ
    craft.ts             Tính tổng nguyên liệu, tạo bản chữ để copy
    filter.ts            Tìm kiếm, lọc theo hiệu ứng, sắp xếp (dùng chung cho trang chính, Craft, cơ sở dữ liệu)
    ingredients.ts       Tra cứu nơi drop theo tên ingredient
    duplicate.ts         Kiểm tra consu trùng 100% và tìm consu giống hiệu ứng (báo khác ở mục nào)
    ocr.ts               Đọc ảnh WynnBuilder + xác thực ảnh, báo tiến độ, đối chiếu cấp material (hash + màu sao)
    starTiers.ts         Đọc cấp sao material từ màu sao [✫✫✫] trong ảnh
    wynnbuilder.ts       Giải mã link / hash Crafter, tính hiệu ứng, charges, duration
  hooks/
    useAppData.ts        Toàn bộ dữ liệu + thao tác (profile, consu, craft, nhập file)
    useImageInput.ts     Dán ảnh / Ctrl+V / kéo thả → đọc ảnh
    useStored.ts         Nhớ giá trị nhỏ trong localStorage (cách sắp xếp)
  components/
    ConsuCard.tsx        Thẻ consu
    EditorDialog.tsx     Form thêm/sửa (cả kiểm tra dữ liệu từ ảnh)
    LinkDialog.tsx       Hộp thoại thêm từ link WynnBuilder (nhiều link một lần)
    ImageProgress.tsx    Thanh tiến trình khi đọc ảnh
    AddMenu.tsx          Nút + Thêm và menu các cách thêm consu (kèm hướng dẫn ngắn)
    Popover.tsx          Khung nổi dùng chung cho menu + Thêm và Lọc & sắp xếp
    FilterMenu.tsx       Nút Lọc & sắp xếp (lọc theo hiệu ứng, cách sắp xếp)
    LibraryDialog.tsx    Hộp thoại chọn consu có sẵn trong cơ sở dữ liệu
    CategorySelect.tsx   Ô chọn 1 category kèm số consu (Craft, cơ sở dữ liệu)
    Icons.tsx            Icon nét mảnh (SVG) dùng trong menu Thêm
    GameIcon.tsx         Icon trong game của Food / Potion / Scroll và 4 material (ảnh ở src/assets/icons)
    ImageGuide.tsx       Hộp hướng dẫn "Ảnh như thế nào là phù hợp?" (ảnh mẫu public/ocr-example.png)
    ProfSections.tsx     Phần chi tiết của Prof: loại → Gathering Speed / Gathering XP
    IngredientRow.tsx    Dòng ingredient trên thẻ + khung nơi drop khi rê chuột
    HoverTip.tsx         Dòng có khung thông tin khi rê chuột / chạm (dùng cho ingredient và consu trong Craft)
    ConsuTip.tsx         Nội dung khung thông tin consu trong Craft: hiệu ứng + công thức
    RecipeDialog.tsx     Hộp thoại Công thức: materials + bảng 6 ô ingredient đúng vị trí
    CraftDialog.tsx      Hộp thoại Craft
    Bits.tsx             Mảnh nhỏ: sao, ô chọn cấp sao, số stack, nhãn nguyên tố…
    Modal.tsx            Khung hộp thoại
    DialogProvider.tsx   Hộp thoại xác nhận / nhập tên của web (dùng qua useDialog() trong dialogContext.ts)
    Toast.tsx            Thông báo nhỏ ở đáy màn hình
  i18n/
    vi.ts, en.ts         Toàn bộ chữ trên web bằng tiếng Việt / tiếng Anh
    i18nContext.ts       Hàm dịch t() + hook useI18n()
    I18nProvider.tsx     Nhớ ngôn ngữ đang chọn
  hooks/useTheme.ts      Nền sáng / tối
  App.tsx                Trang chính
  index.css              Giao diện (đổi màu ở khối :root đầu file)
scripts/
  update-crafter-data.mjs  Tải dữ liệu mới nhất từ WynnBuilder → src/data/crafter.json
vite.config.ts           Cấu hình Vite + Content Security Policy gắn khi build
```

**Thêm hoặc sửa chữ trên web:** sửa trong `src/i18n/vi.ts`, rồi thêm bản tiếng Anh cùng tên trong `src/i18n/en.ts`
(thiếu là `npm run build` báo lỗi). Trong code dùng `t('ten.cau')`, có giá trị thì `t('toast.saved', { name })`.
Câu có đuôi `_one` là dạng số ít, dùng khi `n = 1`.

**Đổi màu:** trong `src/index.css`, khối `:root` là nền tối, khối `:root[data-theme="light"]` là nền sáng.

**Thêm nơi drop cho ingredient:** thêm 1 mục vào `src/data/ingredients.json`, ví dụ
`{ "name": "Rock-Hard Beak", "source": "Mob drop from Harpies around \`264, 67, -4777\`", "wiki": "https://…" }`
(`wiki` có thể bỏ trống; toạ độ đặt trong dấu \` sẽ hiện dạng code; ⭐ Rare Mob, 🌐 World Event, 🗿 Boss Altar, 🕳️ Cave).

**Bảo mật:**
- Bản build có **Content Security Policy** (gắn trong `vite.config.ts`): chỉ cho chạy code của chính web,
  bộ đọc chữ Tesseract từ `cdn.jsdelivr.net` và font từ Google Fonts; chặn `eval`, plugin, form gửi ra ngoài.
  Thêm nguồn ngoài mới (CDN, API…) thì phải thêm vào danh sách này, nếu không trình duyệt sẽ chặn.
- Giới hạn an toàn trong `CONFIG` (`src/config.ts`): ảnh tối đa `maxImageMB` MB và `maxImagePixels` điểm ảnh,
  file nhập tối đa `maxImportMB` MB, tối đa `maxLinks` link mỗi lần.
- Ảnh chỉ được đọc trong trình duyệt, không gửi đi đâu. Dữ liệu chỉ nằm trong localStorage của trình duyệt.
- File nhập (JSON) chỉ được đọc như dữ liệu, mọi trường đều được kiểm tra lại kiểu, không bao giờ chạy như code.

**Cập nhật dữ liệu ingredient cho 🔗 Link** (khi game ra ingredient mới): chạy `npm run update-crafter`
(cần mạng, Node 18 trở lên), rồi commit file `src/data/crafter.json`.

**Cập nhật cơ sở dữ liệu consu có sẵn:** dựng 1 profile chứa đúng các consu muốn đưa vào, bấm **⬇ Xuất profile**,
rồi chép file tải về đè lên `src/data/library.json` và commit. Người dùng đã thêm consu trước đó không bị ảnh hưởng.

**Thêm / đổi category:** sửa danh sách `CATEGORIES` trong `src/config.ts` và kiểu `CategoryId` trong `src/types.ts`.
Hai mục của Prof nằm ở `PROF_KINDS`, thứ tự loại trong Prof ở `PROF_TYPE_ORDER`.
Ngưỡng tự xếp vào Prof nằm ở `PROF_MIN` (`{ speed: 14, xp: 12 }`, so với min của hiệu ứng).

**Chỉnh nhanh trong `src/config.ts`:** `speedFactor` (Speed giảm còn bao nhiêu), `round` (`Math.floor` làm tròn xuống,
`Math.ceil` làm tròn lên), `stackSize` (số món 1 stack), `MATERIALS` (materials cố định từng loại).
