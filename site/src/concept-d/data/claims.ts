// Freemasons, Jewish cemeteries and other claims. Source: research brief 03
// (thread storage research/03-cemeteries-masons-controversies.md, 2026-12-14).
import type { Confidence } from "./sites";

export type Claim = { topic: string; verdict: string; conf: Confidence; src: string };

export const CLAIMS: Claim[] = [
  {
    topic: "Freemasons and the solstice",
    verdict:
      "Real, but on the calendar, not the map: lodges keep the feasts of the two Saints John, 24 June and 27 December, and the first Grand Lodge was founded on 24 June 1717. Lodges are oriented to a symbolic, equinoctial “East”; we found no city laid out by Masons to the solstice.",
    conf: "established",
    src: "https://en.wikipedia.org/wiki/St._John%27s_Day,_Masonic_feast",
  },
  {
    topic: "Washington DC's “masonic” street plan",
    verdict:
      "A myth: L'Enfant was at most an Entered Apprentice, and Masonic historians find no message in the plan. What is real is survey astronomy — a true meridian run along today's 16th Street.",
    conf: "weak",
    src: "https://www.nationalgeographic.com/pages/article/the-lost-symbol-and-the-freemasons-8-myths-decoded",
  },
  {
    topic: "Old Jewish cemeteries and synagogues",
    verdict:
      "Graves face Jerusalem, the east or the cemetery gate, and synagogues face Jerusalem — not the solstice. The real solstice story is a text: the Jerusalem Talmud remembers a Temple east gate built so the sun would be framed in it at the start of Tevet and of Tammuz, the solstice seasons.",
    conf: "established",
    src: "https://www.etzion.org.il/en/node/8940",
  },
  {
    topic: "Paris's Axe historique",
    verdict:
      "Not solstitial: the Louvre–Arc de Triomphe axis catches the sunset in early May and early August, not on 21 June.",
    conf: "established",
    src: "https://www.imcce.fr/newsletter/medias/2024/05/docs/ARC_DE_TRIOMPHE_2024.pdf",
  },
  {
    topic: "Ley lines",
    verdict:
      "Alfred Watkins proposed old straight tracks in 1925; in a landscape dense with sites, chance alone produces many such lines. The same statistics say a single solstice street proves nothing on its own.",
    conf: "weak",
    src: "https://en.wikipedia.org/wiki/Ley_line",
  },
  {
    topic: "Cathars, Templars, Rennes-le-Château",
    verdict:
      "Nothing substantive: Montségur's standing ruin postdates the Cathars, and the Priory of Sion papers are an admitted hoax.",
    conf: "weak",
    src: "https://en.wikipedia.org/wiki/Dossiers_Secrets_d%27Henri_Lobineau",
  },
];
