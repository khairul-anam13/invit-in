/**
 * Alih aksara nama Latin ke aksara Jawa (sederhana). Hasilnya perlu dicek orang yang paham,
 * karena ejaan Latin tidak membedakan "e" pepet/taling dan "d"/"dh".
 */
const KONSONAN: [string, string][] = [
  ["ny", "ꦚ"], ["ng", "ꦔ"], ["dh", "ꦝ"], ["th", "ꦛ"], ["kh", "ꦏ"], ["sy", "ꦱ"],
  ["h", "ꦲ"], ["n", "ꦤ"], ["c", "ꦕ"], ["r", "ꦫ"], ["k", "ꦏ"], ["d", "ꦢ"], ["t", "ꦠ"],
  ["s", "ꦱ"], ["w", "ꦮ"], ["l", "ꦭ"], ["p", "ꦥ"], ["j", "ꦗ"], ["y", "ꦪ"], ["m", "ꦩ"],
  ["g", "ꦒ"], ["b", "ꦧ"], ["f", "ꦥ"], ["v", "ꦮ"], ["z", "ꦗ"], ["q", "ꦏ"], ["x", "ꦏ꧀ꦱ"],
];
const SANDHANGAN: Record<string, string> = { a: "", i: "ꦶ", u: "ꦸ", e: "ꦼ", "é": "ꦺ", "è": "ꦺ", o: "ꦺꦴ" };
const PANGKON = "꧀";

type Tok = { k: "C"; lat: string; glyph: string } | { k: "V"; lat: string };

function tokenize(word: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < word.length) {
    const ch = word[i];
    if (ch in SANDHANGAN) {
      out.push({ k: "V", lat: ch });
      i++;
      continue;
    }
    const hit = KONSONAN.find(([lat]) => word.startsWith(lat, i));
    if (hit) {
      out.push({ k: "C", lat: hit[0], glyph: hit[1] });
      i += hit[0].length;
    } else i++;
  }
  return out;
}

function final(c: Extract<Tok, { k: "C" }>): string {
  if (c.lat === "r") return "ꦂ";
  if (c.lat === "ng") return "ꦁ";
  if (c.lat === "h") return "ꦃ";
  return c.glyph + PANGKON;
}

function word(w: string): string {
  const toks = tokenize(w);
  let out = "";
  let i = 0;
  let prevVowel: string | null = null;
  while (i < toks.length) {
    const cluster: Extract<Tok, { k: "C" }>[] = [];
    while (i < toks.length && toks[i].k === "C") cluster.push(toks[i++] as Extract<Tok, { k: "C" }>);
    const v = i < toks.length ? (toks[i++] as Extract<Tok, { k: "V" }>) : null;

    if (!v) {
      out += cluster.map(final).join("");
      break;
    }
    if (cluster.length === 0) {
      const base = prevVowel === "i" ? "ꦪ" : prevVowel === "u" ? "ꦮ" : "ꦲ";
      out += base + SANDHANGAN[v.lat];
      prevVowel = v.lat;
      continue;
    }
    let rest = cluster;
    // Konsonan penutup suku sebelumnya: layar, cecak, wignyan.
    if (out && rest.length >= 2 && ["r", "ng", "h"].includes(rest[0].lat)) {
      out += final(rest[0]);
      rest = rest.slice(1);
    }
    const last = rest[rest.length - 1];
    const lead = rest.slice(0, -1);
    if (lead.length === 1 && last.lat === "r") out += lead[0].glyph + "ꦿ";
    else if (lead.length === 1 && last.lat === "y") out += lead[0].glyph + "ꦾ";
    else out += lead.map((c) => c.glyph + PANGKON).join("") + last.glyph;
    out += SANDHANGAN[v.lat];
    prevVowel = v.lat;
  }
  return out;
}

export function keAksaraJawa(latin: string): string {
  return latin
    .toLowerCase()
    .normalize("NFC")
    .split(/[^a-zéè]+/)
    .filter(Boolean)
    .map(word)
    .join("");
}
