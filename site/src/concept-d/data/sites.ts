// Solstice-aligned ancient and sacred sites. Source: research brief 01
// (thread storage research/01-sites-and-cities.md, compiled 2026-12-14).
// Confidence follows the brief: established / debated / weak.
export type Confidence = "established" | "debated" | "weak";
export type SunEvent = "dec-rise" | "dec-set" | "jun-rise" | "jun-set" | "axis" | "both" | "noon" | "ritual";

export type Site = {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
  event: SunEvent;
  what: string; // what aligns
  date: string;
  effect: string;
  conf: Confidence;
  note?: string;
  src: string[];
};

export const EVENT_LABEL: Record<SunEvent, string> = {
  "dec-rise": "December solstice sunrise",
  "dec-set": "December solstice sunset",
  "jun-rise": "June solstice sunrise",
  "jun-set": "June solstice sunset",
  axis: "Solstice axis (June sunrise ↔ December sunset)",
  both: "Both solstices",
  noon: "Solstice noon shadow",
  ritual: "Solstice ritual",
};

export const SITES: Site[] = [
  { id: "newgrange", name: "Newgrange (Brú na Bóinne)", country: "Ireland", lat: 53.694, lon: -6.475, event: "dec-rise", what: "Passage and “roof-box”", date: "c. 3200 BC",
    effect: "For about 17 minutes after sunrise around 21 December, a beam enters the roof-box and runs up a 19 m passage to light the chamber floor. Places inside go by lottery.",
    conf: "established", src: ["https://www.gov.ie/en/office-of-public-works/press-releases/minister-moran-congratulates-the-newgrange-winter-solstice-lottery-winners-for-2019"] },
  { id: "dowth", name: "Dowth South", country: "Ireland", lat: 53.703, lon: -6.45, event: "dec-set", what: "Passage tomb", date: "c. 3000 BC",
    effect: "Newgrange's counterpart 2 km away: the low midwinter afternoon sun runs along the passage and lights stones in the chamber for about two hours.",
    conf: "established", note: "Widely accepted, less studied than Newgrange.", src: ["https://www.knowth.com/dowth.htm"] },
  { id: "maeshowe", name: "Maeshowe, Orkney", country: "Scotland", lat: 58.997, lon: -3.188, event: "dec-set", what: "10 m entrance passage", date: "c. 2800 BC",
    effect: "For about three weeks either side of midwinter, the setting sun shines straight down the passage onto the chamber's back wall.",
    conf: "established", src: ["https://www.historicenvironment.scot/visit/all/maeshowe-chambered-cairn/"] },
  { id: "clava", name: "Clava Cairns", country: "Scotland", lat: 57.474, lon: -4.074, event: "dec-set", what: "Two SW-facing passage graves", date: "c. 2000 BC",
    effect: "Both passages point at the midwinter sunset, so the last light of the shortest day reaches into the chambers.",
    conf: "established", src: ["https://www.cambridge.org/core/journals/cambridge-archaeological-journal/article/abs/illuminating-the-monuments-observation-and-speculation-on-the-structure-and-function-of-the-cairns-at-balnuaran-of-clava/746C5D3A813849231B8793703C07EAE4"] },
  { id: "stonehenge", name: "Stonehenge", country: "England", lat: 51.179, lon: -1.826, event: "axis", what: "Main axis and the Avenue", date: "c. 3000–2000 BC",
    effect: "The axis lines up with the midsummer sunrise one way and the midwinter sunset the other. Pig teeth from nearby Durrington Walls show slaughter at midwinter, evidence of winter feasting.",
    conf: "established", note: "Which end mattered more is debated.", src: ["https://www.english-heritage.org.uk/visit/places/stonehenge/things-to-do/stone-circle/celestial-stonehenge/", "https://www.english-heritage.org.uk/visit/inspire-me/blog/blog-posts/stonehenge-midwinter-feasts/"] },
  { id: "bryn-celli-ddu", name: "Bryn Celli Ddu, Anglesey", country: "Wales", lat: 53.208, lon: -4.236, event: "jun-rise", what: "Passage tomb", date: "c. 3000 BC",
    effect: "Around midsummer the rising sun sends a shaft of light down the passage into the chamber.",
    conf: "established", src: ["https://cadw.gov.wales/visit/places-to-visit/bryn-celli-ddu-burial-chamber"] },
  { id: "drombeg", name: "Drombeg stone circle, Co. Cork", country: "Ireland", lat: 51.565, lon: -9.087, event: "dec-set", what: "Axial stone circle", date: "c. 1100–800 BC",
    effect: "From between the portal stones, the midwinter sun sets in a notch on the far hillside directly over the recumbent stone. Locals gather there every 21 December.",
    conf: "established", src: ["https://archaeology.ie/node/389"] },
  { id: "gavrinis", name: "Gavrinis, Morbihan", country: "France", lat: 47.572, lon: -2.898, event: "dec-rise", what: "Decorated passage tomb", date: "c. 4200 BC",
    effect: "The passage opens toward the midwinter sunrise; rising light reaches the foot of the passage wall before the lintel blocks it.",
    conf: "debated", note: "Quoted bearings disagree; a lunar reading competes.", src: ["https://archeologie.culture.gouv.fr/megalithes/en/internal-architecture"] },
  { id: "goseck", name: "Goseck circle", country: "Germany", lat: 51.198, lon: 11.865, event: "both", what: "Two southern gates in a ring ditch", date: "c. 4900 BC",
    effect: "From the centre, the midwinter sun rises through the SE gate and sets through the SW gate: one of the oldest known solstice-marking enclosures.",
    conf: "established", note: "“Solar observatory” is a debated label.", src: ["https://www.emuseum-himmelswege.de/en/dig-deeper/the-goseck-site/features"] },
  { id: "nebra", name: "Mittelberg (Nebra sky disc find-spot)", country: "Germany", lat: 51.284, lon: 11.519, event: "jun-set", what: "Hilltop sightline", date: "c. 1800–1600 BC",
    effect: "From the hill, the midsummer sun sets behind the Brocken 80 km away. The disc's gold horizon arcs each span about 82°, the swing of the sunset point between the solstices at 51°N.",
    conf: "debated", note: "The sightline exists; its role is debated.", src: ["https://www.himmelsscheibe-erleben.de/en/arche-nebra/verweilen/fundort-himmelsscheibe"] },
  { id: "pommelte", name: "Pömmelte ring sanctuary", country: "Germany", lat: 52.0, lon: 11.8, event: "axis", what: "Facing NE/SW openings", date: "c. 2300 BC",
    effect: "The museum says two openings reference the June sunrise and December sunset; others read the gates as cross-quarter markers.",
    conf: "debated", src: ["https://www.emuseum-himmelswege.de/en/dig-deeper/the-poemmelte-site/features-finds"] },
  { id: "hagar-qim", name: "Ħaġar Qim", country: "Malta", lat: 35.827, lon: 14.442, event: "jun-rise", what: "Elliptical hole in a chamber wall", date: "c. 3600–3200 BC",
    effect: "At sunrise on the longest day a disc of light passes through a hole cut in the wall and falls on a slab inside.",
    conf: "established", note: "Effect observable; intent untested.", src: ["https://heritagemalta.mt/news/summer-solstice-at-hagar-qim-park/"] },
  { id: "karnak", name: "Karnak, Temple of Amun-Ra", country: "Egypt", lat: 25.719, lon: 32.657, event: "dec-rise", what: "Main temple axis", date: "from c. 1950 BC",
    effect: "The long axis points toward the midwinter sunrise over the eastern desert; a small solar chapel on the axis receives the first light.",
    conf: "established", note: "Lockyer (1894) read it the other way.", src: ["https://adsabs.harvard.edu/pdf/2011IAUS..260...74B"] },
  { id: "petra", name: "Ad-Deir (“the Monastery”), Petra", country: "Jordan", lat: 30.337, lon: 35.433, event: "dec-set", what: "Façade door and inner podium", date: "1st century AD",
    effect: "Around midwinter the setting sun enters the door and lights the sacred podium where the god's emblem stood.",
    conf: "debated", note: "One peer-reviewed team (Belmonte et al. 2013).", src: ["https://arxiv.org/pdf/1209.1540"] },
  { id: "kaaba", name: "The Kaʿba, Mecca", country: "Saudi Arabia", lat: 21.423, lon: 39.826, event: "axis", what: "Minor axis of the building", date: "pre-Islamic origin",
    effect: "The short walls face the midsummer sunrise and midwinter sunset; the long axis faces the rising of the star Canopus. Medieval Arabic texts describe this.",
    conf: "established", note: "Pre-Islamic intent uncertain.", src: ["https://muslimheritage.com/sacred-geography/"] },
  { id: "rujm", name: "Rujm el-Hiri (Gilgal Refaim)", country: "Golan Heights", lat: 32.909, lon: 35.801, event: "jun-rise", what: "NE entrance", date: "c. 3000 BC",
    effect: "A June-sunrise alignment was proposed in 1998; later studies dispute any astronomical function.",
    conf: "debated", note: "Leaning weak.", src: ["https://en.wikipedia.org/wiki/Rujm_el-Hiri"] },
  { id: "nabta", name: "Nabta Playa “calendar circle”", country: "Egypt", lat: 22.51, lon: 30.73, event: "jun-rise", what: "Sightline through paired “gates”", date: "c. 5000–4500 BC",
    effect: "Linked to the arrival of the summer rains; critics say the gaps are too wide for precise calendar work.",
    conf: "debated", src: ["https://www.nature.com/nature/journal/v392/n6675/full/392488a0.html"] },
  { id: "dholavira", name: "Dholavira", country: "India", lat: 23.887, lon: 70.213, event: "both", what: "Claimed shadow markers in two rooms", date: "c. 2500 BC",
    effect: "A single study proposes wall shadows that just touch the entrance on the solstices.",
    conf: "weak", src: ["https://arxiv.org/abs/1310.6474"] },
  { id: "taosi", name: "Taosi", country: "China", lat: 35.88, lon: 111.5, event: "both", what: "Slots in a rammed-earth arc", date: "c. 2100 BC",
    effect: "Seen from a central point, the sun rises in the end slots at the June and December solstices.",
    conf: "debated", note: "Taken seriously; framed as a question.", src: ["https://link.springer.com/doi/10.1007/s11433-009-0017-1"] },
  { id: "gaocheng", name: "Gaocheng Observatory", country: "China", lat: 34.4, lon: 113.14, event: "noon", what: "Giant gnomon over a 31 m stone scale", date: "1276–79",
    effect: "Built to measure the solstice noon shadow; it fed the Shoushi calendar of 1281, with a year of 365.2425 days.",
    conf: "established", src: ["https://whc.unesco.org/document/152306"] },
  { id: "temple-of-heaven", name: "Temple of Heaven", country: "China", lat: 39.882, lon: 116.407, event: "ritual", what: "Circular Mound Altar", date: "from 1530",
    effect: "Before dawn on the winter solstice the emperor sacrificed to Heaven here. The layout is north–south, not solstitial: the solstice was in the rite.",
    conf: "established", src: ["https://whc.unesco.org/en/list/881/"] },
  { id: "seokguram", name: "Seokguram Grotto", country: "South Korea", lat: 35.795, lon: 129.349, event: "dec-rise", what: "Buddha facing ESE", date: "AD 751–774",
    effect: "Popular writing says the Buddha faces the midwinter sunrise; no measured study was found.",
    conf: "weak", src: ["https://en.wikipedia.org/wiki/Seokguram"] },
  { id: "kanayama", name: "Kanayama Megaliths", country: "Japan", lat: 35.7, lon: 137.2, event: "both", what: "Stone “chamber”", date: "unclear",
    effect: "Claimed solstice and equinox light; Japan's own tourism text says conclusive proof is yet to be established.",
    conf: "weak", src: ["https://www.mlit.go.jp/tagengo-db/R1-01160.html"] },
  { id: "wurdi-youang", name: "Wurdi Youang", country: "Australia", lat: -37.9, lon: 144.4, event: "both", what: "Aboriginal stone arrangement", date: "undated",
    effect: "The straight sides of the egg-shaped ring point to the solstice sunsets; three stones mark the equinox sunset. Statistical tests make chance unlikely.",
    conf: "debated", note: "Strong case.", src: ["https://arxiv.org/pdf/1210.7000"] },
  { id: "haamonga", name: "Haʻamonga ʻa Maui", country: "Tonga", lat: -21.13, lon: -175.05, event: "both", what: "Notches on a trilithon lintel", date: "c. 13th century",
    effect: "In 1967 the king proposed that the notches mark the solstice sunrises; sceptics note the mark is only about 10 cm long.",
    conf: "weak", src: ["https://en.wikipedia.org/wiki/Ha%CA%BBamonga_%CA%BBa_Maui"] },
  { id: "chankillo", name: "Chankillo (Thirteen Towers)", country: "Peru", lat: -9.56, lon: -78.23, event: "both", what: "13 towers on a ridge", date: "c. 300 BC",
    effect: "The sun rises and sets along a row of 13 towers that spans its whole annual range, June at one end, December at the other: a calendar accurate to 2–3 days.",
    conf: "established", src: ["https://en.wikipedia.org/wiki/Chanquillo"] },
  { id: "torreon", name: "Torreón, Machu Picchu", country: "Peru", lat: -13.163, lon: -72.545, event: "jun-rise", what: "East window", date: "15th century",
    effect: "At June-solstice sunrise (winter in Cusco), light through the window falls parallel to the edge of a carved rock.",
    conf: "debated", src: ["https://science.gsfc.nasa.gov/attic/sunearthday.nasa.gov/2005/locations/machupichu.htm"] },
  { id: "fajada", name: "Fajada Butte “Sun Dagger”, Chaco Canyon", country: "USA", lat: 36.03, lon: -107.91, event: "both", what: "Light dagger on a spiral", date: "c. AD 1000",
    effect: "A dagger of light crosses a spiral at June-solstice noon, with markers at the winter solstice and equinoxes. The slabs shifted in 1989.",
    conf: "debated", src: ["https://www2.hao.ucar.edu/Education/SolarAstronomy/sun-dagger"] },
  { id: "cahokia", name: "Cahokia Woodhenge", country: "USA", lat: 38.66, lon: -90.06, event: "dec-rise", what: "Perimeter posts", date: "c. AD 1100",
    effect: "Identified from excavated postholes; the December sunrise rises over a perimeter post. The state site holds public solstice observances.",
    conf: "debated", src: ["https://cahokiamounds.org/events/winter-solstice-sunrise-observance-2/"] },
  { id: "serpent-mound", name: "Great Serpent Mound", country: "USA", lat: 39.025, lon: -83.43, event: "jun-set", what: "The serpent's head", date: "c. 300 BC or AD 1070",
    effect: "The head points toward the midsummer sunset; readings of the coils are contested.",
    conf: "debated", src: ["https://www.vaticanobservatory.org/sacred-space-astronomy/astronomy-in-art-and-architecture-serpent-mound-ohio/"] },
  { id: "bighorn", name: "Bighorn Medicine Wheel", country: "USA", lat: 44.826, lon: -107.92, event: "jun-rise", what: "Cairn pairs", date: "last 300–800 years",
    effect: "Cairn pairs mark the June-solstice sunrise and sunset; the site is still in Indigenous ceremonial use.",
    conf: "debated", src: ["https://solar-center.stanford.edu/AO/bighorn.html"] },
  { id: "uaxactun", name: "Uaxactún Group E", country: "Guatemala", lat: 17.39, lon: -89.63, event: "both", what: "Pyramid sightline to three temples", date: "from c. 1st century BC",
    effect: "From pyramid E-VII the sun rises behind the north and south temples at the solstices; the model for many Maya “E-Groups”.",
    conf: "debated", src: ["https://en.wikipedia.org/wiki/E-Group"] },
  { id: "teotihuacan-moon", name: "Pyramid of the Moon, Teotihuacan", country: "Mexico", lat: 19.7, lon: -98.84, event: "jun-rise", what: "Corners of the pyramid", date: "claim of 2024",
    effect: "INAH researchers argue its corners point to the June sunrise and December sunset; disputed, and the city's main grid uses non-solstice dates.",
    conf: "debated", src: ["https://www.livescience.com/archaeology/teotihuacans-pyramid-of-the-moon-is-aligned-with-the-solstice-sun-researchers-argue"] },
  { id: "aosta", name: "Augusta Praetoria (Aosta)", country: "Italy", lat: 45.74, lon: 7.32, event: "dec-rise", what: "Roman town grid", date: "25 BC",
    effect: "The colony's main axis is argued to face the December sunrise, honouring Augustus's emblem, Capricorn.",
    conf: "debated", note: "Peer-reviewed (Bertarione & Magli 2015). Turin's similar claim is weaker.", src: ["https://www.cambridge.org/core/journals/cambridge-archaeological-journal/article/augustus-power-from-the-stars-and-the-foundation-of-augusta-praetoria-salassorum/CC59A3822AA973096D2E8784CC922ABB"] },
  { id: "milton-keynes", name: "Midsummer Boulevard, Milton Keynes", country: "England", lat: 52.04, lon: -0.76, event: "jun-rise", what: "A 1970s new-town boulevard", date: "1970s",
    effect: "Designed so the midsummer sunrise shines along the boulevard; in practice the sun lines up about 40 minutes after it rises.",
    conf: "established", note: "Documented intent, imprecise result.", src: ["https://www.atlasobscura.com/places/midsummer-boulevard-light-pyramid"] },
];

/** Famous claims that are NOT solstice alignments (or are weak). */
export const NOT_SOLSTICE: { name: string; fact: string; src: string }[] = [
  { name: "Abu Simbel, Egypt", fact: "Sun lights the sanctuary on about 22 Feb and 22 Oct, not the solstice.", src: "https://english.ahram.org.eg/NewsContent/50/1201/461601/AlAhram-Weekly/Egypt/Palindromic-alignment-at-Abu-Simbel-.aspx" },
  { name: "Chichén Itzá, Mexico", fact: "The serpent of light is an equinox effect, and even that may not have been intended.", src: "https://iaps.zrc-sazu.si/sites/default/files/sprajcsol_chichen_dzibilchaltun_am149.pdf" },
  { name: "Angkor Wat, Cambodia", fact: "The famous sunrise over the central tower happens at the equinox.", src: "https://arxiv.org/pdf/1604.05674" },
  { name: "Mnajdra, Malta", fact: "The main doorway faces equinox sunrise; solstice effects are weakly studied.", src: "https://heritagemalta.mt/explore/hagar-qim-and-mnajdra-archaeological-park/" },
  { name: "Teotihuacan grid, Mexico", fact: "Points to sunsets around 29 Apr and 12/13 Aug, not the solstices.", src: "https://www.cambridge.org/core/journals/latin-american-antiquity/article/abs/astronomical-alignments-at-teotihuacan-mexico/470A79981CBE625747A875C336EFDFD7" },
  { name: "Göbekli Tepe, Türkiye", fact: "Solstice “calendar” readings are rejected by the excavators.", src: "https://www.dainst.blog/the-tepe-telegrams/2017/07/03/more-than-a-vulture-a-response-to-sweatman-and-tsikritsis/" },
  { name: "Manhattanhenge, New York", fact: "Sunsets down the grid in late May and mid-July; not a solstice event.", src: "https://www.amnh.org/research/hayden-planetarium/manhattanhenge" },
  { name: "Turin, Italy", fact: "“Founded on the winter solstice” is one author's hypothesis; the peer-reviewed result is for Aosta.", src: "https://arxiv.org/abs/1206.6062v1" },
];
