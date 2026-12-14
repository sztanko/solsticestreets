// Solstice traditions catalogue. Source: research brief 02
// (research/02-traditions-and-latitude.md, compiled 2026-12-14).
import type { Confidence } from "./sites";

export type Kind = "fire" | "light" | "monument" | "sky" | "return" | "modern";
export const KIND_LABEL: Record<Kind, string> = {
  fire: "Midsummer fires & feasts",
  light: "Midwinter light & family",
  monument: "Monument alignment",
  sky: "Stars, moon, zenith or sidereal",
  return: "Sun's return after polar night",
  modern: "Modern creation or revival",
};

export type Tradition = {
  name: string;
  people: string;
  countries: string[]; // matched against cities.json country names
  lat: number;
  month: "Jun" | "Dec" | "Both" | "Other";
  season: "summer" | "winter" | "both" | "other"; // local season
  kind: Kind;
  depth: string; // ancient / medieval / folk / modern revival
  themes: string;
  conf: Confidence;
  note?: string;
  src: string;
};

export const TRADITIONS: Tradition[] = [
  { name: "Saturnalia", people: "Romans", countries: ["Italy"], lat: 41.9, month: "Dec", season: "winter", kind: "light", depth: "Ancient",
    themes: "Role reversal, feasting, gifts, candles", conf: "established", note: "Ended on 23 Dec, so “Saturnalia became Christmas” is weak.", src: "https://penelope.uchicago.edu/encyclopaedia_romana/calendar/saturnalia.html" },
  { name: "Bruma / Brumalia", people: "Romans, then Byzantines", countries: ["Italy", "Turkey", "Türkiye"], lat: 41.0, month: "Dec", season: "winter", kind: "light", depth: "Ancient",
    themes: "Bruma = the shortest day; Roman writers placed it on 25 Dec", conf: "established", src: "https://roger-pearse.com/weblog/2009/12/08/was-the-winter-solstice-on-25-december-in-the-julian-calendar" },
  { name: "Dies Natalis Solis Invicti", people: "Late-Roman state cult", countries: ["Italy"], lat: 41.9, month: "Dec", season: "winter", kind: "light", depth: "Ancient (4th c.)",
    themes: "The sun's rebirth", conf: "debated", note: "A pre-Christian 25 Dec sun feast is contested.", src: "https://en.wikipedia.org/wiki/Sol_Invictus" },
  { name: "Christmas on 25 December", people: "Latin Christians", countries: ["Italy"], lat: 41.9, month: "Dec", season: "winter", kind: "light", depth: "Ancient (first attested 354)",
    themes: "Birth, light", conf: "debated", note: "Borrowed from a sun feast, calculated from 25 March, or both: still debated.", src: "https://www.biblicalarchaeology.org/daily/people-cultures-in-the-bible/jesus-historical-jesus/how-december-25-became-christmas/" },
  { name: "Yule / Jól", people: "Norse and Germanic peoples", countries: ["Norway", "Sweden", "Iceland", "Denmark"], lat: 60, month: "Dec", season: "winter", kind: "light", depth: "Ancient / medieval",
    themes: "Feasting, ale, ancestors", conf: "established", note: "Whether pre-Christian jól was fixed to the astronomical solstice is debated.", src: "https://en.wikipedia.org/wiki/Yule" },
  { name: "Giuli and Modranecht", people: "Anglo-Saxons (recorded by Bede)", countries: ["United Kingdom"], lat: 55.0, month: "Dec", season: "winter", kind: "light", depth: "Early medieval (725)",
    themes: "Year start, “mothers' night”", conf: "established", src: "https://en.wikipedia.org/wiki/Early_Germanic_calendars" },
  { name: "St Lucia", people: "Swedes, Norwegians, Finland-Swedes", countries: ["Sweden", "Norway", "Finland"], lat: 59.3, month: "Dec", season: "winter", kind: "light", depth: "Medieval feast; modern procession",
    themes: "Light in darkness, candles", conf: "established", note: "On the late-medieval Julian calendar, 13 Dec was about the shortest day.", src: "https://visitsweden.com/what-to-do/culture-history-and-art/swedish-traditions/christmas/lucia/" },
  { name: "Koliada / Koleda", people: "Slavs", countries: ["Ukraine", "Poland", "Belarus", "Russia", "Bulgaria"], lat: 50, month: "Dec", season: "winter", kind: "light", depth: "Folk",
    themes: "Caroling, ancestors", conf: "debated", note: "A pagan solstice festival behind it is weakly attested.", src: "https://en.wikipedia.org/wiki/Koliada" },
  { name: "Ziemassvētki", people: "Latvians", countries: ["Latvia"], lat: 57.0, month: "Dec", season: "winter", kind: "light", depth: "Folk",
    themes: "Dragging and burning a log, mummers", conf: "established", src: "https://en.wikipedia.org/wiki/Ziemassv%C4%93tki" },
  { name: "Midsommar", people: "Swedes", countries: ["Sweden"], lat: 59.3, month: "Jun", season: "summer", kind: "fire", depth: "Medieval / folk",
    themes: "Maypole, flowers, dancing", conf: "established", note: "Fixed to a weekend since 1953.", src: "https://www.nordiskamuseet.se/en/traditions-celebrations/midsummer/" },
  { name: "Juhannus", people: "Finns", countries: ["Finland"], lat: 60.2, month: "Jun", season: "summer", kind: "fire", depth: "Medieval / folk",
    themes: "Kokko bonfires, love magic", conf: "established", src: "https://yle.fi/news/3-10832098" },
  { name: "Sankthans / Jonsok", people: "Norwegians", countries: ["Norway"], lat: 60, month: "Jun", season: "summer", kind: "fire", depth: "Medieval / folk",
    themes: "Bonfires", conf: "established", src: "https://www.visitnorway.com/listings/slinningsbalet-bonfire-in-alesund/261117/" },
  { name: "Jāņi / Līgo", people: "Latvians", countries: ["Latvia"], lat: 57.0, month: "Jun", season: "summer", kind: "fire", depth: "Folk",
    themes: "Bonfires, wreaths, cheese, all-night songs", conf: "established", note: "“Līgo” as a day name dates from about 1900.", src: "https://eng.lsm.lv/article/culture/culture/the-essential-latvian-midsummer-celebration.a364594/" },
  { name: "Joninės / Rasos", people: "Lithuanians", countries: ["Lithuania"], lat: 54.7, month: "Jun", season: "summer", kind: "fire", depth: "Folk",
    themes: "Bonfires, dew, the fern flower", conf: "established", src: "https://www.lrt.lt/en/news-in-english/19/1438494/rituals-and-traditions-of-lithuania-s-midsummer-festival-jonines" },
  { name: "Jaanipäev", people: "Estonians", countries: ["Estonia"], lat: 59.4, month: "Jun", season: "summer", kind: "fire", depth: "Folk",
    themes: "Bonfires lit from the president's “victory fire”", conf: "established", src: "https://news.err.ee/1609378916/feature-june-23-estonia-s-victory-day" },
  { name: "Ivan Kupala", people: "East and West Slavs", countries: ["Ukraine", "Belarus", "Russia", "Poland"], lat: 50.4, month: "Jun", season: "summer", kind: "fire", depth: "Folk",
    themes: "Fire jumping, wreaths on water, fern flower", conf: "established", note: "6–7 July where the Julian calendar is kept.", src: "https://en.wikipedia.org/wiki/Kupala_Night" },
  { name: "Pyrenean solstice fire festivals", people: "63 Pyrenean villages", countries: ["Andorra", "Spain", "France"], lat: 42.5, month: "Jun", season: "summer", kind: "fire", depth: "Folk (likely medieval)",
    themes: "Torches carried down mountains", conf: "established", note: "UNESCO intangible heritage, 2015.", src: "https://ich.unesco.org/en/RL/summer-solstice-fire-festivals-in-the-pyrenees-01073" },
  { name: "Sant Joan / San Juan", people: "Catalans, Valencians and others", countries: ["Spain"], lat: 41.4, month: "Jun", season: "summer", kind: "fire", depth: "Folk",
    themes: "Bonfires, fireworks, sea bathing", conf: "established", src: "https://en.wikipedia.org/wiki/Saint_John%27s_Eve" },
  { name: "São João do Porto", people: "Portuenses", countries: ["Portugal"], lat: 41.15, month: "Jun", season: "summer", kind: "fire", depth: "Folk",
    themes: "Leeks (and since 1963, plastic hammers), sardines", conf: "established", src: "https://porto.pt/en/news/saint_john_s_festival_celebrates_culture_and_tradition_in_the_city_of_porto" },
  { name: "Stonehenge solstice gatherings", people: "Neolithic Britons; today the public", countries: ["United Kingdom"], lat: 51.2, month: "Both", season: "both", kind: "monument", depth: "Ancient monument; modern gatherings",
    themes: "Alignment, feasting", conf: "established", note: "Druid continuity is a popular myth.", src: "https://www.english-heritage.org.uk/visit/places/stonehenge/things-to-do/stone-circle/celestial-stonehenge/" },
  { name: "Newgrange solstice", people: "Neolithic Irish; today a lottery", countries: ["Ireland"], lat: 53.7, month: "Dec", season: "winter", kind: "monument", depth: "Ancient (c. 3200 BC)",
    themes: "Light entering the tomb", conf: "established", src: "https://www.gov.ie/en/office-of-public-works/press-releases/winter-solstice-lottery-draw-takes-place-at-br%C3%BA-na-b%C3%B3inne-visitor-centre-co-meath" },
  { name: "Fête de la Musique", people: "France, then ~120 countries", countries: ["France"], lat: 48.9, month: "Jun", season: "summer", kind: "modern", depth: "Modern (1982)",
    themes: "Music in the streets on 21 June", conf: "established", src: "https://www.culture.gouv.fr/en/evenements-nationaux/fete-de-la-musique" },
  { name: "Shab-e Yalda", people: "Persian-speaking world", countries: ["Iran", "Afghanistan", "Tajikistan"], lat: 35.7, month: "Dec", season: "winter", kind: "light", depth: "Medieval at least",
    themes: "Longest-night vigil, pomegranates, Hafez", conf: "established", note: "UNESCO 2022. A Mithra link is weakly evidenced.", src: "https://ich.unesco.org/en/RL/01877" },
  { name: "Dongzhi", people: "Han Chinese and diaspora", countries: ["China", "Taiwan", "Singapore"], lat: 34.3, month: "Dec", season: "winter", kind: "light", depth: "Ancient (Han dynasty)",
    themes: "Family reunion, tangyuan, yang returning", conf: "established", src: "https://en.wikipedia.org/wiki/Dongzhi_Festival" },
  { name: "Imperial solstice sacrifice", people: "Ming and Qing emperors", countries: ["China"], lat: 39.9, month: "Dec", season: "winter", kind: "monument", depth: "Medieval to 1914",
    themes: "Sacrifice to Heaven at the Temple of Heaven", conf: "established", src: "https://whc.unesco.org/en/list/881" },
  { name: "Tōji", people: "Japanese", countries: ["Japan"], lat: 35.7, month: "Dec", season: "winter", kind: "light", depth: "Folk",
    themes: "Yuzu bath, kabocha", conf: "established", src: "https://www.nippon.com/en/japan-topics/b09723/" },
  { name: "Dongji", people: "Koreans", countries: ["South Korea", "North Korea"], lat: 37.6, month: "Dec", season: "winter", kind: "light", depth: "Medieval / folk",
    themes: "Red-bean porridge, “little New Year”", conf: "established", src: "https://www.korea.net/NewsFocus/Culture/view?articleId=244342" },
  { name: "Makar Sankranti / Uttarayan", people: "Hindus across South Asia", countries: ["India", "Nepal"], lat: 23.0, month: "Other", season: "winter", kind: "sky", depth: "Ancient / medieval",
    themes: "Sun's northward turn, kites, harvest", conf: "established", note: "Was the solstice around the 3rd c.; sidereal, now 14/15 Jan.", src: "https://en.wikipedia.org/wiki/Makar_Sankranti" },
  { name: "Lohri", people: "Punjabis", countries: ["India", "Pakistan"], lat: 31.6, month: "Other", season: "winter", kind: "sky", depth: "Folk",
    themes: "Bonfire, end of winter", conf: "weak", note: "“A solstice festival” is folklore; now 13 Jan.", src: "https://en.wikipedia.org/wiki/Lohri" },
  { name: "Ysyakh", people: "Sakha (Yakuts)", countries: ["Russia"], lat: 62.0, month: "Jun", season: "summer", kind: "fire", depth: "Folk; mass festival modern",
    themes: "New Year, kumys, greeting the sunrise", conf: "established", src: "https://www.abdn.ac.uk/socsci/research/projects/ysyakh/the-ysyakh-festival/" },
  { name: "Karnak solstice sunrise", people: "Ancient Egyptians; modern event", countries: ["Egypt"], lat: 25.7, month: "Dec", season: "winter", kind: "monument", depth: "Ancient",
    themes: "Sun god Amun-Ra", conf: "established", src: "https://arxiv.org/pdf/1207.6942" },
  { name: "Soyal", people: "Hopi", countries: ["United States"], lat: 35.8, month: "Dec", season: "winter", kind: "light", depth: "Pre-contact, continuous",
    themes: "“Turning back” the sun, katsinam return", conf: "established", src: "https://peabody.harvard.edu/galleries/rainmakers-gods-ceremonies-kyaamuya-soyalangwu-ceremony" },
  { name: "Cahokia Woodhenge", people: "Mississippian culture", countries: ["United States"], lat: 38.7, month: "Both", season: "both", kind: "monument", depth: "c. 1100",
    themes: "Calendar, civic ritual", conf: "debated", src: "https://cahokiamounds.org/events/winter-solstice-sunrise-observance-2/" },
  { name: "Return of the sun, Ilulissat", people: "Kalaallit (Greenlandic Inuit)", countries: ["Greenland"], lat: 69.2, month: "Other", season: "winter", kind: "return", depth: "Folk / modern",
    themes: "First sunrise after polar night (13 Jan)", conf: "established", src: "https://visitgreenland.com/articles/return-of-the-sun/" },
  { name: "Inuvik Sunrise Festival", people: "Inuvialuit, Gwich'in and others", countries: ["Canada"], lat: 68.4, month: "Other", season: "winter", kind: "return", depth: "Modern",
    themes: "Sun back after ~30 days of polar night", conf: "established", src: "https://www.inuvik.ca/living-here/events/inuvik-sunrise-festival/" },
  { name: "Quviasukvik", people: "Inuit", countries: ["Canada", "Greenland", "United States"], lat: 67, month: "Dec", season: "winter", kind: "return", depth: "Folk",
    themes: "Sedna, renewal, sharing", conf: "debated", note: "Sparse sources; merged with Christmas.", src: "https://en.wikipedia.org/wiki/Quviasukvik" },
  { name: "Mesoamerican solar watching", people: "Maya, Teotihuacanos, Aztecs", countries: ["Mexico", "Guatemala"], lat: 17.5, month: "Other", season: "other", kind: "sky", depth: "Ancient",
    themes: "Zenith passage marks the rains", conf: "established", note: "Solstices used for early orientations; zenith passage was the farming marker.", src: "https://iaps.zrc-sazu.si/sites/default/files/Sprajc_AstronomyMesoamerica.pdf" },
  { name: "Inti Raymi", people: "Inca; modern Cusco", countries: ["Peru"], lat: -13.5, month: "Jun", season: "winter", kind: "light", depth: "Inca; staged since 1944",
    themes: "The sun (Inti), state power", conf: "established", note: "A winter festival: June is winter in Cusco.", src: "https://en.wikipedia.org/wiki/Inti_Raymi" },
  { name: "Capac Raymi", people: "Inca", countries: ["Peru"], lat: -13.5, month: "Dec", season: "summer", kind: "fire", depth: "Ancient",
    themes: "Initiation, the “great feast”", conf: "established", note: "Exact timing debated.", src: "https://globalvoices.org/2012/01/16/peru-capac-raymi-the-andean-christmas/" },
  { name: "Chankillo", people: "Casma–Sechín culture", countries: ["Peru"], lat: -9.6, month: "Both", season: "both", kind: "monument", depth: "c. 300 BC",
    themes: "Full-year horizon calendar", conf: "established", src: "https://whc.unesco.org/en/decisions/?id_decision=7948" },
  { name: "Willkakuti", people: "Aymara", countries: ["Bolivia"], lat: -16.6, month: "Jun", season: "winter", kind: "modern", depth: "Folk roots; holiday since 2009",
    themes: "Greeting the first sun's rays, new year", conf: "established", src: "https://www.lexivox.org/norms/BO-DS-N173.html" },
  { name: "We Tripantu", people: "Mapuche", countries: ["Chile", "Argentina"], lat: -38.7, month: "Jun", season: "winter", kind: "light", depth: "Folk; holiday since 2021",
    themes: "“New sun”, dawn river bathing", conf: "established", note: "Chile's holiday falls on the astronomical solstice by law.", src: "https://www.bcn.cl/leychile/navegar?idNorma=1161743" },
  { name: "Festa Junina / São João", people: "Brazilians", countries: ["Brazil"], lat: -7.2, month: "Jun", season: "winter", kind: "fire", depth: "Folk (Portuguese)",
    themes: "Bonfires, forró, corn foods", conf: "established", note: "A European midsummer feast held in the southern winter.", src: "https://www.ufmg.br/espacodoconhecimento/blog-espaco/as-festas-juninas-no-brasil/" },
  { name: "Matariki", people: "Māori", countries: ["New Zealand"], lat: -41.3, month: "Jun", season: "winter", kind: "sky", depth: "Pre-contact; holiday since 2022",
    themes: "Remembering the dead, new year", conf: "established", note: "Set by the Pleiades and the moon, not the solstice.", src: "https://www.mbie.govt.nz/business-and-employment/employment-and-skills/employment-legislation-reviews/matariki/matariki-public-holiday/" },
  { name: "Wurdi Youang", people: "Wathaurong (Wadawurrung)", countries: ["Australia"], lat: -37.9, month: "Both", season: "both", kind: "monument", depth: "Ancient, undated",
    themes: "Possible solar calendar", conf: "debated", src: "https://arxiv.org/pdf/1210.7000" },
  { name: "Torres Strait solar points", people: "Kala Lagaw Ya and NSW peoples", countries: ["Australia"], lat: -10.2, month: "Both", season: "both", kind: "sky", depth: "Oral tradition",
    themes: "Sunset over named islands marks monsoon and turtle season", conf: "established", src: "https://arxiv.org/pdf/2001.08884" },
  { name: "Dark Mofo solstice swim", people: "Hobart", countries: ["Australia"], lat: -42.9, month: "Jun", season: "winter", kind: "modern", depth: "Modern (2013)",
    themes: "Darkness, cold plunge at sunrise", conf: "established", src: "https://www.discovertasmania.com.au/off-season/local-experts/how-to-plan-your-dark-mofo-experience/" },
  { name: "Zulu “houses of the sun”", people: "Zulu", countries: ["South Africa"], lat: -28.5, month: "Both", season: "both", kind: "sky", depth: "Folk (recorded 1870)",
    themes: "The sun rests at its summer and winter houses", conf: "established", note: "Southern Africa has no well-documented solstice festival.", src: "https://journals.ub.bw/index.php/bnr/article/view/1377/876" },
];

/** Day length and sunrise swing by latitude (brief 02, §2b, computed). */
export const DAYLENGTH: { lat: number; longest: string; shortest: string; diffH: number; swing: number }[] = [
  { lat: 0, longest: "12 h 07 m", shortest: "12 h 07 m", diffH: 0, swing: 47 },
  { lat: 20, longest: "13 h 20 m", shortest: "10 h 55 m", diffH: 2.42, swing: 50 },
  { lat: 30, longest: "14 h 05 m", shortest: "10 h 13 m", diffH: 3.87, swing: 55 },
  { lat: 40, longest: "15 h 01 m", shortest: "9 h 19 m", diffH: 5.68, swing: 63 },
  { lat: 50, longest: "16 h 22 m", shortest: "8 h 04 m", diffH: 8.3, swing: 77 },
  { lat: 55, longest: "17 h 22 m", shortest: "7 h 10 m", diffH: 10.22, swing: 88 },
  { lat: 60, longest: "18 h 52 m", shortest: "5 h 52 m", diffH: 13.0, swing: 106 },
  { lat: 65, longest: "22 h 02 m", shortest: "3 h 35 m", diffH: 18.47, swing: 142 },
];
