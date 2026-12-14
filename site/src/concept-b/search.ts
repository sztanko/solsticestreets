// Live filter for the city index on the Concept B home page.
export function initSearch() {
  const q = document.getElementById("cb-q") as HTMLInputElement | null;
  const count = document.getElementById("cb-count");
  if (!q) return;
  const sections = [...document.querySelectorAll<HTMLElement>(".cb-country")];
  // On small screens the index starts folded; searching or the button unfolds it.
  const index = document.querySelector<HTMLElement>(".cb-index");
  const more = document.getElementById("cb-more");
  const unfold = () => {
    index?.classList.add("open");
    more?.remove();
  };
  more?.addEventListener("click", unfold);
  document.querySelectorAll(".cb-letters a").forEach((a) => a.addEventListener("click", unfold));
  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

  const apply = () => {
    const term = norm(q.value);
    if (term) unfold();
    let shown = 0;
    for (const sec of sections) {
      const countryHit = term !== "" && norm(sec.dataset.country!).includes(term);
      let any = false;
      for (const li of sec.querySelectorAll<HTMLElement>("li")) {
        const hit = term === "" || countryHit || norm(li.dataset.name!).includes(term);
        li.hidden = !hit;
        if (hit) {
          any = true;
          shown++;
        }
      }
      sec.hidden = !any;
    }
    if (count) count.textContent = term ? `${shown} ${shown === 1 ? "city" : "cities"}` : "";
  };
  q.addEventListener("input", apply);
  q.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const first = document.querySelector<HTMLAnchorElement>(".cb-country:not([hidden]) li:not([hidden]) a");
    if (first) window.location.href = first.href;
  });
}
