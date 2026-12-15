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
  {
    key: "beijing__china",
    title: "Why Beijing's temples look “east-facing” here",
    axis: 0,
    subject: "The city's north–south ceremonial axis",
    body:
      "Imperial Beijing is laid out north–south: the palace, the main gates and the great altars sit on a cardinal axis, and the solstice enters through ritual rather than through the plan — the emperor sacrificed at the Temple of Heaven's south altar at the winter solstice and at the Altar of Earth in the north at the summer one. Traditional halls on that plan are broad buildings entered on their long south side, so the long axis our method measures runs east–west even though the hall faces south. Read this city's “due east” share as “faces south”.",
    verdict:
      "Cardinal, not solstitial. The interpretation of the hall footprints is ours; the north–south layout and the solstice rituals are documented.",
    conf: "established",
    sources: [{ label: "Temple of Heaven — UNESCO World Heritage", url: "https://whc.unesco.org/en/list/881/" }],
  },
];

export const noteFor = (key: string) => CITY_NOTES.find((n) => n.key === key) ?? null;
