// City autocomplete: word-prefix match, accent-insensitive, keyboard navigable.
export type SearchCity = { k: string; n: string; c: string; i: number | null };

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

let indexPromise: Promise<SearchCity[]> | null = null;
function loadIndex(url: string): Promise<SearchCity[]> {
  const inline = document.getElementById("atlas-cities");
  if (inline) return Promise.resolve(JSON.parse(inline.textContent!));
  return (indexPromise ??= fetch(url).then((r) => r.json()));
}

function rank(cities: SearchCity[], q: string): SearchCity[] {
  const fq = fold(q.trim());
  if (!fq) return [];
  const scored: [number, SearchCity][] = [];
  for (const c of cities) {
    const name = fold(c.n);
    const full = `${name} ${fold(c.c)}`;
    let s = -1;
    if (name.startsWith(fq)) s = 0;
    else if (name.split(/[\s-]+/).some((w) => w.startsWith(fq))) s = 1;
    else if (full.includes(fq)) s = 2;
    if (s >= 0) scored.push([s, c]);
  }
  return scored
    .sort((a, b) => a[0] - b[0] || a[1].n.localeCompare(b[1].n))
    .slice(0, 8)
    .map(([, c]) => c);
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);

function highlight(name: string, q: string) {
  const i = fold(name).indexOf(fold(q.trim()));
  if (i < 0 || !q.trim()) return esc(name);
  const j = i + q.trim().length;
  return `${esc(name.slice(0, i))}<mark>${esc(name.slice(i, j))}</mark>${esc(name.slice(j))}`;
}

export function initSearch(root: HTMLElement) {
  const input = root.querySelector("input")!;
  const list = root.querySelector<HTMLUListElement>(".search-results")!;
  const base = root.dataset.base!;
  let results: SearchCity[] = [];
  let active = 0;

  const go = (c: SearchCity) => (window.location.href = `${base}concept-a/cities/${c.k}/`);

  const render = () => {
    if (!results.length) {
      list.innerHTML = input.value.trim() ? `<li class="empty">No city matches “${esc(input.value)}”</li>` : "";
    } else {
      list.innerHTML = results
        .map(
          (c, n) => `<li role="option" data-n="${n}" aria-selected="${n === active}">
            <span class="r-name">${highlight(c.n, input.value)}</span>
            <span class="r-country">${esc(c.c)}</span>
            ${c.i != null ? `<span class="r-index">${c.i.toFixed(2)}×</span>` : ""}
          </li>`,
        )
        .join("");
    }
    const open = list.innerHTML !== "";
    list.hidden = !open;
    input.setAttribute("aria-expanded", String(open));
  };

  input.addEventListener("focus", () => loadIndex(root.dataset.index!));
  input.addEventListener("input", async () => {
    const cities = await loadIndex(root.dataset.index!);
    results = rank(cities, input.value);
    active = 0;
    render();
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!results.length) return;
      active = (active + (e.key === "ArrowDown" ? 1 : results.length - 1)) % results.length;
      render();
    } else if (e.key === "Enter" && results[active]) {
      go(results[active]);
    } else if (e.key === "Escape") {
      input.value = "";
      results = [];
      render();
      input.blur();
    }
  });
  list.addEventListener("mousedown", (e) => {
    const li = (e.target as HTMLElement).closest<HTMLElement>("li[data-n]");
    if (li) go(results[Number(li.dataset.n)]);
  });
  input.addEventListener("blur", () => setTimeout(() => (list.hidden = true), 120));

  // "/" focuses the search from anywhere, like most modern apps.
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
      e.preventDefault();
      input.focus();
    }
  });

  // Lets a screenshot (or a shared link) open with a query typed in.
  const q = new URLSearchParams(location.search).get("q");
  if (q) {
    input.value = q;
    input.dispatchEvent(new Event("input"));
  }
}
