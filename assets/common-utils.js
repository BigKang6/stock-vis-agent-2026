/* ==========================================================================
   stock-vis-designer — Common Utilities (Accessibility, Rationale Cards, Export)
   ========================================================================== */
(function (global) {
  "use strict";

  const PALETTES = {
    standard: {
      name: "传统红涨绿跌",
      up: "#C93B3B",
      upLight: "#FDE8E8",
      down: "#1C8A5C",
      downLight: "#DCFCE7",
      neutral: "#64748B",
      gridLine: "rgba(148, 163, 184, 0.22)",
      categorical: ["#2563EB", "#D97706", "#0D9488", "#7C3AED", "#DB2777", "#475569"],
      diverging: ["#166534", "#4ADE80", "#F1F5F9", "#F87171", "#991B1B"],
      sequential: ["#EFF6FF", "#BFDBFE", "#60A5FA", "#2563EB", "#1E3A8A"],
    },
    colorblind: {
      name: "红绿色盲安全色板（暖橙涨/深蓝跌）",
      up: "#D95F02",
      upLight: "#FFEDD5",
      down: "#1F78B4",
      downLight: "#DBEAFE",
      neutral: "#64748B",
      gridLine: "rgba(148, 163, 184, 0.22)",
      categorical: ["#1F78B4", "#D95F02", "#7570B3", "#E7298A", "#66A61E", "#475569"],
      diverging: ["#1E40AF", "#60A5FA", "#F1F5F9", "#FDBA74", "#C2410C"],
      sequential: ["#F0F9FF", "#BAE6FD", "#38BDF8", "#0284C7", "#0C4A6E"],
    },
  };

  function isColorblind() {
    return document.documentElement.dataset.colorblind === "true";
  }

  function getPalette(cb) {
    const flag = typeof cb === "boolean" ? cb : isColorblind();
    return flag ? PALETTES.colorblind : PALETTES.standard;
  }

  function isDark() {
    return document.body.dataset.surface === "dark";
  }

  function getAxisStyle() {
    const dark = isDark();
    return {
      textColor: dark ? "#CBD5E1" : "#334155",
      subTextColor: dark ? "#94A3B8" : "#64748B",
      lineColor: dark ? "#334155" : "#CBD5E1",
      splitLineColor: dark ? "rgba(148,163,184,0.14)" : "rgba(148,163,184,0.22)",
      tooltipBg: dark ? "rgba(15,23,42,0.95)" : "rgba(255,255,255,0.96)",
      tooltipBorder: dark ? "#334155" : "#CBD5E1",
      tooltipText: dark ? "#F8FAFC" : "#0F172A",
    };
  }

  function fmtPct(v, digits) {
    if (v === null || v === undefined || Number.isNaN(v)) return "--";
    const d = typeof digits === "number" ? digits : 2;
    return (v > 0 ? "+" : "") + Number(v).toFixed(d) + "%";
  }

  // R12 / R14 redundancy encoding: arrow + sign + percentage
  function fmtArrowPct(v, digits) {
    if (v === null || v === undefined || Number.isNaN(v)) return "--";
    const d = typeof digits === "number" ? digits : 2;
    const arrow = v > 0 ? "▲ " : v < 0 ? "▼ " : "— ";
    return arrow + (v > 0 ? "+" : "") + Number(v).toFixed(d) + "%";
  }

  function clsBySign(v) {
    if (v > 0) return "text-up";
    if (v < 0) return "text-down";
    return "";
  }

  function initColorblindToggle(btnSelector, onChange) {
    const btn = typeof btnSelector === "string" ? document.querySelector(btnSelector) : btnSelector;
    const saved = sessionStorage.getItem("vis_colorblind") === "true";
    if (saved) document.documentElement.dataset.colorblind = "true";

    function syncLabel() {
      if (!btn) return;
      const on = isColorblind();
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", String(on));
      btn.textContent = on ? "色盲安全色板：已开启（橙涨/蓝跌）" : "色盲友好模式（橙涨/蓝跌）";
    }
    syncLabel();

    if (btn) {
      btn.addEventListener("click", function () {
        const next = !isColorblind();
        document.documentElement.dataset.colorblind = next ? "true" : "false";
        sessionStorage.setItem("vis_colorblind", String(next));
        syncLabel();
        if (typeof onChange === "function") onChange(getPalette(next), next);
      });
    }
  }

  function initRationaleDrawer(toggleBtnSelector, cards) {
    let backdrop = document.getElementById("rationaleBackdrop");
    let drawer = document.getElementById("rationaleDrawer");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "rationaleBackdrop";
      backdrop.className = "rationale-backdrop";
      document.body.appendChild(backdrop);
    }
    if (!drawer) {
      drawer = document.createElement("aside");
      drawer.id = "rationaleDrawer";
      drawer.className = "rationale-drawer";
      drawer.setAttribute("data-rationale-panel", "true");
      drawer.setAttribute("aria-label", "可视化设计理由卡侧栏");
      drawer.innerHTML =
        '<div class="rationale-drawer-head">' +
        '  <div><strong>设计理由卡（R30）</strong><div style="font-size:11.5px;color:var(--text-subtle);">每张视图的编码、交互、课程理论出处与盲区披露</div></div>' +
        '  <button class="btn" id="closeRationaleBtn" type="button">关闭</button>' +
        "</div>" +
        '<div class="rationale-drawer-body" id="rationaleBody"></div>';
      document.body.appendChild(drawer);
    }

    const body = drawer.querySelector("#rationaleBody");
    body.innerHTML = cards
      .map(function (c, i) {
        const rulesHtml = (c.rules || [])
          .map(function (r) {
            return '<span class="rule-tag">' + r + "</span>";
          })
          .join("");
        return (
          '<section class="rationale-item">' +
          "  <h4>视图 " + (i + 1) + "：" + c.viewName + "</h4>" +
          '  <div class="rationale-row"><strong>图表类型：</strong>' + c.chartType + "</div>" +
          '  <div class="rationale-row"><strong>视觉编码映射：</strong>' + c.encoding + "</div>" +
          '  <div class="rationale-row"><strong>交互设计：</strong>' + c.interaction + "</div>" +
          '  <div class="rationale-row"><strong>理论依据：</strong><div style="margin-top:4px;">' + rulesHtml + "</div>" + (c.theoryNote || "") + "</div>" +
          '  <div class="rationale-row"><strong>弱化或隐藏了什么：</strong>' + c.tradeoff + "</div>" +
          "</section>"
        );
      })
      .join("");

    function setOpen(open) {
      backdrop.classList.toggle("open", open);
      drawer.classList.toggle("open", open);
    }
    const btn = typeof toggleBtnSelector === "string" ? document.querySelector(toggleBtnSelector) : toggleBtnSelector;
    if (btn) btn.addEventListener("click", function () { setOpen(true); });
    backdrop.addEventListener("click", function () { setOpen(false); });
    const closeBtn = drawer.querySelector("#closeRationaleBtn");
    if (closeBtn) closeBtn.addEventListener("click", function () { setOpen(false); });
  }

  function renderAltSummary(container, title, bullets) {
    const el = typeof container === "string" ? document.querySelector(container) : container;
    if (!el) return;
    el.innerHTML =
      '<details class="alt-summary" data-alt-summary="true">' +
      "  <summary>文字替代说明与数据核验摘要（无障碍 / R27）— " + title + "</summary>" +
      "  <ul>" +
      bullets.map(function (b) { return "<li>" + b + "</li>"; }).join("") +
      "  </ul>" +
      "</details>";
  }

  function renderWarningBanner(container, type, message) {
    const el = typeof container === "string" ? document.querySelector(container) : container;
    if (!el) return;
    el.innerHTML =
      '<div class="warning-banner" data-warning-banner="' + type + '" role="alert">' +
      "  <strong>⚠ 理论风险警示：</strong>" + message +
      "</div>";
  }

  function renderFooterMeta(container, meta) {
    const el = typeof container === "string" ? document.querySelector(container) : container;
    if (!el || !meta) return;
    el.innerHTML =
      '<div data-source-footer="true">' +
      "  <strong>数据来源、口径与获取时间（R23）：</strong>" +
      "  <span>" + meta.datasetName + "</span> ｜ " +
      "  <span>覆盖区间：" + meta.dateRange[0] + " 至 " + meta.dateRange[1] + "（" + meta.tradingDays2024 + " 个交易日）</span> ｜ " +
      "  <span>数据抓取时间：" + meta.fetchedAt + "</span>" +
      "  <div><strong>复权与口径：</strong>" + meta.priceAdjust + "。" + (meta.noteMarketCap || "") + "</div>" +
      "  <ul>" + (meta.sources || []).map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ul>" +
      "</div>";
  }

  function downloadCSV(filename, headers, rows) {
    const escape = function (val) {
      const s = val === null || val === undefined ? "" : String(val);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const lines = [headers.map(escape).join(",")].concat(
      rows.map(function (r) { return r.map(escape).join(","); })
    );
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function bindAutoResize(charts) {
    window.addEventListener("resize", function () {
      charts.forEach(function (ch) {
        if (ch && typeof ch.resize === "function") ch.resize();
      });
    });
  }

  global.VisKit = {
    isColorblind: isColorblind,
    getPalette: getPalette,
    getAxisStyle: getAxisStyle,
    fmtPct: fmtPct,
    fmtArrowPct: fmtArrowPct,
    clsBySign: clsBySign,
    initColorblindToggle: initColorblindToggle,
    initRationaleDrawer: initRationaleDrawer,
    renderAltSummary: renderAltSummary,
    renderWarningBanner: renderWarningBanner,
    renderFooterMeta: renderFooterMeta,
    downloadCSV: downloadCSV,
    bindAutoResize: bindAutoResize,
  };
})(window);
