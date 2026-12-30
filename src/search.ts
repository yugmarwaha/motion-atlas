import { hints, items, type Item } from "./catalog";

/** What each effect is made of or used on. Also shown as links in the app. */
const tagged: Record<string, string> = {
  button:
    "magnet expand elastic ripple press border fill success loading copy confetti like send container unlock neumo hold",
  card: "tilt books cards stack cardflip glass reflection spot glow perspective",
  list: "reorder swipe pull accordion morph filter stagger books skeleton preview dropdown insert sortable",
  text: "type scramble letters words mask kinetic variable textmorph rotate split liquid write marquee count tracking underline cursorMask glitch rgb velocity ticker stream",
  number: "count ring sequence ticker code",
  image: "curtain shared direction preview slider parallax cover shelf view",
  icon: "shape icon burger check bell like dock copy send",
  menu: "dropdown radial command burger nav drawer dock context",
  modal: "dialog container command sheet drawer",
  form: "toggle check error success loading steps slider unlock label code hold",
  chart: "bars line pie scatter tree gauge heat donut network ring",
  background:
    "mesh grain particles noise blob moire distort attract repel mouse cloth distortion",
  loader: "loading skeleton spinner dots ring sweep steps border",
  cursor:
    "custom trail distort attract repel scale cursorMask preview magnet glow spot tilt",
  mobile: "swipe pull sheet drawer burger floating unlock tabs toggle toast",
  page: "push circle through view shared container page drawer parallax pin sticky horizontal snap progress",
  grid: "flip filter masonry morph stagger iso heat",
  overlay: "tooltip context dialog dropdown command drawer sheet toast",
  ai: "stream dots skeleton type",
  celebration: "confetti like success check",
  physics:
    "spring inertia momentum bounce gravity collision pendulum rubber cloth squash",
  "3d": "tilt perspective cardflip book page shelf cover depthstack carousel iso mouse object layers depth",
};
export const tagsFor = (i: Item) =>
  Object.keys(tagged).filter((tag) => tagged[tag].split(" ").includes(i.id));

// Words people use for the same thing. A match counts for less than the word
// they typed, so exact names stay on top.
const synonyms = [
  "modal dialog popup popover lightbox overlay",
  "menu dropdown select options picker",
  "loader loading spinner busy waiting progress throbber",
  "hover mouseover rollover",
  "drag swipe pan slide pull",
  "toast snackbar notification alert message",
  "type typing typewriter keyboard",
  "count counter number numbers digits odometer",
  "card tile panel",
  "button cta",
  "text word letters headline title typography font",
  "image photo picture thumbnail",
  "background backdrop ambient wallpaper",
  "chart graph plot data",
  "scale zoom grow enlarge magnify bigger",
  "fade dissolve crossfade opacity",
  "rotate spin turn revolve",
  "shake wiggle wobble jiggle vibrate",
  "toggle switch checkbox",
  "form input field textbox",
  "drawer sidebar offcanvas panel",
  "accordion collapse collapsible expand faq disclosure",
  "reveal appear entrance show unveil",
  "carousel slideshow gallery slider",
  "page route screen navigation",
  "blur frosted frost glass",
  "error invalid wrong",
  "like heart favorite love",
  "confetti celebrate celebration party",
  "cursor mouse pointer",
  "scroll scrolling parallax",
  "morph transform shapeshift",
  "bounce bouncy spring springy elastic",
  "check checkmark tick done complete",
  "stagger sequence cascade",
  "nav navbar navigation header",
  "magnet magnetic attract sticky",
  "sort reorder rearrange",
  "tooltip hint",
  "code otp pin passcode verification",
  "hold press longpress",
  "ai llm chatgpt assistant",
  "theme dark",
].map((group) => group.split(" "));
const ignored = new Set(
  "a an and animation as be before being can effect feel for i if in is it like make me motion my of on one or over should show some something that the to want when with".split(
    " ",
  ),
);
const split = (text: string) =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
/** Plurals only. Longer suffixes would merge words such as "string". */
const stem = (word: string) =>
  word.length > 3 && word.endsWith("s") && !word.endsWith("ss")
    ? word.slice(0, -1)
    : word;
const alike = new Map<string, Set<string>>();
for (const group of synonyms)
  for (const word of group) {
    const set = alike.get(stem(word)) ?? new Set();
    group.forEach((other) => set.add(stem(other)));
    alike.set(stem(word), set);
  }

/** One wrong, missing, extra or swapped letter. */
function near(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1 || a.length < 4) return false;
  let k = 0;
  while (k < a.length && a[k] === b[k]) k++;
  return (
    a.slice(k + 1) === b.slice(k + 1) ||
    a.slice(k) === b.slice(k + 1) ||
    a.slice(k + 1) === b.slice(k) ||
    (a[k] === b[k + 1] &&
      a[k + 1] === b[k] &&
      a.slice(k + 2) === b.slice(k + 2))
  );
}

const index = new Map(
  items.map((i) => {
    const weights = new Map<string, number>();
    for (const [text, weight] of [
      [i.category, 3],
      [i.info + " " + i.use, 4],
      [hints[i.id] ?? "", 5],
      [i.aliases, 7],
      [tagsFor(i).join(" ") + " " + i.trigger, 7],
      [i.name, 10],
    ] as const)
      for (const word of split(text)) weights.set(stem(word), weight);
    return [
      i.id,
      {
        weights,
        name: i.name.toLowerCase(),
        text: ` ${split([i.aliases, i.info, i.use, hints[i.id]].join(" ")).join(" ")} `,
      },
    ];
  }),
);
function rate(i: Item, word: string) {
  const { weights } = index.get(i.id)!;
  const exact = weights.get(word);
  if (exact) return exact;
  let best = 0;
  for (const other of alike.get(word) ?? [])
    best = Math.max(best, 0.55 * (weights.get(other) ?? 0));
  if (best) return best;
  for (const known of weights.keys()) {
    if (word.length > 2 && known.startsWith(word)) best = Math.max(best, 3);
    else if (near(word, known)) best = Math.max(best, 2);
  }
  return best;
}

/** Matching effects with their score, best first. An empty query keeps all. */
export function search(pool: Item[], input: string) {
  const query = input.trim().toLowerCase();
  if (!query) return pool.map((i) => ({ i, n: 0 }));
  const words = split(query);
  const terms = [...new Set(words.filter((w) => !ignored.has(w)).map(stem))];
  if (!terms.length) terms.push(...words);
  const results = pool.map((i) => {
    const { name, text } = index.get(i.id)!;
    const rates = terms.map((word) => rate(i, word));
    const phrase =
      name === query
        ? 80
        : (" " + name).includes(" " + query)
          ? 40
          : text.includes(` ${words.join(" ")} `)
            ? 12
            : 0;
    return {
      i,
      n: phrase + rates.reduce((a, b) => a + b, 0),
      hits: rates.filter(Boolean).length,
    };
  });
  // A long description should not list effects that share only one minor word.
  const most = Math.max(0, ...results.map((r) => r.hits));
  return results
    .filter((r) => r.n)
    .filter((r) => r.hits >= most / 2 || r.n >= 10)
    .sort((a, b) => b.n - a.n);
}
