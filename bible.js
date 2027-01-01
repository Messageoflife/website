/* THE BIBLE. Finds what someone types ("juan 3 16", "1ra de corintios 13", "sal 23") and fetches the book it needs.
   Text: Reina-Valera 1909 and King James Version, both in the public domain, from eBible.org. The folder b holds 11 files for each language, 6 books in each.
   sw.js reads this file too, for the name of the copy on the phone (BIBLE.copy).
   Each book: Spanish name, English name, chapters, other ways to write it. */
const BOOKS = `Génesis|Genesis|50|gn gen
Éxodo|Exodus|40|ex exod
Levítico|Leviticus|27|lv lev
Números|Numbers|36|nm num
Deuteronomio|Deuteronomy|34|dt deut deu
Josué|Joshua|24|jos josh
Jueces|Judges|21|jue jdg judg
Rut|Ruth|4|rt ruth
1 Samuel|1 Samuel|31|1s 1sa 1sam 1sm
2 Samuel|2 Samuel|24|2s 2sa 2sam 2sm
1 Reyes|1 Kings|22|1r 1re 1rey 1k 1ki 1kgs
2 Reyes|2 Kings|25|2r 2re 2rey 2k 2ki 2kgs
1 Crónicas|1 Chronicles|29|1cr 1cro 1ch 1chr
2 Crónicas|2 Chronicles|36|2cr 2cro 2ch 2chr
Esdras|Ezra|10|esd ezr
Nehemías|Nehemiah|13|neh ne
Ester|Esther|10|est esth
Job|Job|42|jb
Salmos|Psalms|150|sal salmo psalm ps psa slm
Proverbios|Proverbs|31|pr prov pro prv
Eclesiastés|Ecclesiastes|12|ec ecl eccl
Cantares|Song of Solomon|8|cnt cant cantar cantardeloscantares song songofsongs sos
Isaías|Isaiah|66|is isa
Jeremías|Jeremiah|52|jer jr
Lamentaciones|Lamentations|5|lam lm
Ezequiel|Ezekiel|48|ez eze ezk
Daniel|Daniel|12|dn dan
Oseas|Hosea|14|os ose hos
Joel|Joel|3|jl
Amós|Amos|9|am
Abdías|Obadiah|1|abd ob
Jonás|Jonah|4|jon
Miqueas|Micah|7|miq mi mic
Nahúm|Nahum|3|nah na
Habacuc|Habakkuk|3|hab habakuk
Sofonías|Zephaniah|3|sof zep zeph
Hageo|Haggai|2|hag ageo
Zacarías|Zechariah|14|zac zec zech
Malaquías|Malachi|4|mal
Mateo|Matthew|28|mt mat matt
Marcos|Mark|16|mr mc mar mrk mk
Lucas|Luke|24|lc luc lk lu
Juan|John|21|jn jua jhn sanjuan
Hechos|Acts|28|hch hech act
Romanos|Romans|16|ro rom rm
1 Corintios|1 Corinthians|16|1co 1cor
2 Corintios|2 Corinthians|13|2co 2cor
Gálatas|Galatians|6|ga gal gl
Efesios|Ephesians|6|ef efe eph
Filipenses|Philippians|4|fil flp php phil
Colosenses|Colossians|4|col
1 Tesalonicenses|1 Thessalonians|5|1ts 1tes 1th 1thess
2 Tesalonicenses|2 Thessalonians|3|2ts 2tes 2th 2thess
1 Timoteo|1 Timothy|6|1ti 1tim
2 Timoteo|2 Timothy|4|2ti 2tim
Tito|Titus|3|tit ti
Filemón|Philemon|1|flm phm phlm
Hebreos|Hebrews|13|he heb
Santiago|James|5|stg sant jas jm
1 Pedro|1 Peter|5|1p 1pe 1ped 1pet
2 Pedro|2 Peter|3|2p 2pe 2ped 2pet
1 Juan|1 John|5|1jn 1jua 1jhn
2 Juan|2 John|1|2jn 2jua 2jhn
3 Juan|3 John|1|3jn 3jua 3jhn
Judas|Jude|1|jud jds
Apocalipsis|Revelation|22|ap apo apoc rev rv revelations`.split('\n').map((l, i) => { const [es, en, n, more] = l.split('|'); return { n: i + 1, es, en, ch: +n, more: more.split(' ') } });
const BIBLE = (() => {
  const flat = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), key = s => flat(s).replace(/[^a-z0-9]/g, '');
  BOOKS.forEach(b => { b.keys = [key(b.es), key(b.en)]; b.all = [...b.keys, ...b.more] });
  /* how many letters are wrong: for 'galtas' or 'filipences' */
  const off = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = r } return p[b.length] };
  const ORD = [[/^(primera?|first|1(ra|era|er|ro|st|a|o)|i)(\s+(epistola|carta))?(\s+(de|a|of|to))?(\s+(los|san|the))?\s+(?=[a-z])/, '1 '], [/^(segund[ao]|second|2(da|do|nd|a|o)|ii)(\s+(epistola|carta))?(\s+(de|a|of|to))?(\s+(los|san|the))?\s+(?=[a-z])/, '2 '], [/^(tercera?|third|3(ra|era|ro|rd|a|o)|iii)(\s+(epistola|carta))?(\s+(de|a|of|to))?(\s+(los|san|the))?\s+(?=[a-z])/, '3 ']];
  /* what was typed -> { list: the books it can be, best first, ch, v, to } */
  function read(q) {
    let s = flat(q).replace(/[º°ª]/g, ' ').replace(/[–—]/g, '-').replace(/\b(capitulo|chapter|cap|versiculos?|verses?|vers|ver|vv?|y|and)\b\.?/g, ' ').replace(/\s+/g, ' ').trim(); for (const [r, n] of ORD) if (r.test(s)) { s = s.replace(r, n); break }
    const m = s.match(/^([123]?\s*[a-z][a-z .]*?)\.?\s*(?:(\d+)(?:\s*[:.,\s]\s*(\d+)(?:\s*(?:-|\bal?\b|\bto\b)\s*(\d+))?)?)?[\s:.,-]*$/); if (!m) return { list: [], typed: s };
    const k = key(m[1]), at = t => BOOKS.filter(t), out = [];
    const add = a => a.forEach(b => { if (!out.includes(b)) out.push(b) });
    add(at(b => b.all.includes(k))); add(at(b => b.keys.some(x => x.startsWith(k)))); add(at(b => b.more.some(x => x.startsWith(k) && k.length > 1)));
    if (!/^\d/.test(k)) add(at(b => /^\d/.test(b.keys[0]) && b.keys.some(x => x.slice(1).startsWith(k)))); if (!out.length && k.length > 3) add(at(b => b.keys.some(x => off(k, x) <= (k.length > 6 ? 2 : 1) || off(k, x.slice(0, k.length)) <= 1)).sort((a, b) => Math.min(...a.keys.map(x => off(k, x))) - Math.min(...b.keys.map(x => off(k, x)))));
    const n = i => m[i] ? +m[i] : 0; let [ch, v, to] = [n(2), n(3), n(4)]; if (out[0] && out[0].ch === 1 && ch > 1 && !v) { v = ch; ch = 1 } if (to && to < v) to = 0; return { list: out, ch, v, to: to || v };
  }
  /* the numbers of a few chapters differ between the two printed Bibles: [book, chapter, verse] in Spanish -> the same words in English */
  const SHIFT = [[4, 13, 1, 1, 12, 16], [4, 13, 2, 34, 13, 1], [4, 30, 1, 1, 29, 40], [4, 30, 2, 17, 30, 1], [7, 14, 19, 21, 14, 18], [9, 24, 1, 1, 23, 29], [9, 24, 2, 23, 24, 1], [18, 39, 1, 3, 38, 39], [18, 39, 4, 33, 39, 1], [18, 39, 34, 38, 40, 1], [18, 40, 1, 19, 40, 6], [28, 12, 1, 1, 11, 12], [28, 12, 2, 15, 12, 1], [32, 2, 1, 1, 1, 17], [32, 2, 2, 11, 2, 1], [10, 20, 25, 25, 20, 25], [10, 20, 25, 25, 20, 26], [11, 22, 43, 43, 22, 43], [11, 22, 44, 44, 22, 43], [11, 22, 45, 54, 22, 44], [13, 21, 15, 15, 21, 15], [13, 21, 16, 16, 21, 15], [13, 21, 17, 31, 21, 16], [14, 33, 10, 10, 33, 10], [14, 33, 10, 10, 33, 11], [14, 33, 11, 24, 33, 12], [18, 35, 15, 15, 35, 15], [18, 35, 15, 15, 35, 16], [44, 19, 40, 40, 19, 40], [44, 19, 40, 40, 19, 41], [47, 13, 12, 12, 13, 12], [47, 13, 12, 12, 13, 13], [47, 13, 13, 13, 13, 14]];
  const swap = (b, c, v, to) => { for (const [sb, ec, a, z, kc, kv] of SHIFT) { if (sb !== b) continue; if (to === 'en' && c === ec && v >= a && v <= z) return [kc, kv + v - a]; if (to === 'es' && c === kc && v >= kv && v <= kv + z - a) return [ec, a + v - kv] } return [c, v] };
  /* the same for a place with a few verses, r = { b, c, v, to }. Where they end up in two chapters, the one with more of them counts. A whole chapter (v is 0) keeps its number */
  const span = (r, to) => { if (!r.v) return { b: r.b, c: r.c, v: 0, to: 0 }; const in_ = {}; for (let i = r.v; i <= Math.max(r.to || 0, r.v); i++) { const [c, v] = swap(r.b, r.c, i, to); (in_[c] = in_[c] || []).push(v) } const c = Object.keys(in_).reduce((a, k) => in_[k].length > in_[a].length ? k : a), l = in_[c]; return { b: r.b, c: +c, v: Math.min(...l), to: Math.max(...l) } };
  /* ---------- the text: 6 books in each file ---------- */
  const COPY = 'bible-1', file = (l, p) => `b/${l}${p}.json`, have = {}, pack = (l, p) => have[l + p] || (have[l + p] = fetch(file(l, p)).then(r => { if (!r.ok) throw Error(r.status); return r.json() }).catch(e => { delete have[l + p]; throw e })), load = (l, n) => pack(l, Math.floor((n - 1) / 6)).then(a => a[(n - 1) % 6]);
  /* The whole Bible on the phone, for when there is no signal: a copy of its own, which a new version of the site leaves alone. Change a text in b, and the name above has to change too.
     keep() fetches what is missing, one file after the other, the language in use first. part says how much is there: 0 to 1, or -1 where a phone can't keep it */
  let part = -1, busy = null; const tell = []; const all = l => [l, l === 'es' ? 'en' : 'es'].flatMap(x => Array.from({ length: 11 }, (_, i) => file(x, i)));
  const set = n => { part = n; tell.forEach(f => f(n)) }, keep = l => busy || (busy = (async () => {
    try { if (!('caches' in self)) return; const c = await caches.open(COPY), list = all(l), there = await Promise.all(list.map(u => c.match(u))), miss = list.filter((u, i) => !there[i]); set(1 - miss.length / list.length);
      for (const u of miss) { if (navigator.onLine === false) break; await c.add(u); set(part + 1 / list.length) } if (part > .999) set(1) } catch (e) { console.info('The Bible is not saved on this phone yet:', e.message) } finally { busy = null } })());
  const name = (b, l) => BOOKS[b - 1][l], ref = (r, l) => `${name(r.b, l)} ${r.c}${r.v ? ':' + r.v + (r.to > r.v ? '-' + r.to : '') : ''}`, parse = s => { const q = read(s); return q.list[0] && q.ch ? { b: q.list[0].n, c: q.ch, v: q.v, to: q.to } : null };
  return { read, load, swap, span, name, ref, parse, flat, copy: COPY, keep, part: () => part, onPart: f => tell.push(f) };
})();
if (typeof module !== 'undefined') module.exports = { BIBLE, BOOKS };
