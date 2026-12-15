# Site photos: what to get and where to put it

Every photo on the site has a **slot**: a fixed file name in this folder
(`public/images/`). Until a slot has a file, the site shows a coloured
placeholder labelled `PHOTO · …` with the subject it expects.

**To add a photo**

1. Save it with the **exact file name** below, in the listed folder
   (lowercase). `.jpg`, `.jpeg`, `.png`, `.webp` and `.avif` all work.
2. Restart `pnpm dev` (or redeploy). The site picks it up automatically.

**Quality**

- Upload the best version you have: **2000–3000 px on the long edge, under 5 MB**.
  The site resizes and converts every photo to modern formats itself.
- Many photos are cropped to fit different shapes on phones and desktops. Keep the
  main subject **near the centre** with some space around it.
- Only use photos you own or have a licence for. Record any stock or partner
  photos in `CREDITS.md`.

**74 photos and 9 logos in total** (plus 6 optional, not currently shown). Tick them off as you go.

---

## 1. Home page hero — `hero/` (5 photos)

The arched airplane window at the top of the home page. The photos cross-fade every
5 seconds, and on scroll the window opens up to **full screen**, so these must look
great large. Think "the view from a window seat".

**Landscape, at least 2400 px wide.** Phones crop the middle as a tall portrait: keep the subject centred.

| File | Subject |
|---|---|
| `hero/1.jpg` | Sigiriya Lion Rock from the air (drone) |
| `hero/2.jpg` | South coast: waves and palm trees |
| `hero/3.jpg` | Tea estates in mist, hill country (high viewpoint) |
| `hero/4.jpg` | Kandy Lake at sunset |
| `hero/5.jpg` | Gregory Lake, Nuwara Eliya |

## 2. Tours — `tours/<tour>/1.jpg` … `5.jpg` (25 photos)

Shown on each **tour page as the full-screen hero gallery** (cross-fading, with
thumbnails). **Photo 1** is also the tour's card picture on the home page
(Featured tours), the Tours list, and the "More journeys" cards on other tour pages.
Each photo shows a place the tour actually visits.

**Landscape, at least 2400 px wide.** The tour title sits bottom-left, so avoid key detail there.

| Folder | 1 (card photo) | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| `tours/classic-cultural/` | Sigiriya Lion Rock at sunrise | Dambulla Cave Temple | Temple of the Tooth, Kandy | Nine Arch Bridge with the blue train, Ella | Leopard in Yala |
| `tours/scenic-escapes/` | Tea estates in mist, Nuwara Eliya | Kandy Lake and the city | Gregory Lake, Nuwara Eliya | Galle Fort lighthouse | Palm-fringed beach, south coast |
| `tours/sri-ramayana/` | Seetha Amman Temple, Nuwara Eliya | Koneswaram Temple, Trincomalee | Ravana Falls, Ella | Munneswaram Temple, Chilaw | Kelaniya Raja Maha Vihara |
| `tours/nature/` | Elephants at Udawalawe | Pigeon Island reef, Trincomalee | Gal Oya lake and boat safari | Bambarakanda Falls | Sinharaja rainforest |
| `tours/north-to-south/` | Nallur Kandaswamy Kovil, Jaffna | Ruwanweliseya, Anuradhapura | Sigiriya Lion Rock | Ella train through tea country | Galle Fort ramparts at dusk |

## 3. Trips abroad — `destinations/<name>.jpg` (5 photos)

Shown on the home page in **Featured tours → "Travelling from Sri Lanka"** (the
boarding-pass cards) and in the **globe section** card for each destination.

**Landscape, about 3:2, at least 1600 px wide.**

| File | Subject |
|---|---|
| `destinations/maldives.jpg` | Overwater villas and lagoon |
| `destinations/india.jpg` | Rajasthan fort / Jaipur (or the Taj Mahal) |
| `destinations/dubai.jpg` | Desert dunes at dusk (or the skyline) |
| `destinations/thailand.jpg` | Longtail boats, Phi Phi / Andaman coast |
| `destinations/singapore.jpg` | Gardens by the Bay at night |

> **Optional, not shown yet:** `destinations/cultural-triangle`, `hill-country`,
> `south-coast`, `east-coast`, `north`, `wildlife-parks`. These Sri Lanka region
> slots exist in the content but no page displays them at the moment. Skip them.

## 4. "Travel differently" — `experiences/<name>.jpg` (6 photos)

The photo mosaic on the home page. The highlighted tile changes as visitors hover
or tap the list. The first tile (safaris) is large; the others are small.

**Square-ish or landscape, at least 1600 px wide.** Tiles crop to fit: keep the subject centred.

| File | Subject |
|---|---|
| `experiences/safaris.jpg` | Leopard or elephants in Yala (big tile) |
| `experiences/train-rides.jpg` | Train on the Nine Arch Bridge / hill-country train |
| `experiences/cultural-villages.jpg` | Village life, Habarana (cooking, bullock cart, lake canoe) |
| `experiences/whale-watching.jpg` | Blue whale fluke, Mirissa |
| `experiences/tea-country.jpg` | Tea estate in mist / tea pluckers |
| `experiences/temples.jpg` | Temple of the Tooth or Dambulla Cave Temple |

## 5. Gallery "From the window seat" — `gallery/1.jpg` … `8.jpg` (8 photos)

Polaroid-style photos on the home page, each with a handwritten caption.
**Each slot has its own shape:** crop to it, or keep the subject centred.

| File | Caption on the polaroid | Shape |
|---|---|---|
| `gallery/1.jpg` | Sigiriya, Lion Rock (from the water gardens) | portrait 4:5 |
| `gallery/2.jpg` | Nine Arch Bridge | square 1:1 |
| `gallery/3.jpg` | Stilt fishermen | portrait 3:4 |
| `gallery/4.jpg` | Yala, at last! (leopard) | landscape 5:4 |
| `gallery/5.jpg` | Galle Fort walls | square 1:1 |
| `gallery/6.jpg` | Tea country mist | portrait 4:5 |
| `gallery/7.jpg` | Ruwanweliseya (stupa, Anuradhapura) | landscape 5:4 |
| `gallery/8.jpg` | South coast, from above | portrait 3:4 |

## 6. Travel stories — `stories/1.jpg` … `4.jpg` (4 photos)

The photo beside each review in the home page's "Travel stories" carousel.
**Use real guests' photos only, with their permission**, and make sure each photo matches its review.
**Portrait or square, at least 1000 px.**

| File | Review by |
|---|---|
| `stories/1.jpg` | Sophie & Mark Ellison |
| `stories/2.jpg` | Aarav Mehta |
| `stories/3.jpg` | Lena Fischer |
| `stories/4.jpg` | Hiroshi & Mei Tanaka |

> These reviews are sample content from the design. Replace the reviews and photos together with real ones.

## 7. Hotels — `hotels/<class>-<n>.jpg` (9 photos)

The "Where you'll stay" cards on every tour page. Visitors switch between Comfort,
Superior and Luxury; each class shows three cards. **Landscape, at least 1200 px wide.**
Use photos of the hotels you actually book (with the hotel's permission) or representative rooms/pools.

| Class | Files |
|---|---|
| Comfort (3★) | `hotels/comfort-1.jpg` `hotels/comfort-2.jpg` `hotels/comfort-3.jpg` |
| Superior (4★) | `hotels/superior-1.jpg` `hotels/superior-2.jpg` `hotels/superior-3.jpg` |
| Luxury (5★) | `hotels/luxury-1.jpg` `hotels/luxury-2.jpg` `hotels/luxury-3.jpg` |

## 8. Plan Your Trip — `plan/<name>.jpg` (4 photos)

The destination cards on the first step of the trip planner (`/plan-your-trip`).
Small, wide cards: **landscape, at least 1000 px wide.**

| File | Subject |
|---|---|
| `plan/sri-lanka.jpg` | Sigiriya (or any iconic Sri Lanka view) |
| `plan/maldives.jpg` | Maldives lagoon |
| `plan/india.jpg` | Jaipur / Rajasthan |
| `plan/other.jpg` | Something "anywhere in the world": a plane wing, a passport, a globe |

## 9. About page — `about/` (3 photos)

| File | Where | Subject | Shape |
|---|---|---|---|
| `about/passport.jpg` | Hero, the photo on the "passport" card | Your team together, or a friendly team portrait | portrait 3:4, at least 900 px wide |
| `about/story.jpg` | "Our story" section | The team at work in the office, or with travellers | landscape 4:3, at least 1600 px wide |
| `about/office.jpg` | "Visit us" card | The Kurunegala office: entrance or reception | landscape, at least 1400 px wide |

## 10. Greenway Group page — `group/` (1 photo + 9 logos)

| File | Where | Notes |
|---|---|---|
| `group/chairman.jpg` | Chairman's message | Dr. Santha Jayasundara. Portrait 4:5, at least 900 px wide |

**Company logos:** `group/logos/<name>.png`. Square, at least 400 × 400 px. A **transparent or white background** works best (logos sit on a white tile). Until a logo is added, the company's initials are shown. Used on /group (hero wall, company cards, background pattern) and the "Greenway Group" strip on /about.

| File | Company |
|---|---|
| `group/logos/agencies.png` | Greenway Agencies |
| `group/logos/lands.png` | Greenway Lands |
| `group/logos/unique.png` | Unique International College |
| `group/logos/technical.png` | Greenway Technical College |
| `group/logos/language-school.png` | Greenway Language Training School |
| `group/logos/grandhome.png` | Greenway Grand Home |
| `group/logos/manasa.png` | Manasa Magazine |
| `group/logos/visa.png` | Greenway Visa Center |
| `group/logos/world-tours.png` | Greenway World Tours |

## 11. Social sharing — `og/default.jpg` (1 photo)

The preview picture when someone shares the site on WhatsApp, Facebook, LinkedIn and similar.
**Exactly 1200 × 630 px.** Until you add it, the site generates a branded text preview automatically.

---

### Optional: video clips

Short silent loops can replace some photos. See `public/videos/README.md`.
