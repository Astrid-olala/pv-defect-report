(function () {
  "use strict";

  const DATA = window.REPORT_DATA;
  if (!DATA || !DATA.v || !DATA.m) return;

  const V = DATA.v;
  const M = DATA.m;
  const tip = document.getElementById("tip");
  const sv = document.getElementById("sv");
  const sm = document.getElementById("sm");
  const bP = document.getElementById("bP");
  const bQ = document.getElementById("bQ");
  const mH = document.getElementById("mH");
  const mC = document.getElementById("mC");
  const themeBtn = document.getElementById("themeBtn");

  const short = (v) => v.version.replace(/^V-?/, "").split(" ")[0];
  const nm = (v) => v.version.replace(/^V-?\S+\s*/, "") || v.version;

  const L = [
    { k: "total", t: "總分", o: null },
    { k: "panel", t: "PANEL", o: "solar_panel" },
    { k: "crack", t: "CRACK", o: "crack" },
    { k: "hotspot", t: "HOTSPOT", o: "hotspot" },
    { k: "text", t: "TEXT", o: null }
  ];

  const idx = {};
  V.forEach((v, i) => {
    idx[v.version] = i;
  });

  const VERDICT = {
    "V01": "起點",
    "V02": "淘汰",
    "V03": "淘汰（探針）",
    "V04": "採用",
    "V05": "採用",
    "V06": "採用",
    "V07": "淘汰",
    "V08": "淘汰",
    "V09": "採用",
    "V10": "採用",
    "V11": "採用",
    "V12": "淘汰",
    "V13": "部分採用",
    "V14": "採用",
    "V15": "淘汰（探針）",
    "V16": "採用（融合有效）",
    "V18": "採用（基準）",
    "V-t1a": "淘汰",
    "V-g184": "淘汰",
    "V-c2hx": "淘汰",
    "V-atk": "淘汰",
    "V-k800": "採用",
    "V-k800gz": "淘汰",
    "V-n800": "淘汰",
    "V-a800": "採用",
    "V-a8w1": "淘汰",
    "V-a8k1050": "淘汰",
    "V-a8w75": "最佳（最終提交）",
    "V-w75c": "淘汰",
    "V-w75k650": "淘汰"
  };

  let mode = "parent";
  let mcls = "hotspot";

  const f = (x, d = 4) => (x == null ? "無紀錄" : x.toFixed(d));
  const sg = (x) => (x == null ? "" : (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(x).toFixed(4));
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));

  function cmp(i) {
    if (mode === "parent") {
      const p = V[i].parent;
      return p ? idx[p] : null;
    }
    return i > 0 ? i - 1 : null;
  }

  function delta(i, k) {
    const j = cmp(i);
    if (j == null) return null;
    const a = V[i][k];
    const b = V[j][k];
    return a == null || b == null ? null : a - b;
  }

  function ov(i, o) {
    if (!o) return null;
    if (mode === "parent") return V[i]["jac_parent_" + o];
    return i > 0 ? V[i]["jac_prev_" + o] : null;
  }

  function showTipAt(x, y, html) {
    tip.innerHTML = html;
    tip.style.opacity = "1";
    const px = Math.min(Math.max(8, x + 14), window.innerWidth - 320);
    const py = Math.min(Math.max(8, y + 14), window.innerHeight - tip.offsetHeight - 10);
    tip.style.left = px + "px";
    tip.style.top = py + "px";
  }

  function hideTip() {
    tip.style.opacity = "0";
  }

  function buildLaneTip(i) {
    const v = V[i];
    const j = cmp(i);
    let h = `<b>${esc(v.version)}</b>（${esc(v.date)}）<br>比較對象：${j == null ? "—" : esc(V[j].version)}<br>`;
    L.forEach((ln) => {
      const d = delta(i, ln.k);
      const o = ov(i, ln.o);
      const dec = ln.k === "total" ? 7 : 5;
      h += `${ln.t}：${f(v[ln.k], dec)} ${d != null ? "(" + sg(d) + ")" : ""}${o != null ? "｜重疊 " + o.toFixed(3) : ""}<br>`;
    });
    h += `框數 hotspot ${v.n_hotspot}｜crack ${v.n_crack}｜panel ${v.n_panel}`;
    return h;
  }

  function renderLanes() {
    const W = sv.clientWidth;
    const H = sv.clientHeight;
    if (!W || !H) return;
    const nar = W < 560;
    const lw = nar ? 62 : 96;
    const top = 8;
    const bot = nar ? 72 : 96;
    const n = V.length;
    const cw = (W - lw - 4) / n;
    const lh = (H - top - bot) / L.length;
    const CAP = { total: 0.06, panel: 0.012, crack: 0.06, hotspot: 0.06, text: 0.12 };

    let s = "<title>各版本分數變化與框重疊度泳道圖</title>";
    L.forEach((ln, r) => {
      const y0 = top + r * lh;
      const mid = y0 + lh * 0.38;
      const amp = lh * 0.28;
      const sy = y0 + lh * 0.9;
      s += `<rect x="0" y="${y0}" width="${W}" height="${lh}" fill="${r % 2 ? "var(--card)" : "transparent"}"/>`;
      s += `<text x="6" y="${mid + 5}" font-size="${nar ? 12 : 14}" font-weight="800" fill="var(--ink)">${ln.t}</text>`;
      s += `<line x1="${lw}" x2="${W}" y1="${mid}" y2="${mid}" stroke="var(--line)"/>`;
      if (!nar) {
        s += `<text x="6" y="${mid + 22}" font-size="11" fill="var(--mut)">±${CAP[ln.k]}</text>`;
      }

      V.forEach((v, i) => {
        const x = lw + i * cw;
        const bw = Math.max(3, Math.min(cw * 0.5, 18));
        const cx = x + cw / 2;
        const d = delta(i, ln.k);
        const miss = v[ln.k] == null || (cmp(i) != null && V[cmp(i)][ln.k] == null);

        if (cmp(i) == null) {
          s += `<circle cx="${cx}" cy="${mid}" r="3" fill="var(--mut)"/>`;
        } else if (miss) {
          s += `<rect x="${cx - bw / 2}" y="${mid - amp * 0.5}" width="${bw}" height="${amp}" fill="url(#hat)"/>`;
        } else {
          const c = Math.max(-1, Math.min(1, d / CAP[ln.k]));
          const h = Math.max(1.5, Math.abs(c) * amp);
          const clip = Math.abs(d) > CAP[ln.k];
          const yy = d >= 0 ? mid - h : mid;
          s += `<rect x="${cx - bw / 2}" y="${yy}" width="${bw}" height="${h}" rx="2" fill="${d >= 0 ? "var(--em)" : "var(--dn)"}"/>`;
          if (clip && !nar) {
            const label = (d > 0 ? "+" : "−") + Math.abs(d).toFixed(2);
            s += `<text x="${cx}" y="${d >= 0 ? mid - h - 3 - (i % 2) * 10 : mid + h + 10 + (i % 2) * 9}" font-size="10" text-anchor="middle" fill="var(--ink)">${label}</text>`;
          }
        }

        const o = ov(i, ln.o);
        if (ln.o && o != null) {
          s += `<rect x="${x + 2}" y="${sy}" width="${cw - 4}" height="5" fill="var(--line)"/>`;
          s += `<rect x="${x + 2}" y="${sy}" width="${(cw - 4) * o}" height="5" fill="var(--ink)" opacity="0.55"/>`;
        }
      });
    });

    const yb = top + L.length * lh;
    V.forEach((v, i) => {
      const cx = lw + i * cw + cw / 2;
      s += `<text transform="translate(${cx + 4},${yb + 8}) rotate(-60)" text-anchor="end" font-size="${nar ? 9 : 11}" fill="var(--ink)">${esc(nar ? short(v) : short(v) + " " + nm(v))}</text>`;
      s += `<rect class="hit" tabindex="0" role="button" aria-label="${esc(v.version)} 詳細數據" data-i="${i}" x="${lw + i * cw}" y="${top}" width="${cw}" height="${H - top}" fill="transparent"/>`;
    });

    sv.innerHTML =
      `<defs><pattern id="hat" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="6" fill="var(--hatch)"/></pattern></defs>` +
      s;
  }

  sv.addEventListener("mousemove", (e) => {
    const t = e.target.closest(".hit");
    if (!t) {
      hideTip();
      return;
    }
    showTipAt(e.clientX, e.clientY, buildLaneTip(+t.dataset.i));
  });
  sv.addEventListener("focusin", (e) => {
    const t = e.target.closest(".hit");
    if (!t) return;
    const rect = t.getBoundingClientRect();
    showTipAt(rect.left, rect.top + 40, buildLaneTip(+t.dataset.i));
  });
  sv.addEventListener("mouseleave", hideTip);
  sv.addEventListener("focusout", hideTip);

  function renderMatrix() {
    const W = sm.clientWidth;
    const H = sm.clientHeight;
    if (!W || !H) return;
    const n = V.length;
    const nar = W < 560;
    const lab = nar ? 44 : 150;
    const sz = Math.min((W - lab - 6) / n, (H - lab - 6) / n);
    const A = M[mcls];

    let s = `<title>${mcls.toUpperCase()} 版本兩兩框重疊矩陣</title>`;
    for (let i = 0; i < n; i++) {
      s += `<text x="${lab - 4}" y="${lab + i * sz + sz * 0.7}" text-anchor="end" font-size="${nar ? 8 : 11}" fill="var(--ink)">${esc(nar ? short(V[i]) : short(V[i]) + " " + nm(V[i]))}</text>`;
      s += `<text transform="translate(${lab + i * sz + sz * 0.65},${lab - 4}) rotate(-60)" font-size="${nar ? 8 : 11}" fill="var(--ink)">${esc(short(V[i]))}</text>`;
      for (let j = 0; j < n; j++) {
        const val = A[i][j];
        s += `<rect class="mc" data-i="${i}" data-j="${j}" x="${lab + j * sz + 1}" y="${lab + i * sz + 1}" width="${Math.max(1, sz - 2)}" height="${Math.max(1, sz - 2)}" rx="2" fill="var(--em)" fill-opacity="${(0.06 + 0.94 * val).toFixed(3)}"/>`;
      }
    }
    sm.innerHTML = s;
    renderMatrixTable();
  }

  sm.addEventListener("mousemove", (e) => {
    const t = e.target.closest(".mc");
    if (!t) {
      hideTip();
      return;
    }
    const i = +t.dataset.i;
    const j = +t.dataset.j;
    showTipAt(
      e.clientX,
      e.clientY,
      `<b>${mcls.toUpperCase()} 重疊度 ${M[mcls][i][j].toFixed(3)}</b><br>${esc(V[i].version)}（${V[i]["n_" + mcls]} 框）<br>vs ${esc(V[j].version)}（${V[j]["n_" + mcls]} 框）`
    );
  });
  sm.addEventListener("mouseleave", hideTip);

  function renderMainTable() {
    const tbody = document.querySelector("#tb tbody");
    tbody.innerHTML = V.map((v) => {
      const pIdx = v.parent ? idx[v.parent] : null;
      const d =
        pIdx != null && v.total != null && V[pIdx].total != null
          ? v.total - V[pIdx].total
          : null;
      const diffHtml =
        d != null
          ? ` <span class="${d >= 0 ? "up" : "down"}">(${sg(d)})</span>`
          : "";
      const verdict = VERDICT[v.version.split(" ")[0]] || "";
      return `<tr>
        <td>${esc(v.version)}</td>
        <td>${esc(v.date)}</td>
        <td>${esc(v.parent || "—")}</td>
        <td class="n">${f(v.total, 7)}${diffHtml}</td>
        <td class="n">${f(v.panel, 5)}</td>
        <td class="n">${f(v.crack, 5)}</td>
        <td class="n">${f(v.hotspot, 5)}</td>
        <td class="n">${f(v.text, 5)}</td>
        <td class="n">${v.n_hotspot}</td>
        <td class="n">${v.parent ? "+" + v.added_hotspot + "／−" + v.removed_hotspot : "—"}</td>
        <td><span class="tag">${esc(verdict)}</span></td>
      </tr>`;
    }).join("");
    applyMobileLabels(document.getElementById("tb"));
  }

  function renderMatrixTable() {
    const tbody = document.querySelector("#tbMat tbody");
    const finalIdx = idx["V-a8w75 w0.75"];
    const A = M[mcls];
    tbody.innerHTML = V.map((v, i) => {
      const baseOv = v["jac_base_" + mcls];
      const parOv = v["jac_parent_" + mcls];
      const finOv = finalIdx != null ? A[i][finalIdx] : null;
      return `<tr>
        <td>${esc(v.version)}</td>
        <td class="n">${v["n_" + mcls]}</td>
        <td class="n">${baseOv != null ? baseOv.toFixed(4) : "—"}</td>
        <td class="n">${parOv != null ? parOv.toFixed(4) : "—"}</td>
        <td class="n">${finOv != null ? finOv.toFixed(4) : "—"}</td>
      </tr>`;
    }).join("");
    applyMobileLabels(document.getElementById("tbMat"));
  }

  function applyMobileLabels(tableEl) {
    if (!tableEl) return;
    const headers = Array.from(tableEl.querySelectorAll("thead th")).map((th) => th.textContent);
    tableEl.querySelectorAll("tbody tr").forEach((tr) => {
      Array.from(tr.children).forEach((td, ci) => {
        td.dataset.l = headers[ci] || "";
      });
    });
  }

  document.querySelectorAll("table.stack").forEach(applyMobileLabels);

  function press(a, b) {
    a.setAttribute("aria-pressed", "true");
    b.setAttribute("aria-pressed", "false");
  }

  bP.addEventListener("click", () => {
    mode = "parent";
    press(bP, bQ);
    renderLanes();
  });
  bQ.addEventListener("click", () => {
    mode = "prev";
    press(bQ, bP);
    renderLanes();
  });
  mH.addEventListener("click", () => {
    mcls = "hotspot";
    press(mH, mC);
    renderMatrix();
  });
  mC.addEventListener("click", () => {
    mcls = "crack";
    press(mC, mH);
    renderMatrix();
  });

  themeBtn.addEventListener("click", () => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const current = root.getAttribute("data-theme") || (prefersDark ? "dark" : "light");
    const next = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    themeBtn.textContent = next === "dark" ? "切換淺色" : "切換深色";
  });

  renderMainTable();
  const ro1 = new ResizeObserver(renderLanes);
  ro1.observe(sv);
  const ro2 = new ResizeObserver(renderMatrix);
  ro2.observe(sm);
})();