// Parser naskah .tdef — teks murni, dipisah dari kode tampilan.
// Format lengkap dijelaskan di docs/FORMAT-NASKAH.md
export type Pair = [string, string];
export interface Node {
  t: 'say' | 'cmd' | 'spot' | 'opt' | 'ask';
  line: number;
  name: string;                 // pembicara / nama perintah / id spot
  args: string[];
  kv: Record<string, string>;
  text: Pair;
  expr: string;
  think: boolean;
  ok: boolean;
  kids: Node[];
}
export interface Section { id: string; title: Pair; chapter: Pair; nodes: Node[]; file: string }

const pair = (s: string): Pair => { const i = s.indexOf('||'); return i < 0 ? [s.trim(), ''] : [s.slice(0, i).trim(), s.slice(i + 2).trim()]; };
function splitArgs(s: string): { args: string[]; kv: Record<string, string> } {
  const args: string[] = [], kv: Record<string, string> = {};
  for (const w of s.split(/\s+/).filter(Boolean)) { const i = w.indexOf('='); if (i > 0) kv[w.slice(0, i)] = w.slice(i + 1); else args.push(w); }
  return { args, kv };
}
function cut(s: string): [string, string] { const m = s.match(/(^|[^|])\|(?!\|)/); if (!m) return [s, '']; const i = m.index! + m[1].length; return [s.slice(0, i), s.slice(i + 1)]; }

export function parse(src: string, file: string): Section[] {
  const out: Section[] = []; let sec: Section | null = null; let stack: { ind: number; list: Node[] }[] = []; let chapter: Pair = ['', ''];
  const fail = (n: number, m: string): never => { throw new Error(`${file}:${n} ${m}`); };
  src.split(/\r?\n/).forEach((raw, i) => {
    const n = i + 1, s = raw.trim(); if (!s || s.startsWith('#')) return;
    if (s.startsWith('%%')) { chapter = pair(s.slice(2)); return; }
    if (s.startsWith('===')) { const [a, b] = cut(s.slice(3)); sec = { id: a.trim(), title: pair(b), chapter, nodes: [], file }; out.push(sec); stack = [{ ind: 0, list: sec.nodes }]; return; }
    if (!sec) return fail(n, 'baris di luar bagian');
    const ind = raw.length - raw.trimStart().length;
    while (stack.length > 1 && ind < stack[stack.length - 1].ind) stack.pop();
    const top = stack[stack.length - 1]; let list = top.list;
    if (ind > top.ind) { const last = list[list.length - 1]; if (!last || last.t === 'say') return fail(n, 'indentasi tak punya induk'); list = last.kids; stack.push({ ind, list }); }
    const nd: Node = { t: 'say', line: n, name: '', args: [], kv: {}, text: ['', ''], expr: '', think: false, ok: false, kids: [] };
    if (s[0] === '@') { const [a, b] = cut(s.slice(1)); const p = splitArgs(a); nd.t = 'cmd'; nd.name = p.args.shift() || ''; nd.args = p.args; nd.kv = p.kv; nd.text = pair(b); }
    else if (s.startsWith('spot ')) { const [a, b] = cut(s.slice(5)); const p = splitArgs(a); nd.t = 'spot'; nd.name = p.args.shift() || ''; nd.args = p.args; nd.kv = p.kv; nd.text = pair(b); }
    else if (s[0] === '?') { nd.t = 'ask'; nd.text = pair(s.slice(1)); }
    else if (s[0] === '-' || s[0] === '+') { nd.t = 'opt'; nd.ok = s[0] === '+'; nd.text = pair(s.slice(1)); }
    else {
      const m = s.match(/^(\(?)(\*|[a-z0-9_]+)\)?(?:\.([a-z]+))?:\s*(.*)$/); if (!m) return fail(n, 'baris tidak dikenali: ' + s);
      nd.think = m[1] === '('; nd.name = m[2]; nd.expr = m[3] || 'neutral'; nd.text = pair(m[4]);
    }
    list.push(nd);
  });
  return out;
}
export function walk(nodes: Node[], fn: (n: Node) => void) { for (const n of nodes) { fn(n); walk(n.kids, fn); } }
