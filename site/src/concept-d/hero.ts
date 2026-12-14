// Drives the "walking sunrise" SVG: a live date readout, and a still frame at
// the midwinter standstill for reduced-motion users (or ?still in the URL).
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function dayLabel(doy: number) {
  let d = Math.min(365, Math.max(1, Math.floor(doy)));
  for (let m = 0; m < 12; m++) {
    if (d <= LENGTHS[m]) return `${d} ${MONTHS[m]}`;
    d -= LENGTHS[m];
  }
  return "31 Dec";
}

export function initHero(svg: SVGSVGElement | null) {
  if (!svg) return;
  const dur = Number(svg.dataset.dur || 16);
  const label = svg.querySelector<SVGTextElement>(".ws-date");
  const anim = svg.querySelector("animate");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches || new URLSearchParams(location.search).has("still");
  // The animation begins at a negative time, so local time = document time - begin.
  const begin = anim ? parseFloat(anim.getAttribute("begin") || "0") : 0;
  const solstice = ((355 - 1) / 365) * dur;
  const tick = () => {
    const t = (svg.getCurrentTime() - begin) % dur;
    if (label) label.textContent = dayLabel((((t + dur) % dur) / dur) * 365 + 1);
    if (!still) requestAnimationFrame(tick);
  };
  // The SMIL timeline only starts once the document has loaded; seek after that.
  const start = () => {
    if (still) {
      svg.pauseAnimations();
      svg.setCurrentTime(Math.max(0, solstice + begin));
    }
    requestAnimationFrame(tick);
  };
  if (document.readyState === "complete") start();
  else addEventListener("load", start, { once: true });
}
