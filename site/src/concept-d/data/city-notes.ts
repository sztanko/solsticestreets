// Researched notes about a single city's alignments, shown as a "Local note" on its page.
// Bearings are measurements quoted from the research file; anything comparable to the
// sun is computed on the page from the city's latitude.
// Source: research/05-sacred-cities-and-reykjavik.md
import type { Confidence } from "./sites";

export type CityNote = {
  key: string;
  title: string;
  /** Measured axis of the building/street, degrees from north (east-facing end). */
  axis: number;
  /** What the axis belongs to, for the computed comparison sentence. */
  subject: string;
  body: string;
  verdict: string;
  conf: Confidence;
  sources: { label: string; url: string }[];
};

export const CITY_NOTES: CityNote[] = [
  {
    key: "reykjavik__iceland",
    title: "Hallgrímskirkja and Skólavörðustígur",
    axis: 148.6,
    subject: "The shared axis of the church and the street",
    body:
      "Reykjavík's great church stands at the top of Skólavörðustígur on purpose: Guðjón Samúelsson's 1916 plan for the hill put a church on the axis of the street, so that it closes the view uphill. The street is older still — the track up to the Skólavarða cairn that gives the hill its name. The tower and entrance face down the street to the north-west; the choir points south-east, along the same line.",
    verdict:
      "A near-miss, not an alignment. The hills to the south-east raise the real horizon, and at this latitude the winter sun climbs so shallowly that each degree of horizon pushes sunrise several degrees further south — so the real midwinter sunrise is further off than the flat-horizon figure. We found no record that Samúelsson had the sun in mind: the line is an urban vista.",
    conf: "established",
    sources: [
      { label: "Ybl Journal of Built Environment (2018)", url: "https://ybljournal.uni-obuda.hu/index.php/JBE/article/download/52/47/173" },
      { label: "Hallgrímskirkja — history", url: "https://www.hallgrimskirkja.is/en/history-1" },
      { label: "Guðjón Samúelsson (Wikipedia)", url: "https://en.wikipedia.org/wiki/Gu%C3%B0j%C3%B3n_Sam%C3%BAelsson" },
    ],
  },
];

export const noteFor = (key: string) => CITY_NOTES.find((n) => n.key === key) ?? null;
