// @ts-nocheck
// Project explainer animations, ported as-is from the hand-tuned canvas drafts.
// Each function draws one frame on an 800x450 virtual canvas:
//   t = seconds since the animation started, s = current step index, f = progress (0..1) within that step.
// Type checking is off for this file only: it is dense imperative canvas code that was
// tuned visually, and annotating every helper call would add noise without catching real bugs.

export type DrawFn = (t: number, s: number, f: number) => void;

export function makeExplainers(
  ex: CanvasRenderingContext2D,
): Record<string, DrawFn> {
  const C = {
    co: "#ff5a1f",
    te: "#ffdcb0",
    am: "#ffc21a",
    ink: "#fff8ef",
    mut: "#b3a499",
    pan: "#241b16",
    ln: "#46362c",
    bg: "#0a0a0a",
  };
  const rr = (x, y, w, h, r) => {
    ex.beginPath();
    if (ex.roundRect) ex.roundRect(x, y, w, h, r);
    else ex.rect(x, y, w, h);
  };
  const box = (x, y, w, h, fill, stroke, r) => {
    rr(x, y, w, h, r ?? 10);
    ex.fillStyle = fill;
    ex.fill();
    if (stroke) {
      ex.strokeStyle = stroke;
      ex.lineWidth = 2;
      ex.stroke();
    }
  };
  const tx = (s, x, y, c, sz, al) => {
    ex.fillStyle = c || C.ink;
    ex.font = (sz || 15) + "px Archivo,sans-serif";
    ex.textAlign = al || "center";
    ex.fillText(s, x, y);
  };
  const dot = (x, y, r, c, g) => {
    if (g) {
      ex.shadowColor = c;
      ex.shadowBlur = g;
    }
    ex.fillStyle = c;
    ex.beginPath();
    ex.arc(x, y, r, 0, 7);
    ex.fill();
    ex.shadowBlur = 0;
  };
  const line = (x1, y1, x2, y2, c, w, dash) => {
    ex.strokeStyle = c;
    ex.lineWidth = w || 2;
    ex.setLineDash(dash || []);
    ex.beginPath();
    ex.moveTo(x1, y1);
    ex.lineTo(x2, y2);
    ex.stroke();
    ex.setLineDash([]);
  };
  const lerp = (a, b, k) => a + (b - a) * k,
    cl = (x) => Math.max(0, Math.min(1, x)),
    ease = (x) => x * x * (3 - 2 * x);
  return {
    "finance-assistant"(t, s, f) {
      // Chat on the left, the read-only server in the middle, sources on the right.
      box(40, 50, 270, 350, C.pan, C.ln, 18);
      const say = (y, w, me, on, h = 30) =>
        box(
          me ? 296 - w : 54,
          y,
          w,
          h,
          on ? (me ? C.co : "#3a2c23") : "#2a201a",
          null,
          9,
        );
      say(70, 150, true, true);
      if (s >= 1) {
        say(112, 200, false, true, 62);
        [0, 1, 2].forEach((i) =>
          box(68, 124 + i * 16, 130 - i * 26, 6, C.mut, null, 3),
        );
      }
      if (s >= 2) {
        say(190, 176, true, true);
        box(54, 232, 200, 56, "#3a2c23", null, 9);
        const ok = s > 2 || f > 0.55;
        box(66, 246, 84, 28, ok ? C.co : "#4a382d", null, 6);
        box(158, 246, 84, 28, "#4a382d", null, 6);
        tx("\u2713", 108, 266, ok ? C.bg : C.mut, 16);
        tx("\u00d7", 200, 266, C.mut, 16);
      }
      if (s >= 3) {
        const k = ease(cl(f * 2));
        say(304 + (1 - k) * 30, 220, false, true, 78);
        [20, 44, 32, 58, 50, 66].forEach((h, i) =>
          box(
            72 + i * 30,
            372 + (1 - k) * 30 - h * 0.8 * k,
            18,
            h * 0.8 * k,
            i === 5 ? C.co : C.te,
            null,
            2,
          ),
        );
      }
      const live = s === 1 || s === 3;
      box(400, 170, 130, 110, C.pan, live ? C.co : C.ln, 14);
      tx("MCP", 465, 222, C.ink, 22);
      tx("read only", 465, 248, C.mut, 14);
      [
        ["Banks", 90],
        ["Crypto", 200],
        ["News", 310],
      ].forEach(([n, y], i) => {
        const on = s === 3 || (s === 1 && i < 2);
        line(530, 225, 620, y + 28, on ? C.co : C.ln, 2);
        box(620, y, 140, 56, C.pan, on ? C.te : C.ln, 10);
        tx(n, 690, y + 34, on ? C.ink : C.mut, 16);
        if (on) {
          const p = (t * 0.7 + i * 0.3) % 1;
          dot(lerp(620, 530, p), lerp(y + 28, 225, p), 5, C.te, 8);
        }
      });
      line(310, 225, 400, 225, live ? C.co : C.ln, 2);
      if (live) dot(lerp(400, 310, (t * 0.9) % 1), 225, 5, C.co, 8);
      if (s >= 2) {
        const cy = 345,
          a = t * (s === 2 ? 1 : 5);
        ex.strokeStyle = C.te;
        ex.lineWidth = 3;
        ex.beginPath();
        ex.arc(465, cy, 30, 0, 7);
        ex.stroke();
        line(465, cy, 465 + 20 * Math.sin(a), cy - 20 * Math.cos(a), C.co, 3);
        line(
          465,
          cy,
          465 + 12 * Math.sin(a / 12),
          cy - 12 * Math.cos(a / 12),
          C.ink,
          3,
        );
      }
    },
    scalpaca(t, s, f) {
      const N = 44,
        X = 60,
        W = 15.4;
      const p = (i) =>
        210 + 46 * Math.sin(i / 5) + 22 * Math.sin(i / 1.9 + 1) + i * 0.9;
      const lock = Math.floor(N * 0.8);
      const seen =
        s === 0 ? lerp(0, N, cl(f * 1.4)) : s === 1 ? lerp(4, lock, f) : lock;
      for (let i = 0; i < N; i++) {
        if (s === 0 && i > seen) break;
        const o = p(i),
          c = p(i + 1),
          up = c < o,
          locked = i >= lock;
        const al = locked ? 0.25 : s === 0 || i <= seen ? 1 : 0.3;
        ex.globalAlpha = al;
        const x = X + i * W;
        line(
          x + 5,
          Math.min(o, c) - 9,
          x + 5,
          Math.max(o, c) + 9,
          up ? C.te : C.co,
          1.5,
        );
        box(
          x,
          Math.min(o, c),
          10,
          Math.max(4, Math.abs(c - o)),
          up ? C.te : C.co,
          null,
          1,
        );
        ex.globalAlpha = 1;
      }
      const lx = X + lock * W - 4;
      line(lx, 80, lx, 330, C.mut, 1.5, [5, 6]);
      tx("locked", lx + 70, 74, C.mut, 14);
      const T = [
        [7, -1],
        [13, 1],
        [19, -1],
        [24, -1],
        [30, 1],
      ];
      T.forEach(([i, r]) => {
        if (s < 1 || i > seen || (s >= 3 && i !== 19)) return;
        const x = X + i * W + 5;
        ex.fillStyle = r > 0 ? C.te : C.co;
        ex.beginPath();
        ex.moveTo(x, p(i) - 30);
        ex.lineTo(x - 7, p(i) - 44);
        ex.lineTo(x + 7, p(i) - 44);
        ex.fill();
      });
      if (s === 1) line(X + seen * W + 5, 80, X + seen * W + 5, 330, C.am, 2);
      if (s >= 2) {
        const k = s === 2 ? ease(cl(f * 1.6)) : 1;
        const eq = [0, -10, 6, -6, -18, -30, -16, -34];
        ex.fillStyle = "rgba(255,90,31,.16)";
        ex.beginPath();
        eq.forEach((v, i) => ex.lineTo(60 + i * 76 * k, 382 - v - 4 - i * 2));
        [...eq].reverse().forEach((v, j) => {
          const i = eq.length - 1 - j;
          ex.lineTo(60 + i * 76 * k, 382 - v + 4 + i * 2);
        });
        ex.fill();
        eq.slice(1).forEach((v, i) =>
          line(
            60 + i * 76 * k,
            382 - eq[i],
            60 + (i + 1) * 76 * k,
            382 - v,
            C.co,
            2.5,
          ),
        );
        tx("−4.96 R", 700, 400, C.ink, 22);
      }
      if (s >= 3) {
        const i = 19,
          x = X + i * W + 5,
          k = ease(cl(f * 2));
        ex.strokeStyle = C.am;
        ex.lineWidth = 2;
        ex.beginPath();
        ex.arc(x, p(i), 34 * k, 0, 7);
        ex.stroke();
        [
          ["target", -62, C.te],
          ["entry", 0, C.ink],
          ["stop", 44, C.co],
        ].forEach(([n, d, c]) => {
          line(x, p(i) + d * k, x + 150 * k, p(i) + d * k, c, 1.5, [6, 5]);
          tx(n, x + 158, p(i) + d * k + 5, c, 14, "left");
        });
      }
    },
    "rl-cyclist"(t, s, f) {
      const X0 = 40,
        X1 = 760,
        elev = (x) =>
          300 -
          55 * Math.sin(x / 95) -
          30 * Math.sin(x / 37 + 1) -
          18 * Math.sin(x / 19);
      ex.fillStyle = "#241b16";
      ex.beginPath();
      ex.moveTo(X0, 400);
      for (let x = X0; x <= X1; x += 6) ex.lineTo(x, elev(x));
      ex.lineTo(X1, 400);
      ex.closePath();
      ex.fill();
      ex.strokeStyle = C.ln;
      ex.lineWidth = 2;
      ex.beginPath();
      for (let x = X0; x <= X1; x += 6)
        x === X0 ? ex.moveTo(x, elev(x)) : ex.lineTo(x, elev(x));
      ex.stroke();
      if (s === 0) {
        for (let i = 0; i < 6; i++) {
          const y = 60 + i * 14,
            o = (t * 60 + i * 90) % 720;
          line(X0 + o, y, X0 + o + 40, y, "rgba(179,164,153,.3)", 2);
        }
        tx("wind", X0, 50, C.mut, 13, "left");
      }
      const u = s === 0 ? 0 : Math.min(1, (s - 1 + f) / 2.6),
        cx = X0 + u * (X1 - X0),
        gx = X0 + u * 0.94 * (X1 - X0);
      const slope = (x) => elev(x - 3) - elev(x + 3);
      for (let x = X0; x < cx; x += 12) {
        const p = Math.max(0.25, Math.min(1, 0.62 + slope(x) * 0.09));
        box(x, 420 - p * 44, 9, p * 44, p > 0.7 ? C.co : C.te, null, 2);
      }
      tx("power every 10 m", X0, 440, C.mut, 12, "left");
      if (s >= 1) {
        dot(gx, elev(gx) - 10, 6, "#7d6a5d");
        if (s >= 3) tx("constant pace", gx, elev(gx) - 24, C.mut, 12);
      }
      dot(cx, elev(cx) - 10, 8, C.co, 16);
      if (s >= 2) {
        let w = 1;
        for (let x = X0; x < cx; x += 6)
          w = Math.max(
            0.05,
            Math.min(1, w - slope(x) * 0.0028 - 0.0004 + 0.0012),
          );
        box(600, 40, 160, 14, "#3a2c23", null, 7);
        box(600, 40, 160 * w, 14, w < 0.25 ? C.co : C.te, null, 7);
        tx("energy reserve", 600, 74, C.mut, 13, "left");
      }
      if (s === 3 && f > 0.5) {
        box(300, 40, 240, 54, "#3d1a0c", C.co, 12);
        tx("6.1% faster than constant pace", 420, 73, C.ink, 15);
      }
    },
    "rl-trading"(t, s, f) {
      const X0 = 50,
        X1 = 750,
        N = 70,
        h = (i) => {
          const v = Math.sin(i * 12.9898) * 43758.5453;
          return v - Math.floor(v);
        };
      if (s <= 1) {
        const pr = [];
        let v = 0;
        for (let i = 0; i < N; i++) {
          v += (h(i) - 0.47) * 9 + Math.sin(i / 9) * 2.2;
          pr.push(v);
        }
        const lo = Math.min(...pr),
          hi = Math.max(...pr),
          X = (i) => X0 + (i * (X1 - X0)) / (N - 1),
          Y = (v) => 200 - ((v - lo) / (hi - lo)) * 150;
        const k =
          s === 0 ? Math.max(2, Math.floor(N * Math.min(1, f * 1.3))) : N;
        ex.strokeStyle = C.mut;
        ex.lineWidth = 2;
        ex.beginPath();
        for (let i = 0; i < k; i++)
          i ? ex.lineTo(X(i), Y(pr[i])) : ex.moveTo(X(i), Y(pr[i]));
        ex.stroke();
        tx("price", X0, 40, C.mut, 13, "left");
        const rule = (i) => {
          const m = i >= 5 ? pr[i] - pr[i - 5] : 0;
          return m > 3 ? 1 : m < -3 ? -1 : 0;
        };
        const band = (y, fn, lab) => {
          tx(lab, X0, y - 8, C.mut, 13, "left");
          for (let i = 0; i < k; i++) {
            const q = fn(i),
              w = (X1 - X0) / (N - 1) + 1;
            if (!q) continue;
            ex.globalAlpha = Math.min(1, Math.abs(q));
            box(X(i) - w / 2, y, w, 26, q > 0 ? C.te : C.co, null, 0);
            ex.globalAlpha = 1;
          }
          line(X0, y + 28, X1, y + 28, C.ln, 1);
        };
        band(250, rule, "rule book: long / short / flat");
        if (s === 1) {
          band(
            320,
            (i) => {
              const r = rule(i),
                n = (h(i + 99) - 0.5) * 0.9;
              return Math.max(
                -1,
                Math.min(1, r * (0.55 + h(i + 7) * 0.5) + n * (r ? 0.3 : 0.6)),
              );
            },
            "PPO agent: adjusted position",
          );
          tx("penalty for drifting from the rules", X1, 390, C.am, 13, "right");
        }
        return;
      }
      if (s === 2) {
        const k = Math.min(1, f * 1.6),
          M = 90;
        let a = 0,
          b = 0;
        const A = [],
          B = [];
        for (let i = 0; i < M; i++) {
          a += (h(i + 3) - 0.5) * 7 + 1.6;
          b += (h(i + 51) - 0.5) * 7 + 0.7;
          A.push(a);
          B.push(b);
        }
        const lo = Math.min(...A, ...B),
          hi = Math.max(...A, ...B),
          X = (i) => X0 + (i * (X1 - X0)) / (M - 1),
          Y = (v) => 360 - ((v - lo) / (hi - lo)) * 270,
          n = Math.max(2, Math.floor(M * k));
        [
          [B, "#7d6a5d"],
          [A, C.co],
        ].forEach(([S, c]) => {
          ex.strokeStyle = c;
          ex.lineWidth = 3;
          ex.beginPath();
          for (let i = 0; i < n; i++)
            i ? ex.lineTo(X(i), Y(S[i])) : ex.moveTo(X(i), Y(S[i]));
          ex.stroke();
        });
        tx("equity, 2022–26", X0, 50, C.mut, 13, "left");
        if (k >= 1) {
          tx(
            "8-model team · Sharpe 1.55",
            X(M - 1),
            Y(A[M - 1]) - 14,
            C.ink,
            14,
            "right",
          );
          tx(
            "rules alone · 0.75",
            X(M - 1),
            Y(B[M - 1]) + 24,
            C.mut,
            13,
            "right",
          );
          tx(
            "Many variants were tested on this period: expect lower live results",
            400,
            420,
            C.am,
            13,
          );
        }
        return;
      }
      const W = 24,
        bw = (X1 - X0) / W,
        base = 240,
        cost = Math.min(1, f * 1.8) * 30;
      tx(
        f < 0.45 ? "weekly result before costs" : "after the spread",
        X0,
        50,
        f < 0.45 ? C.mut : C.co,
        14,
        "left",
      );
      line(X0, base, X1, base, C.ln, 1);
      for (let i = 0; i < W; i++) {
        const v =
          (h(i + 11) < 0.78 ? 1 : -1) * (8 + h(i + 5) * 30) * 0.6 + 6 - cost;
        const y = v > 0 ? base - v * 3 : base,
          hh = Math.abs(v) * 3;
        box(
          X0 + i * bw + 3,
          y,
          bw - 6,
          Math.max(1, hh),
          v > 0 ? C.te : C.co,
          null,
          2,
        );
      }
      if (f > 0.6)
        tx(
          "Next-15-minute prediction AUC: 0.51, a coin flip",
          400,
          420,
          C.mut,
          13,
        );
    },
    renoscope(t, s, f) {
      const L = [
        ["Raw sources", "#8a6a4a", 60],
        ["Cleaned · Parquet", "#d9c7b8", 150],
        ["Aggregated", "#ffc21a", 240],
      ];
      const src = ["Sales", "Towns", "Amenities", "Stations", "Risks"];
      src.forEach((n, i) => {
        box(30, 40 + i * 44, 110, 34, C.pan, s === 0 ? C.te : C.ln, 8);
        tx(n, 85, 62 + i * 44, C.ink, 13);
      });
      L.forEach(([n, c, y], i) => {
        const on = s >= i;
        box(190, y, 170, 64, on ? "#241b16" : C.pan, on ? c : C.ln, 10);
        tx(n, 275, y + 38, on ? C.ink : C.mut, 14);
        if (i < s + 1 && i > 0) {
          const p = (t * 0.8) % 1;
          dot(275, lerp(y - 26, y, p), 4, c, 8);
        }
      });
      if (s === 0) {
        for (let i = 0; i < 5; i++) {
          const p = (t * 0.7 + i / 5) % 1;
          dot(lerp(140, 190, p), lerp(57 + i * 44, 92, p), 4, "#8a6a4a", 8);
        }
      }
      if (s >= 1) tx("Spark", 380, 160, C.mut, 13, "left");
      const cx = 595,
        cy = 225,
        R = 175;
      for (let q = -12; q <= 12; q++)
        for (let r = -12; r <= 12; r++) {
          const x = cx + (q + r / 2) * 17,
            y = cy + r * 15;
          const a = Math.atan2(y - cy, x - cx),
            d = Math.hypot(x - cx, (y - cy) * 1.1);
          const lim = R * (0.86 + 0.14 * Math.cos(6 * a)) * (s >= 3 ? 1 : 0.98);
          if (d > lim) continue;
          const v =
            (Math.sin(q * 0.9 + r * 0.5) + Math.cos(q * 0.4 - r * 0.8) + 2) / 4;
          const on = s >= 2;
          ex.fillStyle = on
            ? v > 0.62
              ? "rgba(255,194,26," + (0.4 + v * 0.5) + ")"
              : "rgba(255,220,176," + (0.15 + v * 0.5) + ")"
            : "#33271f";
          ex.beginPath();
          ex.arc(x, y, 5, 0, 7);
          ex.fill();
        }
      if (s === 3) {
        const px = cx + 40,
          py = cy - 30,
          b = Math.sin(t * 4) * 3;
        dot(px, py + b, 8, C.co, 16);
        const a = ease(Math.min(1, f * 3));
        ex.globalAlpha = a;
        box(px - 90, py - 112, 210, 84, "#1d1511", "#57463a", 10);
        tx("12 rue des Lilas", px - 76, py - 86, C.ink, 14, "left");
        tx(
          "Sales nearby · services · risks",
          px - 76,
          py - 62,
          C.mut,
          12,
          "left",
        );
        ex.globalAlpha = 1;
      }
    },
    "agent-buddy"(t, s, f) {
      box(0, 0, 800, 40, "#070504");
      tx("Activities", 22, 26, C.mut, 14, "left");
      tx("Thu 14:32", 560, 26, C.ink, 14);
      const st = ["working", "needs you", "done", "error"],
        sc = [C.te, C.am, C.ink, C.co];
      for (let i = 0; i < 3; i++) {
        const bx = 360 + i * 44,
          on = s >= 2,
          k = on ? (s - 2 + i) % 4 : 0,
          c = on ? sc[k] : "#57463a",
          bob = k === 0 && on ? Math.sin(t * 8 + i) * 1.5 : 0;
        box(
          bx - 18,
          5,
          36,
          30,
          s === 3 && i === 0 ? "#1a1918" : "#0a0a0a",
          null,
          15,
        );
        box(bx - 10, 10 + bob, 20, 18, c, null, 5);
        ex.fillStyle = "#0a0a0a";
        if (on && k === 3) {
          tx("×", bx - 4, 24 + bob, "#0a0a0a", 11);
          tx("×", bx + 4, 24 + bob, "#0a0a0a", 11);
        } else if (on && k === 2) {
          tx("^", bx - 4, 25 + bob, "#0a0a0a", 12);
          tx("^", bx + 4, 25 + bob, "#0a0a0a", 12);
        } else {
          const bl = Math.sin(t * 3 + i) > 0.95 ? 1 : 4;
          ex.fillRect(bx - 6, 17 + bob, 3, bl);
          ex.fillRect(bx + 3, 17 + bob, 3, bl);
        }
        if (on && k === 1) tx("!", bx + 15, 14, C.am, 14);
        const wx = 60 + i * 240,
          wy = 230;
        box(wx, wy, 200, 150, C.pan, i === 0 && s >= 0 ? C.ln : C.ln, 12);
        tx("Session " + (i + 1), wx + 14, wy + 24, C.mut, 13, "left");
        for (let j = 0; j < 5; j++) {
          const ww =
            40 +
            ((j * 37 + i * 19 + Math.floor(t * (on && k === 0 ? 4 : 1))) % 110);
          box(
            wx + 14,
            wy + 40 + j * 20,
            ww,
            8,
            j % 2 ? "#3a2c23" : "#463529",
            null,
            4,
          );
        }
        if (s >= 1) {
          const p = (t * 0.7 + i * 0.33) % 1;
          dot(lerp(wx + 100, bx, p), lerp(wy, 36, p), 4, sc[on ? k : 0], 10);
          line(wx + 100, wy, bx, 38, "rgba(255,220,176,.12)", 2, [4, 6]);
        }
        if (s >= 2) tx(st[k], wx + 186, wy + 24, sc[k], 13, "right");
      }
      if (s === 3) {
        const a = ease(cl(f * 3));
        ex.globalAlpha = a;
        box(300, 52, 240, 150, "#1d1511", "#57463a", 12);
        tx("Session 1", 318, 80, C.ink, 15, "left");
        tx("Context 42k tokens", 318, 106, C.mut, 13, "left");
        tx("5-hour limit", 318, 134, C.mut, 13, "left");
        box(318, 142, 204, 8, "#3a2c23", null, 4);
        box(318, 142, 204 * 0.35, 8, C.te, null, 4);
        tx("Weekly limit", 318, 170, C.mut, 13, "left");
        box(318, 178, 204, 8, "#3a2c23", null, 4);
        box(318, 178, 204 * 0.6, 8, C.am, null, 4);
        ex.globalAlpha = 1;
        ex.fillStyle = C.ink;
        ex.beginPath();
        ex.moveTo(366, 30);
        ex.lineTo(366, 46);
        ex.lineTo(370, 42);
        ex.lineTo(374, 49);
        ex.lineTo(376, 48);
        ex.lineTo(372, 41);
        ex.lineTo(378, 41);
        ex.closePath();
        ex.fill();
      }
    },
    devsecops(t, s, f) {
      const N = ["Commit", "Build", "Scan", "Deploy", "Auth"],
        sub = ["GitLab", "Docker", "Secrets", "Google Cloud", "Keycloak"];
      const px = lerp(70, 730, cl((s + f) / 5));
      line(70, 130, 730, 130, C.ln, 3);
      line(70, 130, px, 130, C.te, 3);
      N.forEach((n, i) => {
        const x = 40 + i * 150,
          done = i < s || (i === s && f > 0.5),
          on = i === s;
        box(
          x,
          90,
          120,
          80,
          on ? "#3a2a14" : C.pan,
          done ? C.te : on ? C.co : C.ln,
          12,
        );
        tx(n, x + 60, 124, C.ink, 16);
        tx(sub[i], x + 60, 148, C.mut, 13);
        if (done)
          dot(x + 108, 92, 9, C.te), tx("✓", x + 108, 97, "#0a0a0a", 12);
      });
      dot(px, 130, 7, C.co, 16);
      if (s >= 2) {
        const sx = 310,
          sy = 250;
        ex.globalAlpha = s === 2 ? 0.4 + 0.6 * Math.abs(Math.sin(t * 3)) : 0.5;
        ex.strokeStyle = C.co;
        ex.lineWidth = 2;
        ex.beginPath();
        ex.moveTo(sx, sy);
        ex.lineTo(sx + 30, sy + 12);
        ex.lineTo(sx + 30, sy + 40);
        ex.quadraticCurveTo(sx + 28, sy + 70, sx, sy + 84);
        ex.quadraticCurveTo(sx - 28, sy + 70, sx - 30, sy + 40);
        ex.lineTo(sx - 30, sy + 12);
        ex.closePath();
        ex.stroke();
        ex.globalAlpha = 1;
        tx("secrets", sx, sy + 50, C.mut, 13);
      }
      if (s >= 3) {
        ex.strokeStyle = C.ln;
        ex.lineWidth = 2;
        ex.beginPath();
        ex.ellipse(560, 320, 170, 80, 0, 0, 7);
        ex.stroke();
        tx("Private Google Cloud", 560, 262, C.mut, 13);
        ["api", "web", "db"].forEach((n, i) => {
          const k = s > 3 ? 1 : ease(cl(f * 3 - i * 0.6));
          box(470 + i * 65, 300 + (1 - k) * -60, 56, 44, C.pan, C.te, 8);
          ex.globalAlpha = k;
          tx(n, 498 + i * 65, 328, C.ink, 14);
          ex.globalAlpha = 1;
        });
      }
      if (s >= 4) {
        box(380, 380, 90, 34, "#3d1a0c", C.co, 17);
        tx("Keycloak", 425, 402, C.ink, 13);
        for (let i = 0; i < 4; i++) {
          const p = (t * 0.6 + i / 4) % 1;
          const x =
              p < 0.5 ? lerp(230, 425, p * 2) : lerp(425, 500, (p - 0.5) * 2),
            y = p < 0.5 ? 397 : lerp(397, 350, (p - 0.5) * 2);
          dot(x, y, 5, p < 0.5 ? C.ink : C.te, 8);
        }
        tx("users", 210, 402, C.mut, 13, "right");
      }
    },
    mbse(t, s, f) {
      const B = [
        { n: "Requirement", x: 40, y: 60, w: 170, c: C.am },
        { n: "Vehicle", x: 300, y: 60, w: 170, c: C.te },
        { n: "Powertrain", x: 240, y: 250, w: 150, c: C.te },
        { n: "Battery", x: 420, y: 250, w: 150, c: C.te },
        { n: "Controller", x: 330, y: 360, w: 150, c: C.te },
        { n: "Engineering tools", x: 610, y: 150, w: 170, c: C.co },
      ];
      const vis = [1, s >= 1, s >= 1, s >= 1, s >= 1, s >= 3],
        K = [
          [0, 1, 0],
          [1, 2, 2],
          [1, 3, 2],
          [2, 4, 2],
          [3, 4, 2],
          [1, 5, 3],
        ];
      K.forEach(([a, b, ss]) => {
        if (s < ss) return;
        const A = B[a],
          Bb = B[b],
          k = s > ss ? 1 : ease(cl(f * 1.6));
        const x1 = A.x + A.w / 2,
          y1 = A.y + 56,
          x2 = Bb.x + Bb.w / 2,
          y2 = Bb.y;
        const ax = b === 5 ? A.x + A.w : x1,
          ay = b === 5 ? A.y + 28 : a === 0 ? A.y + 28 : y1,
          bx = b === 5 ? Bb.x : b === 1 ? Bb.x : x2,
          by = b === 5 ? Bb.y + 28 : b === 1 ? Bb.y + 28 : y2;
        line(
          ax,
          ay,
          lerp(ax, bx, k),
          lerp(ay, by, k),
          b === 5 ? C.co : C.ln,
          2,
          b === 5 ? [6, 6] : [],
        );
        if (b === 5 && s === 3) {
          const p = (t * 0.8) % 1;
          dot(lerp(ax, bx, p), lerp(ay, by, p), 5, C.co, 10);
        }
      });
      B.forEach((b, i) => {
        if (!vis[i]) return;
        const a =
          i > 0 && i < 5 && s === 1 ? ease(cl(f * 2 - (i - 1) * 0.25)) : 1;
        ex.globalAlpha = a;
        box(b.x, b.y, b.w, 56, C.pan, b.c, 10);
        tx(
          i === 0 ? "«requirement»" : i === 5 ? b.n : "part " + b.n,
          b.x + b.w / 2,
          b.y + 34,
          C.ink,
          14,
        );
        if (s >= 2 && i > 0 && i < 5) {
          ex.fillStyle = C.te;
          [
            [b.w / 2 - 6, -6],
            [b.w / 2 - 6, 50],
          ].forEach(([dx, dy]) => ex.fillRect(b.x + dx, b.y + dy, 12, 12));
        }
        ex.globalAlpha = 1;
      });
      if (s === 0) {
        const p = ease(cl(f * 1.5));
        box(40, 140, 170 * p, 8, C.am, null, 4);
        tx('"Range ≥ 400 km"', 125, 180, C.mut, 13);
      }
      if (s >= 2) tx("ports + connections", 650, 400, C.mut, 13);
    },
    "state-machine"(t, s, f) {
      const S = [
          { n: "Idle", x: 110, y: 110 },
          { n: "Running", x: 330, y: 110 },
          { n: "Paused", x: 330, y: 330 },
          { n: "Error", x: 110, y: 330 },
        ],
        seq = [0, 1, 2, 1, 3, 0],
        T = [
          [0, 1],
          [1, 2],
          [2, 1],
          [1, 3],
          [3, 0],
        ];
      const u = (t * 0.45) % seq.length,
        ci = Math.floor(u),
        k = ease(u % 1),
        a = S[seq[ci]],
        b = S[seq[(ci + 1) % seq.length]];
      T.forEach(([i, j]) => {
        const A = S[i],
          Bq = S[j],
          off = i === 2 || j === 2 ? (i === 2 ? -14 : 14) : 0;
        line(A.x + off, A.y, Bq.x + off, Bq.y, C.ln, 2);
      });
      S.forEach((q) => {
        const on = (q === a && k < 0.5) || (q === b && k >= 0.5);
        dot(q.x, q.y, 44, on ? "#3a2a14" : C.pan);
        ex.strokeStyle = on ? C.te : C.ln;
        ex.lineWidth = 2;
        ex.beginPath();
        ex.arc(q.x, q.y, 44, 0, 7);
        ex.stroke();
        tx(q.n, q.x, q.y + 5, on ? C.ink : C.mut, 15);
      });
      const off =
        seq[ci] === 2 || seq[(ci + 1) % 6] === 2
          ? seq[ci] === 2
            ? -14
            : 14
          : 0;
      dot(lerp(a.x, b.x, k) + off, lerp(a.y, b.y, k), 8, C.co, 16);
      box(520, 60, 240, 64, C.pan, s === 1 ? C.co : C.ln, 10);
      tx("Python driver", 640, 98, C.ink, 15);
      box(520, 170, 240, 64, C.pan, s === 1 ? C.co : C.ln, 10);
      tx("C++ engine", 640, 208, C.ink, 15);
      line(640, 124, 640, 170, C.ln, 2);
      if (s >= 2) {
        line(640, 234, 640, 300, C.te, 2, [6, 6]);
        const p = (t * 1.2) % 1;
        dot(640, lerp(234, 300, p), 5, C.te, 10);
        tx("WebSocket", 652, 272, C.mut, 13, "left");
      }
      if (s >= 3 || s === 0) {
        box(520, 300, 240, 110, C.pan, s === 3 ? C.te : C.ln, 10);
        tx("Simcenter Studio diagram", 640, 326, C.mut, 13);
        const nm = (k < 0.5 ? a : b).n;
        box(580, 340, 120, 48, "#3a2a14", C.te, 24);
        tx(nm, 640, 370, C.ink, 15);
      }
    },
    "nutrition-app"(t, s, f) {
      box(250, 20, 200, 410, "#0c0807", "#57463a", 28);
      box(262, 32, 176, 386, "#1a130f", null, 20);
      tx("Today", 350, 66, C.ink, 16);
      const rings = [
        [310, 130, C.co, "Workout", s >= 3 ? 0.8 : 0.3],
        [390, 130, C.te, "Meals", s >= 3 ? 0.65 : 0.2],
      ];
      rings.forEach(([x, y, c, n, v]) => {
        ex.strokeStyle = "#3a2c23";
        ex.lineWidth = 8;
        ex.beginPath();
        ex.arc(x, y, 28, 0, 7);
        ex.stroke();
        ex.strokeStyle = c;
        ex.beginPath();
        ex.arc(
          x,
          y,
          28,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * v * (s >= 3 ? ease(cl(f * 2)) : 1),
        );
        ex.stroke();
        tx(n, x, y + 50, C.mut, 12);
      });
      const meals = [
        "Breakfast · oats, banana",
        "Lunch · chicken, rice",
        "Snack · yogurt",
        "Dinner · salmon, greens",
      ];
      meals.forEach((m, i) => {
        const k = s >= 3 ? 1 : s === 2 ? cl(f * 4 - i) : 0;
        ex.globalAlpha = k;
        box(276, 210 + i * 48, 148, 38, "#1a1918", null, 8);
        tx(m, 286, 234 + i * 48, C.ink, 12, "left");
        ex.globalAlpha = 1;
      });
      if (s === 0) {
        tx("Goal: build strength", 350, 230, C.mut, 13);
        const p = ease(cl(f * 2));
        box(290, 250, 120 * p, 6, C.am, null, 3);
      }
      ex.strokeStyle = C.ln;
      ex.lineWidth = 2;
      ex.beginPath();
      ex.ellipse(620, 90, 90, 46, 0, 0, 7);
      ex.stroke();
      tx("Firebase", 620, 96, C.ink, 15);
      if (s >= 1) {
        for (let i = 0; i < 3; i++) {
          const p = (t * 0.6 + i / 3) % 1;
          dot(lerp(450, 540, p), lerp(140, 100, p), 4, C.am, 8);
        }
      }
      box(540, 250, 180, 90, C.pan, s === 2 ? C.co : C.ln, 10);
      tx("Python plan generator", 630, 290, C.ink, 14);
      tx("from user data", 630, 314, C.mut, 13);
      if (s >= 1) line(620, 136, 620, 250, C.ln, 2, [5, 6]);
      if (s >= 2) {
        const p = (t * 0.9) % 1;
        dot(lerp(540, 440, p), lerp(295, 280, p), 5, C.co, 10);
      }
    },
    "rescue-robot"(t, s, f) {
      box(30, 20, 740, 410, "#17110d", C.ln, 12);
      const O = [
        [200, 80, 60, 180],
        [360, 240, 180, 50],
        [560, 70, 50, 150],
        [470, 330, 40, 90],
      ];
      O.forEach((o) => box(o[0], o[1], o[2], o[3], "#33271f", null, 6));
      const goal = [700, 80];
      dot(goal[0], goal[1], 14 + 3 * Math.sin(t * 4), "rgba(255,90,31,.25)");
      dot(goal[0], goal[1], 8, C.co, 14);
      tx("target", goal[0], goal[1] + 30, C.mut, 13);
      const W = [
        [90, 380],
        [90, 300],
        [300, 300],
        [300, 190],
        [640, 235],
        [700, 120],
      ];
      let tot = 0;
      const sg = [];
      for (let i = 1; i < W.length; i++) {
        const d = Math.hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]);
        sg.push(d);
        tot += d;
      }
      const g = s === 0 ? 0 : cl((s - 1 + f) / 3) * tot;
      let acc = 0,
        x = W[0][0],
        y = W[0][1],
        ang = -Math.PI / 2;
      for (let i = 0; i < sg.length; i++) {
        if (acc + sg[i] >= g) {
          const k = (g - acc) / sg[i];
          x = lerp(W[i][0], W[i + 1][0], k);
          y = lerp(W[i][1], W[i + 1][1], k);
          ang = Math.atan2(W[i + 1][1] - W[i][1], W[i + 1][0] - W[i][0]);
          break;
        }
        acc += sg[i];
        x = W[i + 1][0];
        y = W[i + 1][1];
      }
      ex.strokeStyle = "rgba(255,220,176,.35)";
      ex.lineWidth = 2;
      ex.setLineDash([4, 6]);
      ex.beginPath();
      ex.moveTo(W[0][0], W[0][1]);
      acc = 0;
      for (let i = 0; i < sg.length && acc < g; i++) {
        const k = Math.min(1, (g - acc) / sg[i]);
        ex.lineTo(lerp(W[i][0], W[i + 1][0], k), lerp(W[i][1], W[i + 1][1], k));
        acc += sg[i];
      }
      ex.stroke();
      ex.setLineDash([]);
      if (s >= 1) {
        ex.fillStyle = "rgba(255,220,176,.14)";
        ex.beginPath();
        ex.moveTo(x, y);
        ex.arc(x, y, 90, ang - 0.45, ang + 0.45);
        ex.closePath();
        ex.fill();
        const r = (t * 120) % 90;
        ex.strokeStyle = "rgba(255,220,176,.5)";
        ex.beginPath();
        ex.arc(x, y, r, ang - 0.45, ang + 0.45);
        ex.stroke();
      }
      ex.save();
      ex.translate(x, y);
      ex.rotate(ang);
      const a = s === 0 ? ease(cl(f * 1.5)) : 1;
      const parts = [
        [-22, -20, 44, 9, "#57463a"],
        [-22, 11, 44, 9, "#57463a"],
        [-16, -12, 32, 24, C.te],
        [10, -6, 8, 12, C.ink],
      ];
      parts.forEach((p, i) => {
        const sp = (1 - a) * (60 + i * 20);
        box(
          p[0] + sp * Math.cos(i * 2),
          p[1] + sp * Math.sin(i * 2),
          p[2],
          p[3],
          p[4],
          null,
          3,
        );
      });
      ex.restore();
      if (s === 3 && f > 0.6) {
        tx("Target reached", goal[0] - 10, goal[1] + 56, C.co, 15);
      }
    },
  };
}

export const EXPLAINER_BG = "#0a0a0a";
