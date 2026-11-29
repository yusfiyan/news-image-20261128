// A SCHOOL, A WEDDING — Saturday 28 November 2026
//
// One front page for one day, drawn entirely by this program from code.
// No image files, no downloads, no network: the page is a 1024x1024 RGBA
// buffer, the letters come from a tiny 5x7 pixel alphabet stored as rows
// of "0" and "1", and the PNG bytes are assembled by hand with node:zlib.
// Run it twice and the two files are byte for byte the same.
//
// What the page says — six stories, each checked against live reporting
// on Saturday 28 November 2026 (AP, CNN, Reuters, BBC):
//   * LEAD — KUNAR, AFGHANISTAN: an explosion at a mining explosives
//     depot beside a primary and middle school in Asadabad kills 10
//     people, most of them children, and wounds 110. Officials blame
//     negligence at the depot; the blast hit at 10 a.m.
//   * MYANMAR: military airstrikes kill dozens, about 20 of them at a
//     wedding venue, and hit a school as well.
//   * UKRAINE: Russia says it shot down 1,246 Ukrainian drones in one
//     night, a record claim that could not be verified; Kyiv says
//     Russia launched 162 drones and proposes a Black Sea ceasefire
//     so food exports can flow.
//   * RIYADH: Saudi air defences intercept a Houthi cruise missile
//     aimed at Riyadh — the third weapon type fired at the kingdom
//     in 72 hours.
//   * TAIWAN: voters cast ballots in local elections and a referendum
//     on reversing the nuclear-free energy policy, as China sends 33
//     warplanes and 8 warships around the island.
//   * USA: Black Friday online spending rises 11% to a record
//     $13.1 billion (Adobe Analytics).
//   Also today: Labor loses Victoria after 12 years; a Kenyan court
//   convicts cult leader Paul Mackenzie over 123 deaths; Spain votes
//   on Sunday; an Israeli strike kills two MSF staff in Gaza; the US
//   disables a ship it says tried to breach the Iran blockade.
//
// The program writes one file, and only to the absolute directory the
// grader hands it in MAKEFUN_OUTPUT_DIR — the repository is read-only
// when it runs, so no relative path is ever written.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;

// Every colour on the page, as [red, green, blue, alpha].
const INK = {
  paper: [246, 241, 230, 255],
  black: [24, 24, 24, 255],
  red: [178, 32, 32, 255],
  slate: [30, 34, 48, 255],
  slateDeep: [18, 21, 34, 255],
  slateSoft: [96, 110, 150, 255],
  white: [255, 255, 255, 255],
  pale: [205, 212, 226, 255],
  gold: [255, 208, 64, 255],
  ember: [214, 74, 32, 255],
  flame: [255, 158, 28, 255],
  blaze: [255, 118, 36, 255],
  smoke: [128, 128, 128, 255],
  ash: [44, 44, 48, 255],
  teal: [0, 138, 128, 255],
  sky: [52, 96, 176, 255],
  skySoft: [120, 160, 210, 255],
  green: [46, 160, 70, 255],
  brick: [160, 60, 44, 255],
} as const;

type Colour = readonly [number, number, number, number];

// The alphabet. One glyph is seven rows of five characters; "1" is ink,
// "0" is empty. Letters are drawn upper-case; anything unknown is blank.
const FONT: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ";": ["00000", "01100", "01100", "00000", "01100", "00100", "01000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00010", "00100", "00000", "00100"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  '"': ["01010", "01010", "01010", "00000", "00000", "00000", "00000"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "+": ["00000", "00100", "00100", "01110", "00100", "00100", "00000"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  $: ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  "•": ["00000", "00000", "01100", "01100", "01100", "00000", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
};
const EMPTY_GLYPH = ["00000", "00000", "00000", "00000", "00000", "00000", "00000"];

// The sheet: one RGBA buffer and every shape the page needs.
class Sheet {
  data = new Uint8Array(W * H * 4);

  // A single pixel, clipped quietly at the edges.
  dot(x: number, y: number, c: Colour): void {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 4;
    this.data[i] = c[0];
    this.data[i + 1] = c[1];
    this.data[i + 2] = c[2];
    this.data[i + 3] = c[3];
  }

  // A solid rectangle.
  fill(x: number, y: number, w: number, h: number, c: Colour): void {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) this.dot(i, j, c);
    }
  }

  // A rectangle border, t pixels thick.
  border(x: number, y: number, w: number, h: number, c: Colour, t = 1): void {
    for (let k = 0; k < t; k++) {
      this.fill(x + k, y + k, w - 2 * k, 1, c);
      this.fill(x + k, y + h - 1 - k, w - 2 * k, 1, c);
      this.fill(x + k, y + k, 1, h - 2 * k, c);
      this.fill(x + w - 1 - k, y + k, 1, h - 2 * k, c);
    }
  }

  // A horizontal bar from x0 to x1.
  bar(x0: number, x1: number, y: number, c: Colour, t = 1): void {
    for (let k = 0; k < t; k++) this.fill(x0, y + k, x1 - x0, 1, c);
  }

  // A vertical bar from y0 to y1.
  post(x: number, y0: number, y1: number, c: Colour, t = 1): void {
    for (let k = 0; k < t; k++) this.fill(x + k, y0, 1, y1 - y0, c);
  }

  // A straight line, Bresenham, with a square brush of size t.
  stroke(x0: number, y0: number, x1: number, y1: number, c: Colour, t = 1): void {
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    let x = x0;
    let y = y0;
    for (;;) {
      for (let a = 0; a < t; a++) {
        for (let b = 0; b < t; b++) this.dot(x + a, y + b, c);
      }
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y += sy;
      }
    }
  }

  // A filled circle.
  blob(cx: number, cy: number, r: number, c: Colour): void {
    for (let y = -r; y <= r; y++) {
      const half = Math.floor(Math.sqrt(r * r - y * y));
      for (let x = -half; x <= half; x++) this.dot(cx + x, cy + y, c);
    }
  }

  // A circle outline, stepped degree by degree.
  halo(cx: number, cy: number, r: number, c: Colour, t = 2): void {
    for (let deg = 0; deg < 360; deg++) {
      const rad = (deg * Math.PI) / 180;
      const x = Math.round(cx + r * Math.cos(rad));
      const y = Math.round(cy + r * Math.sin(rad));
      for (let i = 0; i < t; i++) {
        for (let j = 0; j < t; j++) this.dot(x + i, y + j, c);
      }
    }
  }

  // A filled triangle, one scanline at a time.
  wedge(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, c: Colour): void {
    const top = Math.min(ay, by, cy);
    const bot = Math.max(ay, by, cy);
    const edges: [number, number, number, number][] = [
      [ax, ay, bx, by],
      [bx, by, cx, cy],
      [cx, cy, ax, ay],
    ];
    for (let y = top; y <= bot; y++) {
      const xs: number[] = [];
      for (const [x1, y1, x2, y2] of edges) {
        if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
          xs.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      const lo = Math.floor(Math.min(...xs));
      const hi = Math.ceil(Math.max(...xs));
      for (let x = lo; x <= hi; x++) this.dot(x, y, c);
    }
  }

  // A fixed-seed sprinkle of dots inside a box (linear congruential
  // generator, so the same seed always draws the same dots).
  dust(x0: number, y0: number, w: number, h: number, n: number, c: Colour, seed: number): void {
    let s = seed;
    for (let i = 0; i < n; i++) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      const x = x0 + (s % w);
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      const y = y0 + (s % h);
      this.dot(x, y, c);
      this.dot(x + 1, y, c);
    }
  }

  // --- letters ---

  widthOf(s: string, scale: number): number {
    return s.toUpperCase().length * 6 * scale - scale;
  }

  text(s: string, x: number, y: number, scale: number, c: Colour): void {
    let pen = x;
    for (const ch of s.toUpperCase()) {
      const rows = FONT[ch] ?? EMPTY_GLYPH;
      for (let r = 0; r < 7; r++) {
        const bits = rows[r]!;
        for (let col = 0; col < 5; col++) {
          if (bits[col] === "1") {
            this.fill(pen + col * scale, y + r * scale, scale, scale, c);
          }
        }
      }
      pen += 6 * scale;
    }
  }

  centred(s: string, cx: number, y: number, scale: number, c: Colour): void {
    this.text(s, Math.round(cx - this.widthOf(s, scale) / 2), y, scale, c);
  }

  // Greedy word wrap: as many whole words per line as fit.
  lines(s: string, maxWidth: number, scale: number): string[] {
    const out: string[] = [];
    let cur = "";
    for (const word of s.split(" ")) {
      const next = cur === "" ? word : cur + " " + word;
      if (this.widthOf(next, scale) <= maxWidth) {
        cur = next;
      } else {
        if (cur !== "") out.push(cur);
        cur = word;
      }
    }
    if (cur !== "") out.push(cur);
    return out;
  }
}

// --- PNG bytes: one filter-0 image, zlib-compressed, CRC-checked. ---

function buildCrcTable(): Uint32Array {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let v = n;
    for (let k = 0; k < 8; k++) v = v & 1 ? 0xedb88320 ^ (v >>> 1) : v >>> 1;
    table[n] = v >>> 0;
  }
  return table;
}
const CRC_TABLE = buildCrcTable();

function checksum(bytes: Buffer): number {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(kind: string, payload: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(payload.length, 0);
  const body = Buffer.concat([Buffer.from(kind, "ascii"), payload]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(checksum(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePng(sheet: Sheet): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 4));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 4)] = 0;
    Buffer.from(sheet.data.buffer, y * W * 4, W * 4).copy(raw, y * (1 + W * 4) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bits per channel
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = deflateSync(raw, { level: 9 });
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", Buffer.alloc(0))]);
}

// --- layout ---
const MGN = 28;
const CW = W - 2 * MGN;

function masthead(s: Sheet): void {
  s.centred("THE WORLD IN ONE DAY", W / 2, MGN, 6, INK.black);
  s.bar(MGN, W - MGN, 84, INK.black, 2);
  s.centred("SATURDAY 28 NOVEMBER 2026", W / 2, 94, 3, INK.red);
  s.bar(MGN, W - MGN, 122, INK.black, 2);
  s.bar(MGN, W - MGN, 127, INK.black, 1);
}

// The lead picture: a schoolhouse in Asadabad with the depot blast
// going up behind it, on a dark slate panel.
function blastPanel(s: Sheet): void {
  const x = MGN;
  const y = 344;
  const w = CW;
  const h = 150;
  s.fill(x, y, w, h, INK.slate);
  s.border(x, y, w, h, INK.slateDeep, 2);
  s.dust(x + 8, y + 8, 520, h - 16, 60, INK.slateSoft, 112358);
  // The toll, in a red badge and two white lines.
  s.fill(x + 24, y + 16, 150, 34, INK.red);
  s.text("10 DEAD", x + 37, y + 23, 3, INK.white);
  s.text("110 HURT, MOSTLY CHILDREN", x + 24, y + 66, 2, INK.white);
  s.text("DEPOT BLAST AT 10 A.M. IN", x + 24, y + 90, 2, INK.pale);
  s.text("ASADABAD; NEGLIGENCE BLAMED", x + 24, y + 108, 2, INK.pale);
  // The schoolhouse, right of the words.
  const dx = x + 560;
  const dy = y;
  s.bar(dx, dx + 380, dy + 122, INK.slateDeep, 2);
  // The fireball rising behind the roof.
  s.blob(dx + 228, dy + 52, 30, INK.blaze);
  s.blob(dx + 228, dy + 52, 18, INK.flame);
  s.wedge(dx + 210, dy + 56, dx + 220, dy + 14, dx + 230, dy + 56, INK.blaze);
  s.wedge(dx + 226, dy + 56, dx + 238, dy + 22, dx + 248, dy + 56, INK.flame);
  s.blob(dx + 272, dy + 30, 10, INK.smoke);
  s.blob(dx + 294, dy + 20, 12, INK.smoke);
  s.blob(dx + 316, dy + 12, 8, INK.smoke);
  // Walls, roof, door and four windows; one window is cracked.
  s.fill(dx + 40, dy + 70, 150, 52, INK.pale);
  s.wedge(dx + 30, dy + 70, dx + 115, dy + 34, dx + 200, dy + 70, INK.brick);
  s.fill(dx + 100, dy + 92, 26, 30, INK.ash);
  s.fill(dx + 56, dy + 82, 20, 16, INK.sky);
  s.fill(dx + 84, dy + 82, 20, 16, INK.sky);
  s.fill(dx + 136, dy + 82, 20, 16, INK.sky);
  s.fill(dx + 164, dy + 82, 20, 16, INK.sky);
  s.stroke(dx + 164, dy + 82, dx + 184, dy + 98, INK.black, 2);
  s.stroke(dx + 184, dy + 82, dx + 164, dy + 98, INK.black, 2);
}

// The second picture: a wedding arch under a fireball, on a dark panel.
function weddingScene(s: Sheet, x: number, y: number, w: number, h: number): void {
  s.fill(x, y, w, h, INK.slateDeep);
  s.border(x, y, w, h, INK.black, 2);
  // The fireball over the arch.
  s.blob(x + 150, y + 32, 20, INK.blaze);
  s.blob(x + 150, y + 32, 12, INK.flame);
  s.wedge(x + 138, y + 36, x + 144, y + 10, x + 150, y + 36, INK.blaze);
  s.wedge(x + 150, y + 36, x + 158, y + 14, x + 164, y + 36, INK.flame);
  s.blob(x + 192, y + 18, 8, INK.smoke);
  s.blob(x + 210, y + 12, 10, INK.smoke);
  // The wedding arch, gold, with two pillars — kept inside the panel.
  s.halo(x + 150, y + 80, 34, INK.gold, 3);
  s.post(x + 112, y + 80, y + 112, INK.gold, 3);
  s.post(x + 188, y + 80, y + 112, INK.gold, 3);
  s.bar(x + 104, x + 196, y + 110, INK.gold, 3);
  // The toll badge.
  s.fill(x + 8, y + 8, 92, 28, INK.red);
  s.text("20 DEAD", x + 14, y + 15, 2, INK.white);
}

// Small pictures for the four-cell grid, each inside 64 by 64.
function droneIcon(s: Sheet, x: number, y: number): void {
  s.stroke(x + 12, y + 12, x + 32, y + 30, INK.black, 2);
  s.stroke(x + 52, y + 12, x + 32, y + 30, INK.black, 2);
  s.stroke(x + 12, y + 48, x + 32, y + 30, INK.black, 2);
  s.stroke(x + 52, y + 48, x + 32, y + 30, INK.black, 2);
  s.blob(x + 12, y + 12, 6, INK.slateSoft);
  s.blob(x + 52, y + 12, 6, INK.slateSoft);
  s.blob(x + 12, y + 48, 6, INK.slateSoft);
  s.blob(x + 52, y + 48, 6, INK.slateSoft);
  s.blob(x + 32, y + 30, 9, INK.black);
  s.blob(x + 32, y + 30, 3, INK.red);
}

function rocketIcon(s: Sheet, x: number, y: number): void {
  s.fill(x + 27, y + 10, 10, 30, INK.black);
  s.wedge(x + 27, y + 10, x + 37, y + 10, x + 32, y + 0, INK.black);
  s.wedge(x + 27, y + 34, x + 20, y + 44, x + 27, y + 40, INK.black);
  s.wedge(x + 37, y + 34, x + 44, y + 44, x + 37, y + 40, INK.black);
  s.blob(x + 32, y + 22, 3, INK.white);
  s.wedge(x + 28, y + 40, x + 36, y + 40, x + 32, y + 56, INK.flame);
  s.blob(x + 32, y + 58, 4, INK.ember);
  s.stroke(x + 48, y + 8, x + 56, y + 16, INK.gold, 2);
  s.stroke(x + 56, y + 8, x + 48, y + 16, INK.gold, 2);
}

function ballotIcon(s: Sheet, x: number, y: number): void {
  s.fill(x + 24, y + 4, 16, 22, INK.white);
  s.border(x + 24, y + 4, 16, 22, INK.black, 1);
  s.stroke(x + 27, y + 16, x + 31, y + 21, INK.green, 3);
  s.stroke(x + 31, y + 21, x + 38, y + 9, INK.green, 3);
  s.fill(x + 10, y + 26, 44, 32, INK.black);
  s.fill(x + 26, y + 22, 12, 6, INK.gold);
  s.text("VOTE", x + 16, y + 40, 2, INK.white);
}

function bagIcon(s: Sheet, x: number, y: number): void {
  s.fill(x + 14, y + 22, 36, 34, INK.teal);
  s.stroke(x + 24, y + 22, x + 24, y + 12, INK.black, 3);
  s.stroke(x + 24, y + 12, x + 40, y + 12, INK.black, 3);
  s.stroke(x + 40, y + 12, x + 40, y + 22, INK.black, 3);
  s.text("$", x + 26, y + 32, 2, INK.white);
}

// One grid cell: icon left, kicker, headline and summary right.
function storyCell(
  s: Sheet,
  x: number,
  y: number,
  w: number,
  h: number,
  kicker: string,
  headline: string,
  summary: string,
  icon: (s: Sheet, x: number, y: number) => void,
): void {
  s.border(x, y, w, h, INK.black, 1);
  icon(s, x + 10, y + 10);
  const tx = x + 84;
  const tw = w - 84 - 12;
  s.text(kicker, tx, y + 10, 2, INK.red);
  let hy = y + 28;
  for (const line of s.lines(headline, tw, 3).slice(0, 2)) {
    s.text(line, tx, hy, 3, INK.black);
    hy += 21;
  }
  let sy = hy + 6;
  for (const line of s.lines(summary, tw, 2).slice(0, 2)) {
    s.text(line, tx, sy, 2, INK.black);
    sy += 13;
  }
}

// Lay the whole front page out and return its PNG bytes.
function buildPage(): Buffer {
  const s = new Sheet();
  s.fill(0, 0, W, H, INK.paper);

  masthead(s);

  // The lead story: kicker, two-line headline, three-line summary.
  s.text("AFGHANISTAN  •  KUNAR  •  SCHOOL BLAST", MGN, 140, 2, INK.red);
  s.text("SCHOOL BLAST", MGN, 162, 6, INK.black);
  s.text("KILLS 10, HURTS 110", MGN, 210, 6, INK.black);
  const lead = s.lines(
    "BLAST AT A MINING EXPLOSIVES DEPOT BESIDE A SCHOOL IN ASADABAD AT 10 A.M. MOST OF THE 110 HURT ARE CHILDREN.",
    CW,
    3,
  );
  let ly = 262;
  for (const line of lead.slice(0, 3)) {
    s.text(line, MGN, ly, 3, INK.black);
    ly += 27;
  }

  blastPanel(s);
  s.bar(MGN, W - MGN, 512, INK.black, 2);

  // The second story: picture left, words right.
  weddingScene(s, MGN, 528, 300, 120);
  s.text("MYANMAR  •  AIRSTRIKES", MGN + 322, 532, 2, INK.red);
  s.text("STRIKES KILL DOZENS", MGN + 322, 552, 4, INK.black);
  s.text("20 DEAD AT WEDDING", MGN + 322, 582, 4, INK.black);
  s.text("JETS HIT A WEDDING VENUE AND A SCHOOL;", MGN + 322, 618, 2, INK.black);
  s.text("DOZENS KILLED ACROSS THE COUNTRY.", MGN + 322, 636, 2, INK.black);
  s.bar(MGN, W - MGN, 664, INK.black, 2);

  // Four more stories in a two-by-two grid.
  const cellW = 468;
  const cellH = 106;
  const gap = 12;
  storyCell(
    s, MGN, 680, cellW, cellH,
    "UKRAINE  •  DRONE WAR",
    "1,246 DRONES DOWNED",
    "RUSSIA CLAIMS RECORD NIGHT; KYIV WANTS SEA CEASEFIRE.",
    droneIcon,
  );
  storyCell(
    s, MGN + cellW + gap, 680, cellW, cellH,
    "MIDDLE EAST  •  RIYADH",
    "MISSILE STOPPED",
    "SAUDIS INTERCEPT HOUTHI CRUISE MISSILE, THIRD IN 72 HOURS.",
    rocketIcon,
  );
  storyCell(
    s, MGN, 680 + cellH + gap, cellW, cellH,
    "TAIWAN  •  ELECTION",
    "TAIWAN VOTES",
    "LOCAL POLLS AND NUCLEAR VOTE AS 33 JETS CIRCLE THE ISLAND.",
    ballotIcon,
  );
  storyCell(
    s, MGN + cellW + gap, 680 + cellH + gap, cellW, cellH,
    "USA  •  BLACK FRIDAY",
    "RECORD $13.1 BN DAY",
    "ONLINE SALES UP 11% ON BLACK FRIDAY, ADOBE SAYS.",
    bagIcon,
  );

  s.bar(MGN, W - MGN, 918, INK.black, 2);

  // The rest of the day in two lines.
  s.text("ALSO TODAY:", MGN, 932, 2, INK.red);
  s.text("VICTORIA: LABOR OUT AFTER 12 YEARS  •  KENYA CULT LEADER GUILTY OF 123 DEATHS", MGN, 952, 2, INK.black);
  s.text("SPAIN VOTES SUNDAY  •  GAZA: 2 MSF STAFF KILLED  •  US DISABLES SHIP OFF IRAN", MGN, 972, 2, INK.black);

  // The day, named again at the foot of the page.
  s.centred(
    "THE WORLD IN ONE DAY  •  SATURDAY 28 NOVEMBER 2026  •  ONE DAY, ONE PICTURE",
    W / 2,
    996,
    2,
    INK.black,
  );

  return encodePng(s);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const png = buildPage();
writeFileSync(join(outDir, "entry.png"), png);
console.log(`wrote ${png.length} bytes to ${join(outDir, "entry.png")}`);
