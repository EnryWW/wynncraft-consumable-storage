# ⚗️ Wynn Consumable Storage: User Guide

[Tiếng Việt](README.md) | **English**

Wynn Consumable Storage (Wynn Consu for short) is a website for storing Wynncraft crafting recipes for **consu**
(consumables: Food, Potion, Scroll), organised into **profiles**, and for working out the total materials when you
want to craft several at once. Everything is saved in your own browser, no account needed.

**Contents**
1. [Main screen](#1-main-screen)
2. [Viewing and finding consu](#2-viewing-and-finding-consu)
3. [Adding consu from a screenshot](#3-adding-consu-from-a-screenshot)
4. [Adding consu from a WynnBuilder link](#4-adding-consu-from-a-wynnbuilder-link)
5. [Adding consu from the built-in database](#5-adding-consu-from-the-built-in-database)
6. [Adding, editing and deleting manually](#6-adding-editing-and-deleting-manually)
7. [Material totals with Craft](#7-material-totals-with-craft)
8. [Profiles, backup and import](#8-profiles-backup-and-import)
9. [FAQ](#9-faq)
10. [For developers](#10-for-developers)

---

## 1. Main screen

| Where | Button / box | What it does |
|---|---|---|
| Top bar | 🔍 Search box | Find consu by name, ingredient or stat (e.g. `Defense`, `Psych`) |
| Top bar | **Craft** | Opens the material calculator. The small gold number is how many consu are selected |
| Top bar | **+ Add** ▾ | Opens a menu of ways to add consu, each with a short how-to: **Paste a screenshot**, **Choose an image file**, **From a WynnBuilder link** (see [section 4](#4-adding-consu-from-a-wynnbuilder-link)), **Enter manually**, **Consu from the built-in database** (see [section 5](#5-adding-consu-from-the-built-in-database)), and **What makes a good image?** |
| Top right | **VI / EN** | Switch between Vietnamese and English |
| Top right | ☀️ / 🌙 | Switch between light and dark theme |
| Profile bar | 👤 Profile picker · ＋ ✏️ 🗑️ | Choose, create, rename or delete a profile |
| Below the profile bar | **💀 Raid / ⛏️ Prof / 🔥 Annihilation Consumables / 📂 Uncategorized** buttons | Filter by category, **several can be selected at once** (see [section 2](#category)) |
| Below the profile bar | **All / Food / Potion / Scroll** buttons | Filter by type, **several can be selected at once** |
| Right of the type row | **Filter & sort** | Sort the list and filter by effect (see [section 2](#filter-sort)) |
| Below the profile bar | 📦 **Materials by type** | Shows the material amounts for each type |
| Page footer | ⬇ Export · 💾 Back up · ⬆ Import | Back up and import data (see [section 8](#8-profiles-backup-and-import)) |

**Language and theme:** click **VI / EN** to change the language and ☀️ / 🌙 to change the theme
(☀️ = switch to light, 🌙 = switch to dark). Your choice is remembered. On the first visit the site follows your
device's language and light/dark setting. Profile names and consu names are your own data, so they stay the same
in both languages. The only exception is the default profile, shown as **Default** in English and **Mặc định** in
Vietnamese (once you rename it to something else, that name stays).

---

## 2. Viewing and finding consu

Each consu is shown as a card with:

- **Top row:** type, level, and the buttons **+ Craft** (add 1 craft) · 📖 view recipe · ✏️ edit · 🗑️ delete.
  The **📖** button opens the **Recipe** dialog: Crafting Materials with tiers and the 6 ingredient slots in position as on WynnBuilder (same as clicking a consu in Craft, see [section 7](#7-material-totals-with-craft)).
- **Consu name**, with an icon for its type.
- **Effects:** the left number is the minimum, the right one the maximum. Green is positive, red is negative.
  Elemental stats use the same colours and icons as WynnBuilder (✹ Fire, ❉ Water, ❋ Air, ✦ Thunder, ✤ Earth).
- **Materials:** the amounts are fixed by type, while the **star tier (1✫ to 3✫) is set per consu**:

  | Type | Materials per craft |
  |---|---|
  | 🍖 Food | 14x Mahseer Meat, 7x Heather Grains |
  | 🧪 Potion | 7x Mahseer Oil, 14x Heather Grains |
  | 📜 Scroll | 7x Mahseer Oil, 7x Redwood Paper |

  The tier is shown after the material name, gold stars being the chosen tier, e.g. `Mahseer Oil [✫✫✫]`
  (3 gold = 3✫). Higher-tier materials give a longer duration. In the **Add / Edit** form, **click the n-th star**
  to set tier n for each material. Consu saved by an older version (without tiers) count as 1✫.

- **Ingredients:** the ingredients needed for 1 craft (up to 6), largest amount first.
  For ingredients marked **ⓘ**, **hover** (on a phone: tap) to see **where they drop**, coordinates and a Wiki link.
- **Card footer:** 🔋 charges (number of uses), ⏱ duration (minutes:seconds), and the **📋 hash**.
  Click the hash to copy the recipe's **WynnBuilder link** (e.g. `https://wynnbuilder.github.io/crafter/#4WEWEWEWEawWEKg00`);
  paste it into your browser to open the recipe, or into **+ Add → From a WynnBuilder link**.

Cards always show the full material amounts for 1 craft. To calculate with Speed, turn it on in the Craft dialog
([section 7](#speed)).

<a id="category"></a>
### Categories

Consu are grouped into fixed categories (their names stay in English in both languages):

| Category | For |
|---|---|
| 💀 **Raid Consumables** | Consu used in raids |
| ⛏️ **Prof Consumables** | Profession consu: more Gathering Speed or Gathering XP |
| 🔥 **Annihilation Consumables** | Consu for the Annihilation event |
| 📂 **Uncategorized** | Consu not placed in any category yet |

- **Setting a category:** open the ✏️ edit form (or + Add) and pick one in the **Category** box. New consu without
  a category go to **Uncategorized**.
- **Filtering:** click a category button below the profile bar. **You can select several categories at once**: click
  Raid and then Annihilation to show both groups; click a button again to deselect it. **🗂️ All categories** clears the
  selection and shows every consu, grouped under headings (selecting all 4 categories also goes back to All).
  The type row (**Food / Potion / Scroll**) works the same way and combines with the category filter.
  The number on each button is how many consu match the other filters and the search box.
- **Tip:** if you add a consu (any way in **+ Add**) while **exactly one** category is selected, the new consu gets that category.
- The search box also matches category names, e.g. type `raid`.

**Prof Consumables in detail:** consu in Prof are grouped by type (🍖 Food, 📜 Scroll, 🧪 Potion), and each type is
split into two side-by-side sections:

| Section | For |
|---|---|
| ⏩ **Gathering Speed** | Consu that speed up gathering |
| 📈 **Gathering XP** | Consu that increase gathering experience |

When you pick **Prof Consumables** in the form, a **Prof section** box appears with 3 options:
⏩ Gathering Speed, 📈 Gathering XP, or ⏩📈 **Gathering Speed + XP** (the consu shows in **both sections** but is
still a single consu). If the effects contain `Gathering Speed` or `Gathering XP`, the matching section is pre-selected.

**Automatic Prof placement:** when adding from a screenshot or a link, the site only picks **Prof Consumables** when
the effects reach a threshold, based on the **minimum** value of the effect:

| Condition (min) | Picked automatically |
|---|---|
| Gathering XP **≥ 12%** | ⛏️ Prof → 📈 Gathering XP |
| Gathering Speed **≥ 14%** | ⛏️ Prof → ⏩ Gathering Speed |
| Both | ⛏️ Prof → ⏩📈 both sections |
| Neither | The filtered category, or 📂 Uncategorized |

For example Gathering XP `9…12` has a minimum of 9, so it is **not** placed in Prof automatically.
You can still choose Prof yourself in the form.

---


<a id="filter-sort"></a>
### Filter & sort

The **Filter & sort** button sits to the right of the Food / Potion / Scroll row. It opens a panel with:

- **Sort:** Order added (default), Name A → Z, Scroll → Potion → Food, Food → Potion → Scroll,
  Duration long → short, Charges most → least, or **By effect (high → low)**: pick the effect in the box next to it,
  e.g. `Gathering Speed Bonus %` to put the fastest consu first. Your sort choice is remembered.
- **Filter by effect:** click the effects you want (**several at once**); the number is how many consu have that effect.
  Effects are **ordered by how many consu have them, most first**, with a **search box** above to narrow the list (e.g. type `steal`);
  selected effects always stay visible so you can deselect them, and Esc in the search box only clears it.
  Effect names are shortened without the `/3s`, `/5s` suffix (e.g. **Life Steal**, **Mana Regen**); the word **Elemental** is shown in rainbow colours.
  The box on the right sets how to match: **Has all** (a consu must have every selected effect) or **Has at least 1**.
  Only **beneficial** (positive) effects count: a consu with negative Gathering Speed does not show when filtering by Gathering Speed.
- **Reset:** clears the selected effects and sets sorting back to order added.

The small number on the button is how many effects are selected. When nothing matches, the page shows a **Clear filters**
button (clears the search box, categories, types and effects).

## 3. Adding consu from a screenshot

This is the quickest way: the site reads the information from a screenshot of the WynnBuilder **Crafter** page.

> 📷 **Not sure what the image should look like?** Click **+ Add → What makes a good image?**. The guide shows an
> **example image** with numbered markers for every part the site reads (type & level, material tiers, the 6 ingredient
> boxes, effects, charges & duration, hash), plus do's and don'ts. Click **Paste image** in the guide to paste right
> away. When an image is rejected, the error message also points to the example.

A good image captures **the whole row of panels** on the Crafter page, from the Type box on the left to the result
panel on the right, with the browser at 100% zoom:

![Example of the Crafter page](public/ocr-example.png)

### Steps

1. Open the recipe in the WynnBuilder Crafter.
2. **Take a screenshot of the whole Crafter page**, including all 4 panels: Type/Ing, Attack Speed, Recipe Stats and
   the result panel on the right.
   - Windows: **Win + Shift + S**, the image goes straight to the clipboard.
   - macOS: **Cmd + Ctrl + Shift + 4**.
3. Go back to Wynn Consu, select the profile you want to save into, then do one of the following:
   - Click **+ Add → Paste a screenshot**. The first time, the browser asks for clipboard access; choose **Allow**.
   - Or press **Ctrl + V** on the page while you are not typing in a text box.
   - Or click **+ Add → Choose an image file**, or drag and drop an image file onto the page.
4. Wait for the **progress bar** at the bottom of the screen to finish. It shows a thumbnail of your image, the
   overall percentage and the current step (loading the text reader → reading the text → reading ingredient names →
   checking the result). The **first time** the site has to download the text reader (a few MB), so it takes longer.
5. The **Check the data read from the image** form opens with your image at the top. Then:
   - Read any warnings.
   - Compare the **ingredient names** and the **hash** with the image.
   - **Name** the consu, e.g. `Def/Agi`.
   - Click **Save**.

### What the site reads

| Information | Read from |
|---|---|
| Type (Food/Potion/Scroll) | The Type box, the "Crafted …" line, or worked out from the materials |
| Ingredients | The boxes in **Recipe Stats**. Identical names are merged (e.g. 5x Psych Starfruit) |
| Effects | The result panel on the right, including lines with element icons |
| Charges, Duration, Level, Hash | The result panel on the right |
| Star tier of both materials | Read from **2 sources and compared** (see below) |

### Reading material tiers from an image

The site reads the tiers from 2 independent sources:

1. **The hash** (CR-…): decoded the same way as a link. It is only trusted when the type, ingredients and the
   **calculated duration** match the image (material tiers change the duration, so a matching duration means the
   tiers are right).
2. **The star colours** in the *Crafting Materials* line of Recipe Stats: in `[✫✫✫]`, **gold** stars are the chosen
   tier and **grey** stars are not. The site looks for the exact `[ ]` + 3 stars shape, so icons, buttons or other
   gold text are not mistaken for it.

| Result | The form shows |
|---|---|
| Both sources agree | ✅ *Material tiers 2✫ · 3✫: the hash and the star colours agree* |
| Only one source could be read | ✅ which source the tiers came from (hash or star colours) |
| The sources disagree | ⚠️ both results. The hash is used if its duration matches, otherwise the star colours. Please check the stars |
| Neither could be read | ⚠️ set to 1✫ · 1✫ for now, please pick the stars yourself |

> 💡 For reliable tiers, capture the **whole page** so both the hash and the Recipe Stats panel are visible.
> JPEG images and images scaled between 80% and 125% still work.

### Image checks

- ❌ **Not a Crafter page**: the image is rejected and no form opens.
- ❌ **A Crafter page with no ingredients or effects** (an empty recipe): also rejected.
- ⚠️ **Missing information**: the form still opens, with yellow warnings:

  | Warning | What to do |
  |---|---|
  | Could not read the consu type | Choose it in the **Type** box |
  | The materials in the image do not match the type | Check the **Type** box |
  | Could not read any ingredients / effects | Enter them manually, or capture the whole page again |
  | Read more than 6 ingredients | Delete the extra rows |
  | Names come from the Ing 1-6 boxes and may be cut off | Complete the names |
  | Could not read charges / duration / hash | Enter them from the image |
  | Material tiers disagree / could not be read | Click the stars under **Materials** to match the image |

- ✅ **Valid image, all information was read**: just name it and save.

> 💡 The text reader sometimes confuses similar characters in the hash (`g` and `9`, `l` and `1`, `O` and `0`,
> `S` and `5`…). The site **fixes it automatically** (up to 2 characters) when the fixed hash decodes to exactly the
> type, ingredients, effects, duration and level in the image, and says so in the form, e.g.
> *Fixed a misread hash: …i941 → …ig41*. If it cannot be fixed, click **Copy Hash** in WynnBuilder and paste it
> into the Hash box.

---

## 4. Adding consu from a WynnBuilder link

This is the **most accurate** way and can add **many consu at once**: the site decodes the Crafter link directly,
with no screenshot, so there are no text-reading mistakes.

1. In the WynnBuilder Crafter, click **Copy Link** (or copy the address bar), e.g.
   `https://wynnbuilder.github.io/crafter/#4aKaKaKawaKaKig00`.
2. Click **+ Add → From a WynnBuilder link** and paste it into the box. To add several consu, paste several links
   **separated by `;`** (or one link per line):
   ```
   https://wynnbuilder.github.io/crafter/#4aKaKaKawaKaKig00; https://wynnbuilder.github.io/crafter/#4aMaMaMaMaMaM4h00
   ```
   Full links, `CR-…` codes (the Copy Hash button) or just the part after `#` all work.
   You can also press **Ctrl + V** on the page (while not typing in a text box) and this dialog opens by itself.
3. Click **Read links**.
   - **1 link:** the detail form opens, just like adding from a screenshot. Check it and click **Save**.
   - **Several links:** a list appears. Each consu shows its type, level, materials, ingredients, effects,
     🔋 charges and ⏱ duration. Edit the **name** (pre-filled from the effects, e.g. `Def/Agi`) and choose a
     **category** for each, then click **Save N consumables**.

Handled automatically:

| Case | What happens |
|---|---|
| Gathering XP ≥ 12% or Gathering Speed ≥ 14% (by min) | **Prof Consumables** and the right section are pre-selected ([see thresholds](#category)) |
| **100% identical** to an existing consu, or to a link above it | Shown with ⚠️ and **locked**, not added. Changing that row's category unlocks it straight away ([see duplicates](#duplicates)) |
| Same effects but a different category / material tier / ingredients… | Still added, with an ℹ️ line *Same effects as … but different: …* |
| Invalid link, or not a Food / Potion / Scroll | Shown with ❌ and skipped |
| An ingredient too new to be in the data | Shown with ❌ "the data needs updating" (see [section 10](#10-for-developers)) |

Effects are calculated exactly like the Crafter page: including the **position-based effectiveness** of ingredients
(above, under, touching…) and the **material tiers** (which affect the duration). The material tiers are also
saved from the link.

---

## 5. Adding consu from the built-in database

The site ships with a **database** of commonly used consu (Raid, Prof, Annihilation…), checked against WynnBuilder.

**On your first visit**, the **Default** profile already contains all of these consu, ready to use (ingredient positions are filled in too).
If you delete every profile, the recreated Default profile gets them again. Profiles made with **＋ New profile** start empty;
to add ready-made consu to them, follow the steps below. People who used the site before keep their data; nothing is inserted.

1. Click **+ Add → Consu from the built-in database** (an empty profile also shows this button in the middle of the page).
2. Search by name / effect / ingredient, or pick a category in the box next to the search.
3. Tick the consu you want. **Select all** ticks every consu currently shown (by the search and category).
4. Click **Add n consu**. They are copied into the **open profile** with their category, material tiers and hash.

- Consu that are **100% identical** to one already in the profile show **✓ Already saved** and cannot be selected,
  so opening it again never creates duplicates.
- The database is **read-only**: consu you add are saved **only in your browser**. Editing or deleting them later
  does not change the site's database, and nobody else sees your data.

---

## 6. Adding, editing and deleting manually

- **Add:** click **+ Add → Enter manually**, choose the type (the materials follow the type) and a
  [category](#category), then fill in:
  - **Materials:** click a star to set each material's tier.
  - **Ingredients:** amount and name. Click **+ Ingredient** to add a row, **✕** to remove one.
  - **Ingredient positions:** 6 slots in 3 rows × 2 columns as on the Crafter page (Ing 1 left, Ing 2 right…); pick an ingredient
    from the list for each slot. **Fill from the ingredient list** fills them in order so you can rearrange; **Clear positions** removes them.
    Positions are only saved when names and amounts match the ingredient list (the site warns you right away otherwise).
    Consu added from a link, or an image with a matching hash, get their **positions filled automatically**; older consu with a hash
    (including those from the database) are filled when the site opens. Only names and positions are stored, not effectiveness %.
  - **Effects:** stat name, min, max. For percentage stats add `%` at the end of the name,
    e.g. `Fire Damage %` with min `20` and max `25`. The card shows **20% … 25%**.
  - **Duration** is in **seconds** (`810-816`) or **minutes:seconds** (`13:30-13:36`). The card shows **13:30–13:36**.
  - The name cannot be empty and ingredient amounts must be 1 or more; if min is larger than max the site swaps them.
  - If you typed something and press **Cancel** / **Esc**, the site asks before discarding your changes.
- **Edit:** click ✏️ on the card.
- **Delete:** click 🗑️ on the card, then confirm.

Every change is **saved automatically** in the browser straight away.

<a id="duplicates"></a>
**Duplicate check:** the site only blocks a consu that is **100% identical** to one already in the profile, meaning
everything is the same: type, **category**, **material tiers**, **ingredients**, **all effects** (stat name, min, max),
**duration**, **charges** and **level**. Name, note and hash do not count. When it is blocked, a **Duplicate consumable**
message names the existing consu and its category, and the form stays open so you can change it.

A difference in just **one** of those is enough to add it, with an ℹ️ line saying what differs:

| Example: Def/Agi 1✫ · 1✫ already in 📂 Uncategorized | Result |
|---|---|
| Add the exact same Def/Agi, 1✫ · 1✫, in Uncategorized | ❌ 100% identical, not added |
| Add Def/Agi 3✫ · 2✫ (different material tiers) | ✅ Added · ℹ️ *different: material tiers, duration* |
| Add Def/Agi 1✫ · 1✫ to 💀 Raid | ✅ Added · ℹ️ *different: category* |
| Paste 2 identical links in the same batch | The second is locked: *100% identical to … above* |

- Food, Potion and Scroll are always different from each other.
- **Editing** a consu: only blocked if, after the edit, it is 100% identical to another consu. Changing the note,
  name… saves normally.
- Consu without any effects are not checked.

---

## 7. Material totals with Craft

Click **Craft** in the top bar to open the dialog. Each profile has its own Craft list.

### Sorting

The **↕ Sort** box in the Craft dialog header applies to **both columns** and the **copied list**:

| Option | Order |
|---|---|
| **Scroll → Potion → Food** (default) | By type; within a type, the order they were added |
| **Food → Potion → Scroll** | The reverse |
| **Order added** | As before: consu added first come first |
| **Name A → Z** | By name |

Your choice is remembered next time.

### Choosing consu (left column)

- Click **←** in the column title to **hide** this column once you are done choosing (the Selected column takes the full width);
  click **→** to show it again. Your choice is remembered.
- Each row shows: name · 🧩 ingredients · 📦 materials · ⏱ duration · 🔋 charges.
- **Click a row** to add 1 craft. Click again to add more. The box on the right of the row shows the count (e.g. `×7`).
- Type in **🔍 Search consu** to filter by name, ingredient or category name, then press **Enter** to add the first result.
- The **category** box right next to the search box: 🗂️ All · 💀 Raid · ⛏️ Prof · 🔥 Annihilation · 📂 Uncategorized,
  with the number of consu in each. It works together with the search (e.g. pick 💀 Raid and type `beak`).
  While filtering, the box has the category's colour as its border. It goes back to **All** every time you open Craft.
- On the main page, the **+ Craft** button (gold outline) on each card also adds 1 craft.

### Selected (right column)

- **Hover** over a selected consu (keyboard: Tab to it) to see its **effects** and **recipe for 1 craft**
  (materials with tiers, ingredients, hash). The panel does not show the category; with Speed on, the materials are reduced too.
- **Click the consu** (not the −, + or ✕ buttons or the number box; on a phone: tap; keyboard: Enter) to open the **Recipe** dialog:
  Crafting Materials with tiers and the **6 ingredient slots in their exact positions** as on the WynnBuilder Crafter page
  (3 rows × 2 columns: Ing 1 left, Ing 2 right…; empty slots show —), effects, the hash (click to copy the WynnBuilder link) and an **Open in WynnBuilder** button.
  Some recipes only give the right effects with each ingredient in the right slot, so follow this layout when crafting in game.
- **− / number / +**: change the number of crafts. You can also type the number directly.
- **Charges you get**, for example:

  > **21** charges
  > 7 potion × 3

  means crafting 7 potions with 3 charges each, 21 uses in total.
- **✕**: remove the consu from the list.

### Totals

- The **Materials** and **Ingredients** of every selected consu, added up.
- Materials are **split by star tier**: e.g. `Mahseer Oil [1✫]` and `Mahseer Oil [3✫]` are separate lines.
- From 64 upwards amounts are shown in **stacks** (1stx = 64), with the raw number in small print below:

  | Total | Shown as |
  |---|---|
  | 49 | **49** |
  | 84 | <kbd>1stx</kbd> + **20** |
  | 128 | <kbd>2stx</kbd> |
  | 133 | <kbd>2stx</kbd> + **5** |

- The last line is the **total charges** you get, e.g. **27** charges.

<a id="speed"></a>
### Speed

The **Speed** button is at the top of the Craft dialog (gold outline when off, filled gold when on). When it is on, materials are halved and
**rounded down** (14 becomes 7, 7 becomes 3). Ingredients are **not** halved.

### Bottom buttons

- **📋 Copy list**: copies the list as text to paste into Discord or your notes, for example:
  ```
  Craft
  - Def/Agi ×7 → 21 charges

  Materials:
  - 1stx34 Heather Grains [★☆☆] (98)
  - 49 Mahseer Oil [★☆☆]

  Ingredients:
  - 35 Rock-Hard Beak
  - 7 Oddly Untouched Marshmallow

  Total: 21 charges
  ```
- **🗑 Clear all**: empties the list.
- **↩ Previous craft** (bottom left): loads your most recent craft list again.
  - The list (and the Speed state) is saved every time you click **📋 Copy list** or **🗑 Clear all**.
    Each profile keeps **1** most recent craft, and it survives closing the site.
  - Hover the button to see what it contains, e.g. *Previous craft (10/12 17:50): Def/Agi ×2, MR/WS ×1*.
  - If the current list is not empty, the site **asks before replacing it**. The replaced list becomes the
    "previous craft", so clicking again switches back.
  - Cleared the list by accident? The empty "Selected" area shows a **↩ Previous craft** button to get it back.
  - Consu that have since been deleted from the profile are skipped, with a notice.

---

## 8. Profiles, backup and import

### Profiles

Each **profile** is a named set of consu, e.g. `Default`, `Warrior build`, `Mage build`.
The default profile (created on your first visit, **pre-filled with the database consu**, see [section 5](#5-adding-consu-from-the-built-in-database))
is shown as `Default` in English and `Mặc định` in Vietnamese. Deleting every profile recreates it pre-filled, as on the first visit.

- **Choose a profile:** use the 👤 box in the profile bar.
- **＋ New profile:** enter a name; the new profile starts empty. The name must not match an existing profile (case-insensitive).
- **✏️ Rename** / **🗑️ Delete:** apply to the open profile.
  ⚠️ Deleting a profile also deletes all its consu, so **⬇ Export profile** first if you want to keep them.

### Where is the data?

All profiles and consu are stored **in the browser** you are using (localStorage):
- No account, nothing is sent to a server.
- **But** another computer, another browser, a private window or clearing your browsing data will not show them.
  So **💾 Back up all** regularly.

### Footer buttons

| Button | What it does | File created |
|---|---|---|
| ⬇ **Export profile** | Saves the open profile to a file | `profile-name.json` |
| 💾 **Back up all** | Saves every profile to 1 file | `wynn-consu-backup-<date>.json` |
| ⬆ **Import JSON** | Loads consu from a file into the site | |

**How ⬆ Import JSON handles files:**

| File | Result |
|---|---|
| A profile file (from ⬇ Export profile) | Merged into the profile with the **same name**, or a **new profile** is created |
| A backup file (from 💾 Back up all) | Each profile in the file is handled as above |
| A file with just a list of consu `[ … ]` | Merged into the **open profile** |
| `data.js` from the old version of the site | Merged into the **open profile** |

When merging, consu that are **100% identical** to one you already have are skipped (the toast shows how many), and everything else is **added**.
The site **never overwrites** your existing consu, even when the names match.
Profile names are compared case-insensitively (`warrior build` = `Warrior build`); `Default` and `Mặc định` count as the same profile.

**Moving data to another computer:** click 💾 Back up all on the old one, send the file to the new one,
then click ⬆ Import JSON there.

---

## 9. FAQ

**"Paste a screenshot" says "Could not read the clipboard"?**
The browser blocked access. Click the site settings icon at the start of the address bar and allow **Clipboard**,
or press **Ctrl + V** instead of using the menu.

**It says "There is no image in the clipboard"?**
You have not copied an image yet. Capture with **Win + Shift + S** (it goes straight to the clipboard), or open the
image and copy it.

**Reading the image is slow, or the text reader fails to load?**
The first time, the site needs an internet connection to download the text reader. Check your connection and try
again. It is faster after that.

**Ingredients are read wrongly or cut off?**
Capture the **whole page**, including the Recipe Stats panel, and do not zoom the browser out too far (100% is best).
Fix wrong names in the form before saving. The more reliable way is **+ Add → From a WynnBuilder link**
([section 4](#4-adding-consu-from-a-wynnbuilder-link)).

**A link says "Ingredient #… is not in the data"?**
The game has added a new ingredient that the site's data does not have yet. The site maintainer runs
`npm run update-crafter` and pushes it to GitHub ([section 10](#10-for-developers)).

**A consu I added has disappeared?**
Check that you have the **right profile** open. If it is still missing, you may have changed browsers, used a
private window or cleared your browsing data. In that case ⬆ Import your latest backup file.

**Vietnamese text looks misaligned or uses mixed fonts?**
The site uses the **Be Vietnam Pro** font (designed for Vietnamese) from Google Fonts. If Google Fonts is blocked
on your network, your device's font is used instead. Reload the page (Ctrl + F5) once you are online.

**Used the old version of the site (before profiles)?**
The first time you open the new version, your old consu and Craft list are moved into the `Default` profile
automatically.

---

## 10. For developers

The site is built with **React + TypeScript** and bundled with **Vite**. Image reading uses **Tesseract.js**.
The ingredient / recipe data used for links comes from [WynnBuilder](https://github.com/wynnbuilder/wynnbuilder.github.io).
Every code file starts with a short comment summarising what it does (in Vietnamese).

### Running locally

Install [Node.js](https://nodejs.org) (LTS). In the project folder:

```bash
npm install      # install dependencies (once)
npm run dev      # run a dev server, open the address shown in the terminal (usually http://localhost:5173)
npm run build    # type-check with TypeScript + bundle into dist/
npm run lint     # check for code problems
```

### Deploying to GitHub Pages

1. Push the code to the `main` branch.
2. On GitHub: **Settings → Pages → Build and deployment → Source**, choose **GitHub Actions** (once).
3. On every push, the `.github/workflows/deploy.yml` workflow builds and deploys the site. Follow it in the **Actions** tab.

### Folder structure

```
public/
  wynncraft-logo.png     Wynncraft logo in the top bar
  favicon.svg            Browser tab icon
  ocr-example.png        Example image in the "What makes a good image?" guide
src/
  config.ts              Easy-to-change settings: Speed, stack size, consu types, MATERIALS, CATEGORIES, safety limits, element colours
  types.ts               Data types: Consu, Profile, …
  data/ingredients.json  Where ingredients drop (name, source, wiki) — edit / add here
  data/crafter.json      Food/Potion/Scroll ingredients + recipes for reading links (generated by npm run update-crafter, do not edit)
  data/library.json      Built-in consu database (same format as an ⬇ Export profile file), read-only; also the content of the Default profile on a first visit
  lib/
    format.ts            Time, stack and id formatting…
    storage.ts           localStorage read/write, JSON import, migration from the old version
    craft.ts             Material totals, the copied text
    filter.ts            Search, effect filter, sorting (shared by the main page, Craft and the database)
    ingredients.ts       Drop-location lookup by ingredient name
    duplicate.ts         100%-identical check and same-effects lookup (reports what differs)
    ocr.ts               Reading WynnBuilder screenshots + validation, progress, material tier cross-check (hash + star colours)
    starTiers.ts         Reading material tiers from the [✫✫✫] star colours in an image
    wynnbuilder.ts       Decoding Crafter links / hashes, calculating effects, charges, duration
  hooks/
    useAppData.ts        All data + actions (profiles, consu, craft, import)
    useStored.ts         Remembers small values in localStorage (sort choice)
    useImageInput.ts     Paste / Ctrl+V / drag and drop → read the image
    useTheme.ts          Light / dark theme
  components/
    ConsuCard.tsx        Consu card
    EditorDialog.tsx     Add/edit form (also used to check data read from an image)
    LinkDialog.tsx       Add-from-WynnBuilder-links dialog (many links at once)
    ImageProgress.tsx    Progress bar while reading an image
    AddMenu.tsx          The + Add button and its menu of ways to add consu (with short how-tos)
    Popover.tsx          Shared floating panel for the + Add menu and Filter & sort
    FilterMenu.tsx       The Filter & sort button (effect filter, sort choice)
    LibraryDialog.tsx    Dialog for picking consu from the built-in database
    CategorySelect.tsx   Single-category picker with counts (Craft, database)
    Icons.tsx            Line icons (SVG) used in the + Add menu
    GameIcon.tsx         In-game icons for Food / Potion / Scroll and the 4 materials (images in src/assets/icons)
    ImageGuide.tsx       The "What makes a good image?" guide (example image public/ocr-example.png)
    ProfSections.tsx     Prof details: type → Gathering Speed / Gathering XP
    IngredientRow.tsx    Ingredient row on a card + drop-location popup on hover
    HoverTip.tsx         Row with an info panel on hover / tap (used for ingredients and Craft consu)
    ConsuTip.tsx         Content of the Craft consu panel: effects + recipe
    RecipeDialog.tsx     Recipe dialog: materials + the 6 ingredient slots in position
    CraftDialog.tsx      Craft dialog
    Bits.tsx             Small pieces: stars, star picker, stack amounts, element labels…
    Modal.tsx            Dialog frame
    DialogProvider.tsx   The site's confirm / name prompt dialogs (used via useDialog() in dialogContext.ts)
    Toast.tsx            Small notifications at the bottom of the screen
  i18n/
    vi.ts, en.ts         All text on the site in Vietnamese / English
    i18nContext.ts       The t() translation function + useI18n() hook
    I18nProvider.tsx     Remembers the chosen language
  App.tsx                Main page
  index.css              Styles (colours are in the :root block at the top)
scripts/
  update-crafter-data.mjs  Downloads the latest data from WynnBuilder → src/data/crafter.json
vite.config.ts           Vite config + the Content Security Policy added at build time
```

**Adding or changing text on the site:** edit `src/i18n/vi.ts`, then add the English text with the same key in
`src/i18n/en.ts` (a missing key makes `npm run build` fail). In code use `t('some.key')`, or with values
`t('toast.saved', { name })`. Keys ending in `_one` are the singular form, used when `n = 1`.

**Changing colours:** in `src/index.css`, the `:root` block is the dark theme and `:root[data-theme="light"]` is the
light theme.

**Adding an ingredient drop location:** add an entry to `src/data/ingredients.json`, for example
`{ "name": "Rock-Hard Beak", "source": "Mob drop from Harpies around \`264, 67, -4777\`", "wiki": "https://…" }`
(`wiki` is optional; coordinates inside backticks are shown as code; ⭐ Rare Mob, 🌐 World Event, 🗿 Boss Altar, 🕳️ Cave).

**Security:**
- The production build includes a **Content Security Policy** (added in `vite.config.ts`): only the site's own code,
  Tesseract from `cdn.jsdelivr.net` and Google Fonts are allowed; `eval`, plugins and form submissions are blocked.
  If you add a new external source (CDN, API…), add it to that list or the browser will block it.
- Safety limits in `CONFIG` (`src/config.ts`): images up to `maxImageMB` MB and `maxImagePixels` pixels,
  imports up to `maxImportMB` MB, up to `maxLinks` links per batch.
- Images are read only in the browser and never sent anywhere. Data only lives in the browser's localStorage.
- Imported files (JSON) are treated purely as data: every field is type-checked again and nothing is ever run as code.

**Updating the ingredient data for links** (when the game adds new ingredients): run `npm run update-crafter`
(needs internet, Node 18+), then commit `src/data/crafter.json`.

**Updating the built-in consu database:** build a profile containing exactly the consu you want, click **⬇ Export profile**,
copy the downloaded file over `src/data/library.json` and commit it. Users who already added consu are not affected.

**Adding / changing categories:** edit the `CATEGORIES` list in `src/config.ts` and the `CategoryId` type in
`src/types.ts`. The two Prof sections are in `PROF_KINDS`, and the type order inside Prof in `PROF_TYPE_ORDER`.
The automatic Prof thresholds are in `PROF_MIN` (`{ speed: 14, xp: 12 }`, compared with the effect's minimum).

**Quick tweaks in `src/config.ts`:** `speedFactor` (how much Speed keeps), `round` (`Math.floor` rounds down,
`Math.ceil` rounds up), `stackSize` (items per stack), `MATERIALS` (the fixed materials of each type).
