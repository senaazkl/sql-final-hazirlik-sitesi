/* =====================================================================
 * FinalTekrarDB — Etkileşimli SQL Çalışma & Boşluk Doldurma Uygulaması
 * ===================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "finaltekrar_sql_state_v1";

  const SQL_KEYWORDS = new Set([
    "CREATE", "ALTER", "DROP", "PROCEDURE", "PROC", "FUNCTION", "TRIGGER",
    "TABLE", "DATABASE", "INDEX", "NONCLUSTERED", "CLUSTERED", "VIEW",
    "OR", "AND", "NOT", "NULL", "IS", "IN", "AS", "BEGIN", "END", "IF", "ELSE",
    "WHILE", "RETURN", "RETURNS", "SELECT", "FROM", "WHERE", "GROUP", "BY",
    "HAVING", "ORDER", "ASC", "DESC", "INNER", "LEFT", "RIGHT", "OUTER", "JOIN",
    "ON", "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE", "DECLARE",
    "EXEC", "EXECUTE", "GO", "USE", "OUTPUT", "OUT", "PRIMARY", "KEY",
    "FOREIGN", "REFERENCES", "CONSTRAINT", "UNIQUE", "CHECK", "DEFAULT",
    "IDENTITY", "INCLUDE", "AFTER", "INSTEAD", "OF", "FOR", "TRANSACTION",
    "TRAN", "COMMIT", "ROLLBACK", "SAVE", "TRY", "CATCH", "THROW", "RAISERROR",
    "WITH", "CASE", "WHEN", "THEN", "EXISTS", "PRINT", "NOCOUNT", "XACT_ABORT",
    "SINGLE_USER", "IMMEDIATE", "STATISTICS", "IO", "LIKE", "BETWEEN",
    "INT", "NVARCHAR", "VARCHAR", "DECIMAL", "BIT", "DATETIME", "TABLE",
    "INSERTED", "DELETED", "UPDLOCK", "ROWLOCK", "NOLOCK"
  ]);

  const SQL_FUNCTIONS = new Set([
    "COUNT", "SUM", "AVG", "MIN", "MAX", "ISNULL", "NULLIF", "COALESCE",
    "LTRIM", "RTRIM", "DATEADD", "GETDATE", "SCOPE_IDENTITY", "DB_ID",
    "SUSER_SNAME", "XACT_STATE", "YEAR", "MONTH", "DAY", "LEFT", "RIGHT"
  ]);

  /* ---------------- Yardımcı Fonksiyonlar ---------------- */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Tek geçişli güvenli SQL sözdizimi renklendirme
  function highlightSql(raw) {
    const tokenRegex =
      /(--[^\n]*|N?'(?:''|[^'])*'|@@[A-Za-z_][A-Za-z0-9_]*|@[A-Za-z_][A-Za-z0-9_]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
    let out = "";
    let last = 0;
    let m;
    while ((m = tokenRegex.exec(raw)) !== null) {
      if (m.index > last) {
        out += escapeHtml(raw.slice(last, m.index));
      }
      const tok = m[0];
      const esc = escapeHtml(tok);
      if (tok.startsWith("--")) {
        out += `<span class="tok-cm">${esc}</span>`;
      } else if (tok.startsWith("'") || tok.startsWith("N'")) {
        out += `<span class="tok-str">${esc}</span>`;
      } else if (tok.startsWith("@")) {
        out += `<span class="tok-var">${esc}</span>`;
      } else if (/^\d/.test(tok)) {
        out += `<span class="tok-num">${esc}</span>`;
      } else {
        // KRİTİK: Türkçe locale kullanma! ASCII .toUpperCase() ile SQL anahtar kelimelerini kontrol et.
        const upper = tok.toUpperCase();
        if (SQL_FUNCTIONS.has(upper)) {
          out += `<span class="tok-fn">${esc}</span>`;
        } else if (SQL_KEYWORDS.has(upper)) {
          out += `<span class="tok-kw">${esc}</span>`;
        } else {
          out += esc;
        }
      }
      last = tokenRegex.lastIndex;
    }
    if (last < raw.length) {
      out += escapeHtml(raw.slice(last));
    }
    return out;
  }

  // ASCII-güvenli SQL normalizasyonu (Türkçe I/ı bozulmasını önler)
  function normalizeSqlAnswer(raw) {
    if (raw === null || raw === undefined) return "";
    let s = String(raw).trim();
    // Unicode/ASCII küçük harf (toLocaleLowerCase('tr-TR') ASLA kullanılmaz!)
    s = s.replace(/İ/g, "i").toLowerCase();
    // Fazla boşlukları teke indir
    s = s.replace(/\s+/g, " ");
    // Parantez ve virgül çevresindeki gereksiz boşlukları temizle
    s = s.replace(/\s*\(\s*/g, "(");
    s = s.replace(/\s*\)\s*/g, ")");
    s = s.replace(/\s*,\s*/g, ",");
    // Operatör çevresi boşlukları standartlaştır
    s = s.replace(/\s*(<>|!=|>=|<=|=|<|>|\+|-|\*)\s*/g, "$1");
    // Sondaki opsiyonel noktalı virgülü kaldır (tekil ;WITH hariç)
    if (s.length > 1 && s.endsWith(";")) {
      s = s.slice(0, -1).trim();
    }
    return s;
  }

  function foldTurkish(str) {
    return String(str)
      .replace(/İ/g, "i")
      .replace(/I/g, "i")
      .replace(/ı/g, "i")
      .replace(/Ğ/g, "g")
      .replace(/ğ/g, "g")
      .replace(/Ü/g, "u")
      .replace(/ü/g, "u")
      .replace(/Ş/g, "s")
      .replace(/ş/g, "s")
      .replace(/Ö/g, "o")
      .replace(/ö/g, "o")
      .replace(/Ç/g, "c")
      .replace(/ç/g, "c")
      .toLowerCase();
  }

  function isBlankCorrect(userValue, blankDef, kind) {
    const u = normalizeSqlAnswer(userValue);
    if (!u) return false;
    for (const candidate of blankDef.answers) {
      const c = normalizeSqlAnswer(candidate);
      if (u === c) return true;
      // Teorik sorularda Türkçe aksan/nokta toleransı
      if (kind === "theory" && foldTurkish(u) === foldTurkish(c)) return true;
      // SQL string literali içinde Türkçe aksan toleransı (ör. N'İptal' vs N'Iptal')
      if (
        (u.startsWith("n'") || u.startsWith("'")) &&
        foldTurkish(u) === foldTurkish(c)
      ) {
        return true;
      }
    }
    return false;
  }

  function getActiveBlankKeys(exercise, density) {
    return Object.keys(exercise.blanks).filter((k) => {
      if (density === "hard") return true;
      return exercise.blanks[k].level !== "hard";
    });
  }

  // Boşluk genişliğini cevabı birebir belli etmeyecek şekilde gruplandır
  function computeBlankWidthCh(display) {
    const len = String(display || "").length;
    if (len <= 3) return 8;
    if (len <= 7) return 11;
    if (len <= 12) return 15;
    if (len <= 18) return 21;
    if (len <= 24) return 27;
    return Math.min(34, len + 3);
  }

  function seededShuffle(arr, seedKey) {
    const out = arr.slice();
    let h = 2166136261;
    for (let i = 0; i < seedKey.length; i++) {
      h ^= seedKey.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    for (let i = out.length - 1; i > 0; i--) {
      h = Math.imul(h ^ (h >>> 15), 2246822507);
      const j = ((h >>> 0) % (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("is-show"), 2200);
  }

  /* ---------------- Uygulama Durumu (State) ---------------- */
  function loadPersisted() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {};
  }

  const persisted = loadPersisted();

  const state = {
    theme: persisted.theme || "light",
    mode: "pdf",
    completedPdf: persisted.completedPdf || {}, // { "SP-1": true }
    solvedBlanks: persisted.solvedBlanks || {}, // { "SP-1": { score: 100, density: "normal" } }
    examHistory: Array.isArray(persisted.examHistory) ? persisted.examHistory : [],
    openSolutions: {}, // Çözümler varsayılan OLARAK GİZLİ
    openTeachers: {},
    openInlineBlanks: {}, // PDF kartında inline boşluk doldurma açık mı?
    setupCodeOpen: false, // Kurulum scripti uzun olduğu için başlangıçta gizli/katlı veya açılabilir

    // Filtreler
    pdfSearch: "",
    pdfDiff: "ALL",

    practiceSource: "ALL",
    practiceTopic: "ALL",
    practiceDiff: "ALL",
    practiceUnsolvedOnly: false,
    practiceDensity: "normal",
    practiceWordBank: true,
    practiceViewMode: "single",
    practiceIndex: 0,

    // Çalışma anı boşluk girdileri
    blankWork: {},
    focusedInput: null, // { ctxKey, blankKey }

    // Sınav Durumu
    exam: {
      phase: "setup", // setup | active | result
      confirmFinish: false,
      openReviewCodes: {},
      config: {
        source: "mixed", // pdf | extra | mixed
        kind: "all", // code | all
        count: "10", // 5 | 10 | 15 | ALL
        density: "normal",
        minutes: 20,
        wordBank: false
      },
      exercises: [],
      currentIndex: 0,
      remainingSec: 0,
      timerId: null,
      result: null
    }
  };

  function savePersisted() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          theme: state.theme,
          completedPdf: state.completedPdf,
          solvedBlanks: state.solvedBlanks,
          examHistory: state.examHistory.slice(0, 8)
        })
      );
    } catch (_) {}
  }

  const BLANK_MAP = {};
  window.BLANK_EXERCISES.forEach((ex) => {
    BLANK_MAP[ex.id] = ex;
  });

  function getWork(ctxKey) {
    if (!state.blankWork[ctxKey]) {
      state.blankWork[ctxKey] = {
        values: {},
        results: {},
        checked: false,
        revealed: false,
        hintText: "",
        hintKey: null,
        hintStage: 0
      };
    }
    return state.blankWork[ctxKey];
  }

  function buildLetterClue(display) {
    const raw = String(display || "").trim();
    if (raw.length <= 2) return `${raw.length} karakter (ilk harf: ${raw[0] || ""})`;
    const show = raw.length <= 5 ? 1 : raw.length <= 10 ? 2 : 3;
    return `${raw.slice(0, show)}... (${raw.length} karakter)`;
  }

  function updateSourceChipCounts() {
    const counts = {
      ALL: window.BLANK_EXERCISES.length,
      "orta-focus": 0,
      "pdf-code": 0,
      "pdf-theory": 0,
      "pdf-setup": 0,
      extra: 0
    };
    window.BLANK_EXERCISES.forEach((ex) => {
      if (counts[ex.source] !== undefined) counts[ex.source] += 1;
    });
    const labels = {
      ALL: "Tümü",
      "orta-focus": "PDF Orta Odak",
      "pdf-code": "PDF Kod",
      "pdf-theory": "PDF Teorik",
      "pdf-setup": "Kurulum",
      extra: "Ekstra Final"
    };
    document.querySelectorAll("#practiceSourceFilter .chip").forEach((btn) => {
      const src = btn.dataset.source;
      if (labels[src]) {
        btn.textContent = `${labels[src]} (${counts[src] || 0})`;
      }
    });
  }

  const FINAL_PRESETS = [
    {
      id: "orta-final",
      title: "PDF Orta Seviye Odaklı Final",
      meta: "Sadece ORTA Sorular (PDF + 15 Orta Odak) • 15 Soru • 30 dk • Kelime Bankası Kapalı",
      config: { source: "orta-only", kind: "all", count: "15", density: "normal", minutes: 30, wordBank: false }
    },
    {
      id: "real-final",
      title: "Gerçek Final Simülasyonu",
      meta: "Karma • Kod + Teorik • 15 Soru • 30 dk • Kelime Bankası Kapalı",
      config: { source: "mixed", kind: "all", count: "15", density: "normal", minutes: 30, wordBank: false }
    },
    {
      id: "code-only-final",
      title: "Sadece Kod Blokları Finali",
      meta: "Karma • Sadece Kod • 15 Soru • 30 dk • Kelime Bankası Kapalı",
      config: { source: "mixed", kind: "code", count: "15", density: "normal", minutes: 30, wordBank: false }
    },
    {
      id: "hard-marathon",
      title: "Zor Seviye Final Maratonu",
      meta: "Karma • Kod + Teorik • 20 Soru • 45 dk • Zor Boşluklar",
      config: { source: "mixed", kind: "all", count: "20", density: "hard", minutes: 45, wordBank: false }
    },
    {
      id: "quick-trap",
      title: "Hızlı Kavram & Tuzak Testi",
      meta: "Karma • Kod + Teorik • 10 Soru • 15 dk • Kelime Bankası Kapalı",
      config: { source: "mixed", kind: "all", count: "10", density: "normal", minutes: 15, wordBank: false }
    }
  ];

  const FINAL_TRAPS = [
    { title: "RETURNS vs RETURN", body: "Fonksiyon başlığında dönüş <em>tipini</em> yazarken <code>RETURNS</code> (s'li), gövdede <em>değeri</em> döndürürken <code>RETURN</code> (s'siz) yazılır." },
    { title: "EXEC'te OUTPUT Unutma", body: "<code>OUTPUT</code> anahtar kelimesi hem prosedür tanımında hem de <code>EXEC</code> çağrısında yazılmazsa değişken hep <code>NULL</code> kalır." },
    { title: "= NULL Yerine IS NULL", body: "SQL'de <code>@Param = NULL</code> her zaman <em>UNKNOWN</em> döner. NULL kontrolü daima <code>IS NULL</code> veya <code>IS NOT NULL</code> ile yapılır." },
    { title: "LEFT JOIN'de ON vs WHERE", body: "Sağ tablo filtresini (ör. <code>s.Durum &lt;&gt; N'İptal'</code>) <code>WHERE</code> içine yazarsan <code>LEFT JOIN</code> bozulur ve siparişi olmayan müşteriler kaybolur." },
    { title: "@@IDENTITY vs SCOPE_IDENTITY()", body: "<code>@@IDENTITY</code> trigger'ın eklediği tablonun ID'sini döndürebilir. Daima aynı kapsamdaki <code>SCOPE_IDENTITY()</code> kullanılır." },
    { title: "IF UPDATE() Tek Başına Yetmez", body: "Aynı değer tekrar yazılırsa da <code>IF UPDATE(BirimFiyat)</code> true döner! Gerçek değişim için <code>WHERE i.BirimFiyat &lt;&gt; d.BirimFiyat</code> şarttır." },
    { title: "YEAR(Tarih) İndeksi Öldürür", body: "<code>WHERE YEAR(SiparisTarihi) = 2026</code> SARGable değildir (Scan). Yerine <code>&gt;= '2026-01-01' AND &lt; '2027-01-01'</code> yazılır." },
    { title: "XACT_STATE() 1 / -1 / 0", body: "<code>0</code> iken <code>ROLLBACK</code> çalıştırmak <em>Error 3903</em> fırlatır. <code>CATCH</code> içinde mutlaka <code>IF XACT_STATE() &lt;&gt; 0</code> kontrolü yapılır." },
    { title: "Nested ROLLBACK", body: "İçerideki <code>COMMIT</code> sadece sayacı 2→1 yapar. En dıştaki <code>ROLLBACK</code> her şeyi iptal edip <code>@@TRANCOUNT = 0</code> yapar." },
    { title: "UPDATED Tablosu Yoktur", body: "SQL Server trigger'larında <code>UPDATED</code> diye sanal tablo yoktur. <code>UPDATE</code>'te <code>DELETED</code> (eski) ve <code>INSERTED</code> (yeni) birlikte kullanılır." }
  ];

  /* ---------------- Tema & İlerleme ---------------- */
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const icon = document.getElementById("themeIcon");
    if (icon) icon.textContent = state.theme === "dark" ? "☀" : "☾";
  }

  function updateProgressPill() {
    const totalPdf = window.PDF_SECTIONS.reduce((acc, s) => acc + s.questions.length, 0);
    const donePdf = Object.keys(state.completedPdf).filter((k) => state.completedPdf[k]).length;
    const totalBlanks = window.BLANK_EXERCISES.length;
    const doneBlanks = Object.keys(state.solvedBlanks).length;
    const p1 = document.getElementById("pdfProgressText");
    const p2 = document.getElementById("blankProgressText");
    if (p1) p1.textContent = `${donePdf} / ${totalPdf}`;
    if (p2) p2.textContent = `${doneBlanks} / ${totalBlanks}`;
  }

  /* ---------------- Ortak Boşluk Doldurma Bileşeni ---------------- */
  function renderBlankWidget(exercise, opts) {
    const {
      ctxKey,
      density = "normal",
      showWordBank = true,
      isExam = false,
      titleText = null
    } = opts;

    const work = getWork(ctxKey);
    const activeKeys = getActiveBlankKeys(exercise, density);
    const activeSet = new Set(activeKeys);

    // Kelime bankası
    let wordBankHtml = "";
    if (showWordBank && activeKeys.length > 0) {
      const tokens = activeKeys.map((k) => exercise.blanks[k].display);
      const shuffled = seededShuffle(tokens, exercise.id + ":" + density);
      const usedCounts = {};
      activeKeys.forEach((k) => {
        const val = normalizeSqlAnswer(work.values[k] || "");
        if (val) usedCounts[val] = (usedCounts[val] || 0) + 1;
      });
      const chipsHtml = shuffled
        .map((tok) => {
          const norm = normalizeSqlAnswer(tok);
          const isUsed = usedCounts[norm] > 0;
          if (isUsed) usedCounts[norm] -= 1;
          return `<button type="button" class="wb-chip ${isUsed ? "is-used" : ""}" data-wb-ctx="${escapeHtml(
            ctxKey
          )}" data-wb-val="${escapeHtml(tok)}">${escapeHtml(tok)}</button>`;
        })
        .join("");

      wordBankHtml = `
        <div class="word-bank">
          <span class="word-bank-label">Kelime Bankası:</span>
          ${chipsHtml}
        </div>`;
    }

    // Şablonu {{bN}} tokenlarına göre parçala
    const parts = exercise.template.split(/(\{\{[a-zA-Z0-9_]+\}\})/g);
    let bodyInner = "";
    for (const part of parts) {
      const m = part.match(/^\{\{([a-zA-Z0-9_]+)\}\}$/);
      if (!m) {
        bodyInner += exercise.kind === "code" ? highlightSql(part) : escapeHtml(part);
        continue;
      }
      const bKey = m[1];
      const bDef = exercise.blanks[bKey];
      if (!bDef) {
        bodyInner += escapeHtml(part);
        continue;
      }
      // Normal modda 'hard' boşluklar düz metin olarak gösterilir
      if (!activeSet.has(bKey)) {
        bodyInner +=
          exercise.kind === "code" ? highlightSql(bDef.display) : `<strong>${escapeHtml(bDef.display)}</strong>`;
        continue;
      }

      const val = work.values[bKey] || "";
      const widthCh = computeBlankWidthCh(bDef.display);
      let cls = "sql-blank";
      if (work.revealed) {
        cls += " is-revealed";
      } else if (work.checked) {
        cls += work.results[bKey] ? " is-correct" : " is-wrong";
      }
      const idxNum = activeKeys.indexOf(bKey) + 1;
      bodyInner += `<input
        type="text"
        class="${cls}"
        style="width:${widthCh}ch"
        value="${escapeHtml(val)}"
        placeholder="(${idxNum})"
        aria-label="Boşluk ${idxNum}"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        data-blank-ctx="${escapeHtml(ctxKey)}"
        data-blank-key="${escapeHtml(bKey)}"
        data-exercise-id="${escapeHtml(exercise.id)}"
        data-density="${escapeHtml(density)}"
      />`;
    }

    const contentBox =
      exercise.kind === "code"
        ? `<div class="blank-code-pre">${bodyInner}</div>`
        : `<div class="blank-theory-box">${bodyInner}</div>`;

    let scoreBadge = "";
    if (!isExam && work.checked) {
      const correctCount = activeKeys.filter((k) => work.results[k]).length;
      const pct = Math.round((correctCount / activeKeys.length) * 100);
      scoreBadge = `<span class="score-pill ${pct === 100 ? "is-ok" : "is-bad"}">${correctCount} / ${
        activeKeys.length
      } Doğru (%${pct})</span>`;
    }

    let hintHtml = "";
    if (!isExam && work.hintText) {
      hintHtml = `<div class="hint-banner"><strong>İpucu:</strong> ${escapeHtml(work.hintText)}</div>`;
    }

    let feedbackHtml = "";
    if (!isExam && work.checked && !work.revealed) {
      const wrongKeys = activeKeys.filter((k) => !work.results[k]);
      if (wrongKeys.length === 0) {
        feedbackHtml = `<div class="blank-feedback is-pass"><strong>Harika!</strong> Tüm boşlukları (${activeKeys.length}/${activeKeys.length}) doğru doldurdun. Sınavda bu kalıp hazır!</div>`;
      } else {
        const items = wrongKeys
          .map((k) => {
            const b = exercise.blanks[k];
            const num = activeKeys.indexOf(k) + 1;
            const userTxt = work.values[k] ? `<code>${escapeHtml(work.values[k])}</code>` : "<em>(boş)</em>";
            return `<li><strong>Boşluk (${num}):</strong> Senin cevabın ${userTxt} — ${escapeHtml(b.hint)}</li>`;
          })
          .join("");
        feedbackHtml = `<div class="blank-feedback is-fail"><strong>${wrongKeys.length} boşluk hatalı veya boş.</strong> İpuçlarına bakıp tekrar dene (istersen "Doğruları Göster"e basabilirsin):<ul class="feedback-list">${items}</ul></div>`;
      }
    }

    const headerTitle =
      titleText ||
      (exercise.kind === "code" ? "Boşluk Doldurma Kod Alanı" : "Boşluk Doldurma Kavram Sorusu");

    const footerHtml = isExam
      ? `<div class="blank-footer">
          <span class="type-pill">${activeKeys.length} boşluk • İpucu: Enter/Tab ile sonraki boşluğa geç</span>
          <button type="button" class="btn btn-outline btn-sm" data-action="reset-blank" data-ctx="${escapeHtml(
            ctxKey
          )}" data-ex="${escapeHtml(exercise.id)}">Bu Soruyu Temizle</button>
        </div>`
      : `<div class="blank-footer">
          <div class="blank-actions">
            <button type="button" class="btn btn-success btn-sm" data-action="check-blank" data-ctx="${escapeHtml(
              ctxKey
            )}" data-ex="${escapeHtml(exercise.id)}" data-density="${escapeHtml(density)}">Kontrol Et</button>
            <button type="button" class="btn btn-teacher btn-sm" data-action="hint-blank" data-ctx="${escapeHtml(
              ctxKey
            )}" data-ex="${escapeHtml(exercise.id)}" data-density="${escapeHtml(density)}">İpucu</button>
            <button type="button" class="btn btn-outline btn-sm" data-action="reveal-blank" data-ctx="${escapeHtml(
              ctxKey
            )}" data-ex="${escapeHtml(exercise.id)}" data-density="${escapeHtml(density)}">Doğruları Göster</button>
            <button type="button" class="btn btn-outline btn-sm" data-action="reset-blank" data-ctx="${escapeHtml(
              ctxKey
            )}" data-ex="${escapeHtml(exercise.id)}">Temizle</button>
          </div>
          <div>${scoreBadge}</div>
        </div>`;

    return `
      <div class="blank-widget" data-widget-ctx="${escapeHtml(ctxKey)}">
        <div class="blank-widget-head">
          <span class="bw-title">${escapeHtml(headerTitle)}</span>
          <div class="blank-widget-controls">
            <span class="type-pill" style="background:rgba(255,255,255,0.1);border-color:rgba(255,255,255,0.2);color:#e2e8f0;">
              ${activeKeys.length} boşluk (${density === "hard" ? "Zor" : "Normal"})
            </span>
          </div>
        </div>
        <div class="blank-body">
          ${wordBankHtml}
          ${contentBox}
          ${hintHtml}
          ${feedbackHtml}
          ${footerHtml}
        </div>
      </div>`;
  }

  /* ---------------- MODE 1: DERS NOTLARI (PDF BİREBİR) ---------------- */
  function renderPdfView() {
    const navEl = document.getElementById("sectionNav");
    const contentEl = document.getElementById("pdfContent");
    if (!navEl || !contentEl) return;

    // Sidebar navigasyonu
    const navItems = [
      `<a href="#sec-0" class="section-nav-link"><span class="sec-num">0</span><span>Kurulum Scripti</span><span class="sec-count">SQL</span></a>`
    ];
    window.PDF_SECTIONS.forEach((sec) => {
      const done = sec.questions.filter((q) => state.completedPdf[q.id]).length;
      navItems.push(
        `<a href="#${sec.id}" class="section-nav-link"><span class="sec-num">${sec.number}</span><span>${escapeHtml(
          sec.code
        )} — ${escapeHtml(sec.title.split("(")[0].trim())}</span><span class="sec-count">${done}/${sec.questions.length}</span></a>`
      );
    });
    navEl.innerHTML = navItems.join("");

    const search = state.pdfSearch.trim().toLowerCase();
    const diff = state.pdfDiff;

    let html = "";

    // Bölüm 0: Kurulum Scripti
    const setup = window.SETUP_SECTION;
    const setupMatch =
      !search ||
      setup.title.toLowerCase().includes(search) ||
      setup.sql.toLowerCase().includes(search) ||
      "kurulum".includes(search);

    if (setupMatch && diff === "ALL") {
      html += `
        <article class="pdf-section" id="${setup.id}">
          <div class="pdf-section-header">
            <div class="section-badge">${setup.number}</div>
            <h2>${escapeHtml(setup.title)}</h2>
          </div>
          <p class="pdf-intro-text">${setup.introHtml}</p>
          <div class="question-actions" style="margin-bottom:14px;">
            <button type="button" class="btn btn-primary btn-sm" id="toggleSetupCodeBtn">
              ${state.setupCodeOpen ? "Kurulum Kodunu Gizle" : "Kurulum Kodunu Göster"}
            </button>
            <button type="button" class="btn btn-outline btn-sm" id="copySetupSqlBtn">
              Scripti Kopyala
            </button>
            <button type="button" class="btn btn-outline btn-sm" id="downloadSetupSqlBtn">
              .sql Dosyası İndir
            </button>
            <button type="button" class="btn btn-teacher btn-sm" data-action="jump-setup-blanks">
              Kurulum Boşluk Doldurma Pratiği (2)
            </button>
          </div>
          ${
            state.setupCodeOpen
              ? `<div class="sql-window">
                  <div class="sql-window-header">
                    <span>${escapeHtml(setup.codeTitle)}</span>
                    <div class="header-actions">
                      <span class="type-pill" style="background:rgba(255,255,255,0.1);border:0;color:#bae6fd;">PDF Sayfa 1–3</span>
                    </div>
                  </div>
                  <div class="sql-window-body">${highlightSql(setup.sql)}</div>
                </div>`
              : `<div class="summary-callout" style="margin-bottom:0;border-left-color:var(--border-strong);">
                  <span style="font-size:13.5px;color:var(--text-muted);">
                    30.000+ satırlık kurulum scripti okunabilirlik için katlandı. Açmak için <strong>Kurulum Kodunu Göster</strong> butonuna tıkla.
                  </span>
                </div>`
          }
        </article>`;
    }

    // Bölümler 1–5
    let visibleQuestionTotal = 0;
    window.PDF_SECTIONS.forEach((sec) => {
      const filteredQs = sec.questions.filter((q) => {
        if (diff !== "ALL" && q.difficulty !== diff) return false;
        if (!search) return true;
        const hay = [
          q.id,
          q.badge,
          q.questionHtml,
          q.solutionCode || "",
          q.solutionHtml || "",
          sec.title
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(search);
      });

      if (filteredQs.length === 0) return;
      visibleQuestionTotal += filteredQs.length;

      let summaryHtml = "";
      if (sec.comparisonTable) {
        const ths = sec.comparisonTable.headers.map((h) => `<th>${h}</th>`).join("");
        const trs = sec.comparisonTable.rows
          .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`)
          .join("");
        summaryHtml = `
          <div class="summary-callout">
            <h3>${escapeHtml(sec.summaryTitle)}</h3>
            <div class="table-scroll">
              <table class="comparison-table">
                <thead><tr>${ths}</tr></thead>
                <tbody>${trs}</tbody>
              </table>
            </div>
          </div>`;
      } else if (sec.summaryBullets) {
        summaryHtml = `
          <div class="summary-callout">
            <h3>${escapeHtml(sec.summaryTitle)}</h3>
            <ul>${sec.summaryBullets.map((b) => `<li>${b}</li>`).join("")}</ul>
          </div>`;
      }

      const cardsHtml = filteredQs.map((q) => renderPdfQuestionCard(q)).join("");

      html += `
        <article class="pdf-section" id="${sec.id}">
          <div class="pdf-section-header">
            <div class="section-badge">${sec.number}</div>
            <h2>${escapeHtml(sec.title)}</h2>
          </div>
          ${summaryHtml}
          ${cardsHtml}
        </article>`;
    });

    if (!html || (search && visibleQuestionTotal === 0 && !setupMatch)) {
      html = `<div class="empty-state">Arama/filtre kriterine uygun soru bulunamadı. Filtreleri temizlemeyi dene.</div>`;
    }

    contentEl.innerHTML = html;
  }

  function renderPdfQuestionCard(q) {
    const isDone = !!state.completedPdf[q.id];
    const isSolOpen = !!state.openSolutions[q.id];
    const isTeacherOpen = !!state.openTeachers[q.id];
    const isInlineOpen = !!state.openInlineBlanks[q.id];
    const linkedEx = BLANK_MAP[q.id];

    let solutionBlock = "";
    if (isSolOpen) {
      if (q.type === "code") {
        solutionBlock = `
          <div class="solution-panel">
            <div class="sql-window">
              <div class="sql-window-header">
                <span>${escapeHtml(q.solutionTitle || "Çözüm")}</span>
                <button type="button" class="btn btn-outline btn-sm" style="padding:3px 9px;font-size:11.5px;" data-action="copy-q-sql" data-qid="${q.id}">Kopyala</button>
              </div>
              <div class="sql-window-body">${highlightSql(q.solutionCode)}</div>
            </div>
            ${q.solutionExtraHtml || ""}
          </div>`;
      } else {
        solutionBlock = `
          <div class="solution-panel">
            ${q.solutionHtml}
          </div>`;
      }
    }

    let teacherBlock = "";
    if (isTeacherOpen && q.teacherTip) {
      teacherBlock = `
        <div class="teacher-box">
          <div class="teacher-box-title">Neyi, Neden Yazıyoruz? (/sql-ogretmen)</div>
          <div>${q.teacherTip}</div>
        </div>`;
    }

    let inlineBlankBlock = "";
    if (isInlineOpen && linkedEx) {
      inlineBlankBlock = renderBlankWidget(linkedEx, {
        ctxKey: "pdf-" + q.id,
        density: state.practiceDensity,
        showWordBank: state.practiceWordBank,
        isExam: false,
        titleText: q.type === "code" ? "Kod Bloğunu Kendin Doldur" : "Kavramları Kendin Doldur"
      });
    }

    return `
      <div class="question-card ${isDone ? "is-done" : ""}" id="card-${q.id}">
        <div class="question-card-head">
          <div class="question-badges">
            <span class="q-badge">${escapeHtml(q.badge)}</span>
            <span class="diff-pill diff-${q.difficulty}">${q.difficulty}</span>
            <span class="type-pill">${q.type === "code" ? "Kod Sorusu" : "Teorik"} • PDF s. ${q.pages}</span>
          </div>
          <label class="done-check">
            <input type="checkbox" data-action="toggle-done" data-qid="${q.id}" ${isDone ? "checked" : ""} />
            Tamamlandı
          </label>
        </div>

        <p class="question-text">${q.questionHtml}</p>

        <div class="question-actions">
          <button type="button" class="btn btn-primary btn-sm" data-action="toggle-inline-blank" data-qid="${q.id}">
            ${isInlineOpen ? "Boşluk Doldurmayı Gizle" : "Boşluk Doldur"}
          </button>
          <button type="button" class="btn ${isSolOpen ? "btn-secondary" : "btn-outline"} btn-sm" data-action="toggle-sol" data-qid="${q.id}">
            ${isSolOpen ? "Çözümü Gizle" : "Çözümü Göster"}
          </button>
          ${
            q.teacherTip
              ? `<button type="button" class="btn btn-teacher btn-sm" data-action="toggle-teacher" data-qid="${q.id}">
                  ${isTeacherOpen ? "Açıklamayı Gizle" : "Neyi, Neden Yazıyoruz?"}
                </button>`
              : ""
          }
        </div>

        ${inlineBlankBlock}
        ${solutionBlock}
        ${teacherBlock}
      </div>`;
  }

  /* ---------------- MODE 2: BOŞLUK DOLDURMA PRATİĞİ ---------------- */
  function getFilteredPracticeExercises() {
    return window.BLANK_EXERCISES.filter((ex) => {
      if (state.practiceSource !== "ALL" && ex.source !== state.practiceSource) return false;
      if (state.practiceTopic !== "ALL" && ex.topic !== state.practiceTopic) return false;
      if (state.practiceDiff !== "ALL" && ex.difficulty !== state.practiceDiff) return false;
      if (state.practiceUnsolvedOnly && state.solvedBlanks[ex.id]) return false;
      return true;
    });
  }

  function renderPracticeView() {
    const container = document.getElementById("practiceContainer");
    if (!container) return;

    const list = getFilteredPracticeExercises();
    if (list.length === 0) {
      container.innerHTML = `<div class="empty-state">Bu filtrelerde alıştırma bulunamadı. Başka bir konu veya zorluk seç.</div>`;
      return;
    }

    if (state.practiceIndex >= list.length) state.practiceIndex = 0;

    // Kaynak etiketleri
    const sourceLabelMap = {
      "orta-focus": "PDF Orta Odak",
      "pdf-code": "PDF Kod",
      "pdf-theory": "PDF Teorik",
      "pdf-setup": "PDF Kurulum",
      extra: "Ekstra Final"
    };

    const renderCard = (ex) => `
      <div class="exercise-card">
        <div class="question-badges">
          <span class="q-badge">${escapeHtml(ex.topicLabel)}</span>
          <span class="diff-pill diff-${ex.difficulty}">${ex.difficulty}</span>
          <span class="type-pill">${sourceLabelMap[ex.source] || ex.source}</span>
          ${
            state.solvedBlanks[ex.id]
              ? `<span class="score-pill is-ok">Çözüldü (%${state.solvedBlanks[ex.id].score})</span>`
              : ""
          }
        </div>
        <h3>${escapeHtml(ex.title)}</h3>
        <p class="pdf-intro-text" style="margin-bottom:8px;">${ex.promptHtml}</p>
        ${renderBlankWidget(ex, {
          ctxKey: "prac-" + ex.id,
          density: state.practiceDensity,
          showWordBank: state.practiceWordBank,
          isExam: false
        })}
      </div>`;

    if (state.practiceViewMode === "list") {
      container.innerHTML = list.map(renderCard).join("");
      return;
    }

    const cur = list[state.practiceIndex];
    const palette = list
      .map((ex, i) => {
        let cls = "pal-dot";
        if (i === state.practiceIndex) cls += " is-current";
        else if (state.solvedBlanks[ex.id]) cls += " is-solved";
        return `<button type="button" class="${cls}" data-action="practice-jump" data-index="${i}" title="${escapeHtml(
          ex.title
        )}">${i + 1}</button>`;
      })
      .join("");

    container.innerHTML = `
      <div class="palette-strip">${palette}</div>
      <div class="practice-stepper-nav">
        <span class="type-pill" style="font-size:12.5px;padding:5px 12px;">
          Soru <strong>${state.practiceIndex + 1}</strong> / ${list.length}
        </span>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-outline btn-sm" data-action="practice-prev" ${
            state.practiceIndex === 0 ? "disabled" : ""
          }>← Önceki</button>
          <button type="button" class="btn btn-primary btn-sm" data-action="practice-next" ${
            state.practiceIndex >= list.length - 1 ? "disabled" : ""
          }>Sonraki →</button>
        </div>
      </div>
      ${renderCard(cur)}`;
  }

  /* ---------------- MODE 3: BOŞLUK DOLDURMA SINAVI ---------------- */
  function clearExamTimer() {
    if (state.exam.timerId) {
      clearInterval(state.exam.timerId);
      state.exam.timerId = null;
    }
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function startExamTimer() {
    clearExamTimer();
    if (state.exam.config.minutes <= 0) return;
    state.exam.timerId = setInterval(() => {
      state.exam.remainingSec -= 1;
      const badge = document.getElementById("examTimerBadge");
      if (badge) {
        badge.textContent = formatTime(Math.max(0, state.exam.remainingSec));
        badge.classList.toggle("is-urgent", state.exam.remainingSec <= 60);
      }
      if (state.exam.remainingSec <= 0) {
        clearExamTimer();
        showToast("Süre doldu! Sınav otomatik puanlandı.");
        finishExam();
      }
    }, 1000);
  }

  function countExamBlanksProgress() {
    const density = state.exam.config.density;
    let total = 0;
    let filled = 0;
    state.exam.exercises.forEach((ex) => {
      const w = getWork("exam-" + ex.id);
      const keys = getActiveBlankKeys(ex, density);
      total += keys.length;
      keys.forEach((k) => {
        if ((w.values[k] || "").trim().length > 0) filled += 1;
      });
    });
    return { filled, total, missing: total - filled };
  }

  function updateExamHudProgress() {
    const el = document.getElementById("examFilledCounter");
    if (!el) return;
    const p = countExamBlanksProgress();
    el.textContent = `Doldurulan: ${p.filled} / ${p.total} boşluk`;
  }

  function buildReviewCodeHtml(exercise, density) {
    const work = getWork("exam-" + exercise.id);
    const activeKeys = new Set(getActiveBlankKeys(exercise, density));
    const parts = exercise.template.split(/(\{\{[a-zA-Z0-9_]+\}\})/g);
    let out = "";
    for (const part of parts) {
      const m = part.match(/^\{\{([a-zA-Z0-9_]+)\}\}$/);
      if (!m) {
        out += exercise.kind === "code" ? highlightSql(part) : escapeHtml(part);
        continue;
      }
      const bKey = m[1];
      const bDef = exercise.blanks[bKey];
      if (!bDef) {
        out += escapeHtml(part);
        continue;
      }
      if (!activeKeys.has(bKey)) {
        out += exercise.kind === "code" ? highlightSql(bDef.display) : `<strong>${escapeHtml(bDef.display)}</strong>`;
        continue;
      }
      const userVal = work.values[bKey] || "";
      const ok = isBlankCorrect(userVal, bDef, exercise.kind);
      if (ok) {
        out += `<span class="review-blank is-ok">${escapeHtml(bDef.display)}</span>`;
      } else {
        const shown = userVal.trim() ? `${userVal} → ${bDef.display}` : `(boş) → ${bDef.display}`;
        out += `<span class="review-blank is-bad">${escapeHtml(shown)}</span>`;
      }
    }
    return exercise.kind === "code"
      ? `<div class="blank-code-pre review-code-box">${out}</div>`
      : `<div class="blank-theory-box review-code-box">${out}</div>`;
  }

  function startExam(customList = null) {
    const cfg = state.exam.config;
    let pool = customList;
    if (!pool) {
      pool = window.BLANK_EXERCISES.filter((ex) => {
        if (cfg.source === "orta-only" && ex.difficulty !== "ORTA") return false;
        if (cfg.source === "pdf" && (ex.source === "extra" || ex.source === "orta-focus")) return false;
        if (cfg.source === "extra" && ex.source !== "extra") return false;
        if (cfg.kind === "code" && ex.kind !== "code") return false;
        return true;
      });
      pool = seededShuffle(pool, "exam-" + Date.now() + "-" + Math.random());
      if (cfg.count !== "ALL") {
        pool = pool.slice(0, Number(cfg.count));
      }
    }

    if (pool.length === 0) {
      showToast("Seçili ayarlara uygun sınav sorusu bulunamadı.");
      return;
    }

    // Sınav bağlamını sıfırla
    pool.forEach((ex) => {
      delete state.blankWork["exam-" + ex.id];
    });

    state.exam.exercises = pool;
    state.exam.currentIndex = 0;
    state.exam.confirmFinish = false;
    state.exam.openReviewCodes = {};
    state.exam.result = null;
    state.exam.phase = "active";
    state.exam.remainingSec = cfg.minutes > 0 ? cfg.minutes * 60 : 0;
    startExamTimer();
    renderExamView();
  }

  function finishExam() {
    clearExamTimer();
    state.exam.confirmFinish = false;
    const density = state.exam.config.density;
    let totalBlanks = 0;
    let correctBlanks = 0;
    const topicStats = {};
    const details = [];
    const wrongExercises = [];

    state.exam.exercises.forEach((ex) => {
      const work = getWork("exam-" + ex.id);
      const keys = getActiveBlankKeys(ex, density);
      const itemWrong = [];
      let itemCorrect = 0;

      if (!topicStats[ex.topic]) {
        topicStats[ex.topic] = { label: ex.topicLabel, total: 0, correct: 0 };
      }

      keys.forEach((k, idx) => {
        const b = ex.blanks[k];
        const userVal = work.values[k] || "";
        const ok = isBlankCorrect(userVal, b, ex.kind);
        totalBlanks += 1;
        topicStats[ex.topic].total += 1;
        if (ok) {
          correctBlanks += 1;
          itemCorrect += 1;
          topicStats[ex.topic].correct += 1;
        } else {
          itemWrong.push({
            num: idx + 1,
            userVal,
            expected: b.display,
            hint: b.hint
          });
        }
      });

      if (itemWrong.length > 0) wrongExercises.push(ex);
      details.push({
        exercise: ex,
        correct: itemCorrect,
        total: keys.length,
        wrongItems: itemWrong
      });
    });

    const score100 = totalBlanks > 0 ? Math.round((correctBlanks / totalBlanks) * 100) : 0;
    state.exam.result = {
      score100,
      correctBlanks,
      totalBlanks,
      topicStats,
      details,
      wrongExercises
    };
    state.examHistory.unshift({
      date: new Date().toLocaleString("tr-TR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      }),
      score100,
      correctBlanks,
      totalBlanks,
      questionCount: state.exam.exercises.length,
      density
    });
    state.examHistory = state.examHistory.slice(0, 8);
    savePersisted();
    state.exam.phase = "result";
    renderExamView();
  }

  function renderExamView() {
    const container = document.getElementById("examContainer");
    if (!container) return;

    if (state.exam.phase === "setup") {
      const c = state.exam.config;
      const extraCount = window.BLANK_EXERCISES.filter((e) => e.source === "extra").length;
      const presetsHtml = FINAL_PRESETS.map(
        (p) => `
          <button type="button" class="preset-card" data-action="exam-preset" data-preset="${p.id}">
            <div class="preset-title">${escapeHtml(p.title)}</div>
            <div class="preset-meta">${escapeHtml(p.meta)}</div>
          </button>`
      ).join("");

      const historyHtml =
        state.examHistory.length > 0
          ? `<div class="card history-panel">
              <h3>Son Sınav Geçmişi</h3>
              <div class="history-list">
                ${state.examHistory
                  .map(
                    (h) => `
                    <div class="history-row">
                      <span><strong>${escapeHtml(h.date)}</strong> • ${h.questionCount} soru (${
                        h.density === "hard" ? "Zor" : "Normal"
                      })</span>
                      <span class="score-pill ${h.score100 >= 70 ? "is-ok" : "is-bad"}">${h.score100} / 100 (${
                        h.correctBlanks
                      }/${h.totalBlanks} boşluk)</span>
                    </div>`
                  )
                  .join("")}
              </div>
            </div>`
          : "";

      container.innerHTML = `
        <div class="card exam-setup">
          <h2>Boşluk Doldurma Final Sınavı Simülatörü</h2>
          <p class="subtitle">
            Tek tıkla hazır final senaryosu başlat veya aşağıdan kendi sınav ayarlarını seç.
          </p>
          <div class="sidebar-label" style="margin-bottom:8px;">Hazır Final Şablonları</div>
          <div class="preset-grid">${presetsHtml}</div>

          <div class="sidebar-divider"></div>
          <div class="sidebar-label" style="margin-bottom:10px;">Özel Sınav Ayarları</div>
          <div class="exam-grid">
            <div class="exam-field">
              <label for="exCfgSource">Soru Kaynağı</label>
              <select id="exCfgSource" class="select-input">
                <option value="mixed" ${c.source === "mixed" ? "selected" : ""}>Karma (Tüm Sorular)</option>
                <option value="orta-only" ${c.source === "orta-only" ? "selected" : ""}>Sadece ORTA Seviye (PDF + Orta Odak)</option>
                <option value="pdf" ${c.source === "pdf" ? "selected" : ""}>Sadece PDF Soruları</option>
                <option value="extra" ${c.source === "extra" ? "selected" : ""}>Sadece Ekstra Final Soruları (${extraCount})</option>
              </select>
            </div>
            <div class="exam-field">
              <label for="exCfgKind">Soru Türü</label>
              <select id="exCfgKind" class="select-input">
                <option value="all" ${c.kind === "all" ? "selected" : ""}>Kod + Teorik Boşluk Doldurma</option>
                <option value="code" ${c.kind === "code" ? "selected" : ""}>Sadece Kod Blokları</option>
              </select>
            </div>
            <div class="exam-field">
              <label for="exCfgCount">Soru Sayısı</label>
              <select id="exCfgCount" class="select-input">
                <option value="5" ${c.count === "5" ? "selected" : ""}>5 Soru (Hızlı Prova)</option>
                <option value="10" ${c.count === "10" ? "selected" : ""}>10 Soru (Standart Final)</option>
                <option value="15" ${c.count === "15" ? "selected" : ""}>15 Soru (Kapsamlı)</option>
                <option value="20" ${c.count === "20" ? "selected" : ""}>20 Soru (Final Maratonu)</option>
                <option value="ALL" ${c.count === "ALL" ? "selected" : ""}>Tümü (${window.BLANK_EXERCISES.length} Soru)</option>
              </select>
            </div>
            <div class="exam-field">
              <label for="exCfgDensity">Boşluk Yoğunluğu</label>
              <select id="exCfgDensity" class="select-input">
                <option value="normal" ${c.density === "normal" ? "selected" : ""}>Normal (Kritik anahtar kelimeler)</option>
                <option value="hard" ${c.density === "hard" ? "selected" : ""}>Zor (Ekstra boşluklar dahil)</option>
              </select>
            </div>
            <div class="exam-field">
              <label for="exCfgTime">Süre</label>
              <select id="exCfgTime" class="select-input">
                <option value="0" ${c.minutes === 0 ? "selected" : ""}>Süresiz</option>
                <option value="15" ${c.minutes === 15 ? "selected" : ""}>15 Dakika</option>
                <option value="20" ${c.minutes === 20 ? "selected" : ""}>20 Dakika</option>
                <option value="30" ${c.minutes === 30 ? "selected" : ""}>30 Dakika</option>
                <option value="45" ${c.minutes === 45 ? "selected" : ""}>45 Dakika</option>
              </select>
            </div>
            <div class="exam-field">
              <label for="exCfgWordBank">Kelime Bankası</label>
              <select id="exCfgWordBank" class="select-input">
                <option value="0" ${!c.wordBank ? "selected" : ""}>Kapalı (Gerçek sınav zorluğu)</option>
                <option value="1" ${c.wordBank ? "selected" : ""}>Açık (Destekli mod)</option>
              </select>
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;">
            <button type="button" class="btn btn-primary btn-lg" id="startExamBtn">Sınavı Başlat →</button>
          </div>
        </div>
        ${historyHtml}`;
      return;
    }

    if (state.exam.phase === "active") {
      const list = state.exam.exercises;
      const idx = state.exam.currentIndex;
      const cur = list[idx];
      const prog = countExamBlanksProgress();
      const palette = list
        .map((ex, i) => {
          const w = getWork("exam-" + ex.id);
          const keys = getActiveBlankKeys(ex, state.exam.config.density);
          const hasAny = keys.some((k) => (w.values[k] || "").trim().length > 0);
          let cls = "pal-dot";
          if (i === idx) cls += " is-current";
          else if (hasAny) cls += " is-answered";
          return `<button type="button" class="${cls}" data-action="exam-jump" data-index="${i}">${i + 1}</button>`;
        })
        .join("");

      const timerHtml =
        state.exam.config.minutes > 0
          ? `<div class="timer-badge ${state.exam.remainingSec <= 60 ? "is-urgent" : ""}" id="examTimerBadge">${formatTime(
              Math.max(0, state.exam.remainingSec)
            )}</div>`
          : `<div class="timer-badge">Süresiz</div>`;

      const confirmHtml = state.exam.confirmFinish
        ? `<div class="confirm-banner">
            <span>Henüz <strong>${prog.missing}</strong> boşluk doldurulmadı. Yine de sınavı bitirmek istiyor musun?</span>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn btn-outline btn-sm" id="cancelFinishExamBtn">Devam Et</button>
              <button type="button" class="btn btn-success btn-sm" id="confirmFinishExamBtn">Yine de Bitir ve Puanla</button>
            </div>
          </div>`
        : "";

      container.innerHTML = `
        <div class="card exam-hud">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span><strong>Sınav Devam Ediyor</strong> • Soru ${idx + 1} / ${list.length}</span>
            <span class="score-pill" id="examFilledCounter">Doldurulan: ${prog.filled} / ${prog.total} boşluk</span>
          </div>
          ${timerHtml}
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-outline btn-sm" id="cancelExamBtn">Vazgeç</button>
            <button type="button" class="btn btn-success btn-sm" id="finishExamBtn">Sınavı Bitir ve Puanla</button>
          </div>
        </div>
        ${confirmHtml}
        <div class="palette-strip">${palette}</div>
        <div class="exercise-card">
          <div class="question-badges">
            <span class="q-badge">${escapeHtml(cur.topicLabel)}</span>
            <span class="diff-pill diff-${cur.difficulty}">${cur.difficulty}</span>
          </div>
          <h3>${escapeHtml(cur.title)}</h3>
          <p class="pdf-intro-text" style="margin-bottom:8px;">${cur.promptHtml}</p>
          ${renderBlankWidget(cur, {
            ctxKey: "exam-" + cur.id,
            density: state.exam.config.density,
            showWordBank: state.exam.config.wordBank,
            isExam: true
          })}
          <div class="practice-stepper-nav" style="margin-top:14px;margin-bottom:0;">
            <button type="button" class="btn btn-outline btn-sm" data-action="exam-prev" ${
              idx === 0 ? "disabled" : ""
            }>← Önceki Soru</button>
            <button type="button" class="btn btn-primary btn-sm" data-action="exam-next" ${
              idx >= list.length - 1 ? "disabled" : ""
            }>Sonraki Soru →</button>
          </div>
        </div>`;
      return;
    }

    // Sonuç Ekranı
    const r = state.exam.result;
    const barsHtml = Object.values(r.topicStats)
      .map((st) => {
        const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
        const barColor = pct >= 80 ? "#16a34a" : pct >= 50 ? "#d97706" : "#dc2626";
        return `
          <div class="topic-bar-row">
            <span>${escapeHtml(st.label)}</span>
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${barColor};"></div></div>
            <span style="text-align:right;">%${pct} (${st.correct}/${st.total})</span>
          </div>`;
      })
      .join("");

    const reviewHtml = r.details
      .map((d) => {
        const okAll = d.wrongItems.length === 0;
        const codeOpen = !!state.exam.openReviewCodes[d.exercise.id];
        const itemsHtml = okAll
          ? `<div style="color:var(--easy-fg);font-weight:700;font-size:13px;">Tüm boşluklar doğru!</div>`
          : `<ul class="feedback-list">${d.wrongItems
              .map(
                (w) => `<li><strong>Boşluk (${w.num}):</strong> Senin cevabın ${
                  w.userVal ? `<code>${escapeHtml(w.userVal)}</code>` : "<em>(boş)</em>"
                } → Doğrusu: <code>${escapeHtml(w.expected)}</code> — ${escapeHtml(w.hint)}</li>`
              )
              .join("")}</ul>`;
        return `
          <div class="question-card ${okAll ? "is-done" : ""}" style="margin-bottom:12px;">
            <div class="question-card-head">
              <div class="question-badges">
                <span class="q-badge">${escapeHtml(d.exercise.topicLabel)}</span>
                <span class="score-pill ${okAll ? "is-ok" : "is-bad"}">${d.correct} / ${d.total}</span>
                <strong style="font-size:14px;">${escapeHtml(d.exercise.title)}</strong>
              </div>
              <button type="button" class="btn btn-outline btn-sm" data-action="toggle-review-code" data-ex="${escapeHtml(
                d.exercise.id
              )}">${codeOpen ? "Cevaplı Kodu Gizle" : "Cevaplı Kodu Gör"}</button>
            </div>
            ${itemsHtml}
            ${codeOpen ? buildReviewCodeHtml(d.exercise, state.exam.config.density) : ""}
          </div>`;
      })
      .join("");

    container.innerHTML = `
      <div class="card result-hero">
        <div>
          <div style="font-size:12.5px;font-weight:800;color:var(--text-soft);text-transform:uppercase;">Sınav Sonucu</div>
          <div class="big-score">${r.score100} / 100</div>
          <div style="margin-top:6px;color:var(--text-muted);font-size:14px;">
            Toplam <strong>${r.correctBlanks} / ${r.totalBlanks}</strong> boşluk doğru dolduruldu.
          </div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          ${
            r.wrongExercises.length > 0
              ? `<button type="button" class="btn btn-primary" id="retryWrongExamBtn">Yanlış Yaptıklarımı Tekrar Çöz (${r.wrongExercises.length})</button>`
              : ""
          }
          <button type="button" class="btn btn-outline" id="newExamSetupBtn">Yeni Sınav Ayarla</button>
        </div>
      </div>

      <div class="card topic-bars">
        <h3 style="margin:0 0 6px;font-size:15px;">Konu Bazlı Başarı</h3>
        ${barsHtml}
      </div>

      <div class="card" style="padding:20px;">
        <h3 style="margin:0 0 14px;font-size:16px;">Detaylı Soru İncelemesi (/sql-ogretmen)</h3>
        ${reviewHtml}
      </div>`;
  }

  /* ---------------- MODE 4: VERİTABANI ŞEMASI & DRAWER ---------------- */
  function buildTableCardsHtml() {
    return window.DB_SCHEMA.map((tbl) => {
      const colsHtml = tbl.columns
        .map((c) => {
          const tags = c.constraints
            .map((ct) => {
              let cls = "c-tag";
              if (ct === "PK") cls += " pk";
              else if (ct.startsWith("FK")) cls += " fk";
              else if (ct.startsWith("CHECK")) cls += " chk";
              else if (ct === "UNIQUE") cls += " uq";
              return `<span class="${cls}">${escapeHtml(ct)}</span>`;
            })
            .join("");
          return `
            <li>
              <div>
                <span class="col-name">${escapeHtml(c.name)}</span>
                <span class="col-type">${escapeHtml(c.type)}</span>
              </div>
              <div class="col-tags">${tags}</div>
            </li>`;
        })
        .join("");
      return `
        <div class="table-card">
          <div class="table-card-head">
            <strong>${escapeHtml(tbl.name)}</strong>
            <span style="font-size:11px;color:#cbd5e1;">${tbl.columns.length} kolon</span>
          </div>
          <div class="table-card-desc">${escapeHtml(tbl.description)}</div>
          <ul class="table-cols">${colsHtml}</ul>
        </div>`;
    }).join("");
  }

  function renderSchemaView() {
    const container = document.getElementById("schemaContainer");
    const drawerBody = document.getElementById("schemaDrawerBody");
    const cardsHtml = buildTableCardsHtml();

    if (drawerBody) {
      drawerBody.innerHTML = cardsHtml;
    }

    if (container) {
      container.innerHTML = `
        <div class="card schema-hero">
          <div>
            <h2>FinalTekrarDB — 6 Tablo ve İlişki Özeti</h2>
            <p>Tüm PDF çözümleri ve ekstra sınav soruları bu şema üzerinde çalışır (10.000 sipariş + 20.000 detay).</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" id="schemaCopySqlBtn">Kurulum SQL Kopyala</button>
            <button type="button" class="btn btn-primary btn-sm" id="schemaDownloadSqlBtn">FinalTekrarDB_Kurulum_ve_Veri.sql İndir</button>
          </div>
        </div>

        <div class="schema-grid">${cardsHtml}</div>

        <div class="card" style="padding:20px;margin-top:20px;">
          <h3 style="margin:0;font-size:17px;">Final Sınavı Hızlı Kopya Kartı</h3>
          <div class="cheat-grid">
            <div class="cheat-card">
              <h4>SP vs. UDF</h4>
              <div><strong>SP:</strong> <code>EXEC</code> ile çağrılır, DML/TRY...CATCH serbest, <code>OUTPUT</code> ile çoklu değer döner.</div>
              <div style="margin-top:6px;"><strong>UDF:</strong> <code>SELECT/WHERE</code> içinde çağrılır, DML/TRY...CATCH yasak, <code>RETURNS</code> / <code>RETURN</code> farkına dikkat!</div>
            </div>
            <div class="cheat-card">
              <h4>Index Altın Kuralları</h4>
              <div>Tablo başına en fazla <strong>1 Clustered</strong> (yoksa Heap).</div>
              <div>Key Lookup'ı sıfırlamak için <code>INCLUDE(...)</code>.</div>
              <div>Bileşik indekste <strong>En Sol Kolon Kuralı</strong>; <code>WHERE</code> içinde kolon fonksiyonla sarılmaz (SARGable).</div>
            </div>
            <div class="cheat-card">
              <h4>Trigger INSERTED / DELETED</h4>
              <div><strong>INSERT:</strong> <code>INSERTED</code> dolu, <code>DELETED</code> boş.</div>
              <div><strong>DELETE:</strong> <code>DELETED</code> dolu, <code>INSERTED</code> boş.</div>
              <div><strong>UPDATE:</strong> İkisi de dolu. View üzerinde sadece <code>INSTEAD OF</code> çalışır.</div>
            </div>
            <div class="cheat-card">
              <h4>Transaction &amp; XACT_STATE()</h4>
              <div><code>1</code> = Commit edilebilir • <code>-1</code> = Sadece Rollback • <code>0</code> = Açık tran yok (Error 3903!).</div>
              <div style="margin-top:6px;">Nested tran'da dıştaki <code>ROLLBACK</code> her şeyi sıfırlar (<code>@@TRANCOUNT = 0</code>).</div>
            </div>
          </div>
        </div>

        <div class="card" style="padding:20px;margin-top:20px;">
          <h3 style="margin:0;font-size:17px;">Final Sınavında En Çok Düşülen 10 Tuzak</h3>
          <div class="trap-grid">
            ${FINAL_TRAPS.map(
              (t, i) => `
              <div class="trap-card">
                <div class="trap-card-head">
                  <span class="trap-num">${i + 1}</span>
                  <span>${escapeHtml(t.title)}</span>
                </div>
                <div>${t.body}</div>
              </div>`
            ).join("")}
          </div>
        </div>`;
    }
  }

  /* ---------------- İndirme & Kopyalama ---------------- */
  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast(okMsg))
        .catch(() => fallbackCopy(text, okMsg));
    } else {
      fallbackCopy(text, okMsg);
    }
  }

  function fallbackCopy(text, okMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    showToast(okMsg);
  }

  function downloadSqlFile() {
    const blob = new Blob([window.SETUP_SECTION.sql], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "FinalTekrarDB_Kurulum_ve_Veri.sql";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("SQL dosyası indirildi!");
  }

  /* ---------------- Mod Geçişi & Drawer ---------------- */
  function switchMode(mode) {
    state.mode = mode;
    document.querySelectorAll(".mode-tab").forEach((btn) => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".view").forEach((v) => {
      v.classList.toggle("is-active", v.id === "view-" + mode);
    });
    if (mode === "pdf") renderPdfView();
    if (mode === "practice") renderPracticeView();
    if (mode === "exam") renderExamView();
    if (mode === "schema") renderSchemaView();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function toggleSchemaDrawer(open) {
    const drawer = document.getElementById("schemaDrawer");
    const backdrop = document.getElementById("schemaBackdrop");
    if (!drawer || !backdrop) return;
    drawer.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
  }

  /* ---------------- Yeniden Çizim Yardımcıları ---------------- */
  function refreshBlankWidget(ctxKey, exId, density) {
    const el = document.querySelector(`[data-widget-ctx="${ctxKey}"]`);
    const ex = BLANK_MAP[exId];
    if (!el || !ex) return;
    const isExam = ctxKey.startsWith("exam-");
    const showWordBank = isExam ? state.exam.config.wordBank : state.practiceWordBank;
    const titleText = ctxKey.startsWith("pdf-")
      ? ex.kind === "code"
        ? "Kod Bloğunu Kendin Doldur"
        : "Kavramları Kendin Doldur"
      : null;
    const temp = document.createElement("div");
    temp.innerHTML = renderBlankWidget(ex, {
      ctxKey,
      density,
      showWordBank,
      isExam,
      titleText
    });
    el.replaceWith(temp.firstElementChild);
  }

  /* ---------------- Event Binding ---------------- */
  function bindEvents() {
    // Mod sekmeleri
    document.querySelectorAll(".mode-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchMode(btn.dataset.mode));
    });

    // Tema
    document.getElementById("themeToggle").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      applyTheme();
      savePersisted();
    });

    // Şema drawer
    document.getElementById("schemaDrawerToggle").addEventListener("click", () => toggleSchemaDrawer(true));
    document.getElementById("schemaDrawerClose").addEventListener("click", () => toggleSchemaDrawer(false));
    document.getElementById("schemaBackdrop").addEventListener("click", () => toggleSchemaDrawer(false));

    // Mobil açılır/kapanır bölümler ve filtreler
    const mobSidebarBtn = document.getElementById("mobileSidebarToggle");
    const mobSidebarBody = document.getElementById("mobileSidebarBody");
    if (mobSidebarBtn && mobSidebarBody) {
      mobSidebarBtn.addEventListener("click", () => {
        const open = mobSidebarBody.classList.toggle("is-open");
        mobSidebarBtn.setAttribute("aria-expanded", open ? "true" : "false");
        mobSidebarBtn.textContent = open ? "Bölümler & Filtreler ▴" : "Bölümler & Filtreler ▾";
      });
      mobSidebarBody.addEventListener("click", (e) => {
        if (window.innerWidth <= 980 && e.target.closest(".section-nav-link")) {
          mobSidebarBody.classList.remove("is-open");
          mobSidebarBtn.setAttribute("aria-expanded", "false");
          mobSidebarBtn.textContent = "Bölümler & Filtreler ▾";
        }
      });
    }

    const mobPracBtn = document.getElementById("mobilePracticeFiltersToggle");
    const mobPracRow = document.getElementById("practiceSecondaryRow");
    if (mobPracBtn && mobPracRow) {
      mobPracBtn.addEventListener("click", () => {
        const open = mobPracRow.classList.toggle("is-open");
        mobPracBtn.setAttribute("aria-expanded", open ? "true" : "false");
        mobPracBtn.textContent = open ? "Konu & Zorluk Filtreleri ▴" : "Konu & Zorluk Filtreleri ▾";
      });
    }

    // PDF Sidebar arama ve filtre
    document.getElementById("pdfSearchInput").addEventListener("input", (e) => {
      state.pdfSearch = e.target.value;
      renderPdfView();
    });
    document.getElementById("pdfDiffFilter").addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      state.pdfDiff = btn.dataset.diff;
      e.currentTarget.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-active", c === btn));
      renderPdfView();
    });

    document.getElementById("expandAllSolutionsBtn").addEventListener("click", () => {
      window.PDF_SECTIONS.forEach((s) => s.questions.forEach((q) => (state.openSolutions[q.id] = true)));
      renderPdfView();
    });
    document.getElementById("collapseAllSolutionsBtn").addEventListener("click", () => {
      state.openSolutions = {};
      renderPdfView();
    });
    document.getElementById("resetProgressBtn").addEventListener("click", () => {
      if (!confirm("Tüm tamamlandı işaretleri ve boşluk doldurma skorları sıfırlansın mı?")) return;
      state.completedPdf = {};
      state.solvedBlanks = {};
      state.blankWork = {};
      savePersisted();
      updateProgressPill();
      renderPdfView();
      showToast("İlerleme sıfırlandı.");
    });

    // Practice toolbar
    document.getElementById("practiceSourceFilter").addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      state.practiceSource = btn.dataset.source;
      state.practiceIndex = 0;
      e.currentTarget.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-active", c === btn));
      renderPracticeView();
    });
    document.getElementById("practiceTopicFilter").addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      state.practiceTopic = btn.dataset.topic;
      state.practiceIndex = 0;
      e.currentTarget.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-active", c === btn));
      renderPracticeView();
    });
    document.getElementById("practiceDiffFilter").addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      state.practiceDiff = btn.dataset.diff;
      state.practiceIndex = 0;
      e.currentTarget.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-active", c === btn));
      renderPracticeView();
    });
    document.getElementById("practiceDensityToggle").addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      state.practiceDensity = btn.dataset.density;
      e.currentTarget.querySelectorAll(".seg-btn").forEach((c) => c.classList.toggle("is-active", c === btn));
      renderPracticeView();
    });
    document.getElementById("toggleWordBankBtn").addEventListener("click", (e) => {
      state.practiceWordBank = !state.practiceWordBank;
      e.currentTarget.textContent = `Kelime Bankası: ${state.practiceWordBank ? "Açık" : "Kapalı"}`;
      renderPracticeView();
    });
    document.getElementById("practiceViewMode").addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      state.practiceViewMode = btn.dataset.view;
      e.currentTarget.querySelectorAll(".seg-btn").forEach((c) => c.classList.toggle("is-active", c === btn));
      renderPracticeView();
    });
    document.getElementById("practiceUnsolvedOnlyBtn").addEventListener("click", (e) => {
      state.practiceUnsolvedOnly = !state.practiceUnsolvedOnly;
      state.practiceIndex = 0;
      e.currentTarget.classList.toggle("is-active", state.practiceUnsolvedOnly);
      renderPracticeView();
    });

    // Global delegation: input tracking, focus, keyboard navigation
    document.addEventListener("input", (e) => {
      const inp = e.target.closest(".sql-blank");
      if (!inp) return;
      const ctx = inp.dataset.blankCtx;
      const key = inp.dataset.blankKey;
      const work = getWork(ctx);
      work.values[key] = inp.value;
      if (work.checked || work.revealed) {
        work.checked = false;
        work.revealed = false;
        inp.classList.remove("is-correct", "is-wrong", "is-revealed");
      }
      if (ctx.startsWith("exam-")) {
        updateExamHudProgress();
      }
    });

    document.addEventListener("focusin", (e) => {
      const inp = e.target.closest(".sql-blank");
      if (!inp) return;
      state.focusedInput = { ctxKey: inp.dataset.blankCtx, blankKey: inp.dataset.blankKey };
    });

    document.addEventListener("keydown", (e) => {
      const inp = e.target.closest(".sql-blank");
      if (!inp || e.key !== "Enter") return;
      e.preventDefault();
      const ctx = inp.dataset.blankCtx;
      const all = Array.from(document.querySelectorAll(`.sql-blank[data-blank-ctx="${ctx}"]`));
      const i = all.indexOf(inp);
      if (i >= 0 && i < all.length - 1) {
        all[i + 1].focus();
      } else {
        // Son boşlukta Enter -> Kontrol Et (sınav hariç)
        const checkBtn = document.querySelector(`[data-action="check-blank"][data-ctx="${ctx}"]`);
        if (checkBtn) checkBtn.click();
      }
    });

    // Global delegation: clicks
    document.addEventListener("click", (e) => {
      // Kurulum scripti butonları
      if (e.target.id === "toggleSetupCodeBtn") {
        state.setupCodeOpen = !state.setupCodeOpen;
        renderPdfView();
        return;
      }
      if (e.target.id === "copySetupSqlBtn" || e.target.id === "schemaCopySqlBtn") {
        copyText(window.SETUP_SECTION.sql, "Kurulum scripti panoya kopyalandı!");
        return;
      }
      if (e.target.id === "downloadSetupSqlBtn" || e.target.id === "schemaDownloadSqlBtn") {
        downloadSqlFile();
        return;
      }

      // Sınav kurulum/kontrol butonları
      if (e.target.id === "startExamBtn") {
        state.exam.config = {
          source: document.getElementById("exCfgSource").value,
          kind: document.getElementById("exCfgKind").value,
          count: document.getElementById("exCfgCount").value,
          density: document.getElementById("exCfgDensity").value,
          minutes: Number(document.getElementById("exCfgTime").value),
          wordBank: document.getElementById("exCfgWordBank").value === "1"
        };
        startExam();
        return;
      }
      if (e.target.id === "finishExamBtn") {
        const prog = countExamBlanksProgress();
        if (prog.missing > 0) {
          state.exam.confirmFinish = true;
          renderExamView();
          return;
        }
        finishExam();
        return;
      }
      if (e.target.id === "confirmFinishExamBtn") {
        finishExam();
        return;
      }
      if (e.target.id === "cancelFinishExamBtn") {
        state.exam.confirmFinish = false;
        renderExamView();
        return;
      }
      if (e.target.id === "cancelExamBtn") {
        if (!confirm("Sınavdan çıkmak istediğine emin misin?")) return;
        clearExamTimer();
        state.exam.phase = "setup";
        renderExamView();
        return;
      }
      if (e.target.id === "newExamSetupBtn") {
        state.exam.phase = "setup";
        renderExamView();
        return;
      }
      if (e.target.id === "retryWrongExamBtn") {
        const wrong = state.exam.result ? state.exam.result.wrongExercises : [];
        if (wrong.length > 0) startExam(wrong);
        return;
      }

      // Kelime bankası chip tıklama
      const wbChip = e.target.closest(".wb-chip");
      if (wbChip) {
        const ctx = wbChip.dataset.wbCtx;
        const val = wbChip.dataset.wbVal;
        const work = getWork(ctx);
        const inputs = Array.from(document.querySelectorAll(`.sql-blank[data-blank-ctx="${ctx}"]`));
        if (inputs.length === 0) return;

        let targetInput = null;
        if (state.focusedInput && state.focusedInput.ctxKey === ctx) {
          targetInput = inputs.find((el) => el.dataset.blankKey === state.focusedInput.blankKey);
        }
        if (!targetInput) {
          targetInput = inputs.find((el) => !el.value.trim()) || inputs[0];
        }
        targetInput.value = val;
        work.values[targetInput.dataset.blankKey] = val;
        work.checked = false;
        work.revealed = false;
        wbChip.classList.add("is-used");
        targetInput.classList.remove("is-correct", "is-wrong", "is-revealed");
        // Bir sonraki boş alana odaklan
        const nextEmpty = inputs.find((el) => !el.value.trim());
        if (nextEmpty) nextEmpty.focus();
        if (ctx.startsWith("exam-")) updateExamHudProgress();
        return;
      }

      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const act = btn.dataset.action;

      if (act === "jump-setup-blanks") {
        state.practiceSource = "pdf-setup";
        state.practiceTopic = "ALL";
        state.practiceDiff = "ALL";
        state.practiceIndex = 0;
        document.querySelectorAll("#practiceSourceFilter .chip").forEach((c) => {
          c.classList.toggle("is-active", c.dataset.source === "pdf-setup");
        });
        document.querySelectorAll("#practiceTopicFilter .chip").forEach((c) => {
          c.classList.toggle("is-active", c.dataset.topic === "ALL");
        });
        switchMode("practice");
        return;
      }

      if (act === "toggle-sol") {
        const qid = btn.dataset.qid;
        state.openSolutions[qid] = !state.openSolutions[qid];
        renderPdfView();
        return;
      }

      if (act === "toggle-teacher") {
        const qid = btn.dataset.qid;
        state.openTeachers[qid] = !state.openTeachers[qid];
        renderPdfView();
        return;
      }

      if (act === "toggle-inline-blank") {
        const qid = btn.dataset.qid;
        state.openInlineBlanks[qid] = !state.openInlineBlanks[qid];
        renderPdfView();
        return;
      }

      if (act === "copy-q-sql") {
        const qid = btn.dataset.qid;
        for (const s of window.PDF_SECTIONS) {
          const found = s.questions.find((q) => q.id === qid);
          if (found && found.solutionCode) {
            copyText(found.solutionCode, `${qid} kodu kopyalandı!`);
            break;
          }
        }
        return;
      }

      if (act === "toggle-done") {
        const qid = btn.dataset.qid;
        state.completedPdf[qid] = btn.checked;
        savePersisted();
        updateProgressPill();
        const card = document.getElementById("card-" + qid);
        if (card) card.classList.toggle("is-done", btn.checked);
        // Sidebar sayacını güncelle
        const navLinks = document.querySelectorAll("#sectionNav .sec-count");
        window.PDF_SECTIONS.forEach((sec, idx) => {
          const done = sec.questions.filter((q) => state.completedPdf[q.id]).length;
          if (navLinks[idx + 1]) navLinks[idx + 1].textContent = `${done}/${sec.questions.length}`;
        });
        return;
      }

      // Boşluk doldurma eylemleri
      if (act === "check-blank") {
        const ctx = btn.dataset.ctx;
        const ex = BLANK_MAP[btn.dataset.ex];
        const density = btn.dataset.density || "normal";
        const work = getWork(ctx);
        const keys = getActiveBlankKeys(ex, density);
        work.results = {};
        let correct = 0;
        keys.forEach((k) => {
          const ok = isBlankCorrect(work.values[k] || "", ex.blanks[k], ex.kind);
          work.results[k] = ok;
          if (ok) correct += 1;
        });
        work.checked = true;
        work.revealed = false;
        work.hintText = "";
        const pct = Math.round((correct / keys.length) * 100);
        if (pct === 100) {
          state.solvedBlanks[ex.id] = { score: 100, density };
          savePersisted();
          updateProgressPill();
          showToast("Mükemmel! Tüm boşluklar doğru!");
        }
        refreshBlankWidget(ctx, ex.id, density);
        return;
      }

      if (act === "exam-preset") {
        const p = FINAL_PRESETS.find((x) => x.id === btn.dataset.preset);
        if (p) {
          state.exam.config = Object.assign({}, p.config);
          startExam();
        }
        return;
      }

      if (act === "toggle-review-code") {
        const exId = btn.dataset.ex;
        state.exam.openReviewCodes[exId] = !state.exam.openReviewCodes[exId];
        renderExamView();
        return;
      }

      if (act === "hint-blank") {
        const ctx = btn.dataset.ctx;
        const ex = BLANK_MAP[btn.dataset.ex];
        const density = btn.dataset.density || "normal";
        const work = getWork(ctx);
        const keys = getActiveBlankKeys(ex, density);
        let targetKey = null;
        if (state.focusedInput && state.focusedInput.ctxKey === ctx && keys.includes(state.focusedInput.blankKey)) {
          targetKey = state.focusedInput.blankKey;
        } else {
          targetKey =
            keys.find((k) => work.checked && !work.results[k]) ||
            keys.find((k) => !(work.values[k] || "").trim()) ||
            keys[0];
        }
        const num = keys.indexOf(targetKey) + 1;
        if (work.hintKey === targetKey && work.hintStage >= 1) {
          work.hintStage = 2;
          work.hintText = `Boşluk (${num}): ${ex.blanks[targetKey].hint} — Harf İpucu: ${buildLetterClue(
            ex.blanks[targetKey].display
          )}`;
        } else {
          work.hintKey = targetKey;
          work.hintStage = 1;
          work.hintText = `Boşluk (${num}): ${ex.blanks[targetKey].hint} (Harf ipucu için tekrar İpucu'ya bas.)`;
        }
        refreshBlankWidget(ctx, ex.id, density);
        return;
      }

      if (act === "reveal-blank") {
        const ctx = btn.dataset.ctx;
        const ex = BLANK_MAP[btn.dataset.ex];
        const density = btn.dataset.density || "normal";
        const work = getWork(ctx);
        getActiveBlankKeys(ex, density).forEach((k) => {
          work.values[k] = ex.blanks[k].display;
        });
        work.revealed = true;
        work.checked = false;
        work.hintText = "";
        refreshBlankWidget(ctx, ex.id, density);
        return;
      }

      if (act === "reset-blank") {
        const ctx = btn.dataset.ctx;
        const ex = BLANK_MAP[btn.dataset.ex];
        const density = ctx.startsWith("exam-") ? state.exam.config.density : state.practiceDensity;
        state.blankWork[ctx] = { values: {}, results: {}, checked: false, revealed: false, hintText: "" };
        refreshBlankWidget(ctx, ex.id, density);
        return;
      }

      // Practice navigation
      if (act === "practice-prev") {
        state.practiceIndex = Math.max(0, state.practiceIndex - 1);
        renderPracticeView();
        scrollActivePaletteDot();
        return;
      }
      if (act === "practice-next") {
        const len = getFilteredPracticeExercises().length;
        state.practiceIndex = Math.min(len - 1, state.practiceIndex + 1);
        renderPracticeView();
        scrollActivePaletteDot();
        return;
      }
      if (act === "practice-jump") {
        state.practiceIndex = Number(btn.dataset.index);
        renderPracticeView();
        scrollActivePaletteDot();
        return;
      }

      // Exam navigation
      if (act === "exam-prev") {
        state.exam.currentIndex = Math.max(0, state.exam.currentIndex - 1);
        renderExamView();
        scrollActivePaletteDot();
        return;
      }
      if (act === "exam-next") {
        state.exam.currentIndex = Math.min(state.exam.exercises.length - 1, state.exam.currentIndex + 1);
        renderExamView();
        scrollActivePaletteDot();
        return;
      }
      if (act === "exam-jump") {
        state.exam.currentIndex = Number(btn.dataset.index);
        renderExamView();
        scrollActivePaletteDot();
        return;
      }
    });
  }

  function scrollActivePaletteDot() {
    const strip = document.querySelector(".view.is-active .palette-strip");
    const active = strip && strip.querySelector(".pal-dot.is-current");
    if (strip && active && strip.scrollWidth > strip.clientWidth) {
      active.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }

  /* ---------------- Başlat ---------------- */
  applyTheme();
  updateSourceChipCounts();
  updateProgressPill();
  renderPdfView();
  renderSchemaView();
  bindEvents();
})();
