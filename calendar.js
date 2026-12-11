(() => {
  const YEAR = 2027;
  const DAY_MS = 86400000;

  const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const TA_MONTHS_G = ["ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்", "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"];
  const EN_DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const TA_DOW = ["ஞா", "தி", "செ", "பு", "வி", "வெ", "ச"];
  const EN_DOW_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  // NZ school terms 2027 (NZ Gazette 2025-sl2489)
  const TERMS = [
    { n: 1, start: "2027-01-28", end: "2027-04-09" },
    { n: 2, start: "2027-04-27", end: "2027-07-02" },
    { n: 3, start: "2027-07-19", end: "2027-09-24" },
    { n: 4, start: "2027-10-11", end: "2027-12-17" },
  ];

  // Tamil solar months: first day (Gregorian) of each month in 2027, anchored to the Tamil Nadu 2027 holiday list
  const TAMIL_MONTHS = [
    { start: "2026-12-16", en: "Margazhi", ta: "மார்கழி" },
    { start: "2027-01-15", en: "Thai", ta: "தை" },
    { start: "2027-02-13", en: "Maasi", ta: "மாசி" },
    { start: "2027-03-15", en: "Panguni", ta: "பங்குனி" },
    { start: "2027-04-14", en: "Chithirai", ta: "சித்திரை" },
    { start: "2027-05-15", en: "Vaikasi", ta: "வைகாசி" },
    { start: "2027-06-16", en: "Aani", ta: "ஆனி" },
    { start: "2027-07-17", en: "Aadi", ta: "ஆடி" },
    { start: "2027-08-18", en: "Aavani", ta: "ஆவணி" },
    { start: "2027-09-18", en: "Purattasi", ta: "புரட்டாசி" },
    { start: "2027-10-18", en: "Aippasi", ta: "ஐப்பசி" },
    { start: "2027-11-17", en: "Karthigai", ta: "கார்த்திகை" },
    { start: "2027-12-17", en: "Margazhi", ta: "மார்கழி" },
  ];

  const PUBLIC = {
    "2027-01-01": "New Year's Day",
    "2027-01-04": "Day after New Year's Day (observed)",
    "2027-01-25": "Wellington Anniversary Day",
    "2027-02-08": "Waitangi Day (observed)",
    "2027-03-26": "Good Friday",
    "2027-03-29": "Easter Monday",
    "2027-04-26": "Anzac Day (observed)",
    "2027-06-07": "King's Birthday",
    "2027-06-25": "Matariki",
    "2027-10-25": "Labour Day",
    "2027-12-27": "Christmas Day (observed)",
    "2027-12-28": "Boxing Day (observed)",
  };

  const FESTIVALS = {
    "2027-01-15": "Thai Pongal · தைப்பொங்கல்",
    "2027-01-16": "Thiruvalluvar Day · திருவள்ளுவர் தினம்",
    "2027-02-21": "International Mother Language Day · உலக தாய்மொழி தினம்",
    "2027-04-14": "Tamil New Year · தமிழ்ப் புத்தாண்டு",
    "2027-09-04": "Vinayakar Chathurthi · விநாயகர் சதுர்த்தி",
    "2027-10-08": "Ayutha Pooja · ஆயுத பூஜை",
    "2027-10-09": "Vijaya Dasami · விஜயதசமி",
    "2027-10-28": "Deepavali · தீபாவளி",
  };

  // Saturdays that fall on a public occasion; class to be confirmed by the school
  const CHECK = {
    "2027-02-06": "Waitangi Day – please confirm class with the school",
    "2027-03-27": "Easter Saturday – please confirm class with the school",
  };

  const $ = (s) => document.querySelector(s);
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const dayDiff = (a, b) => Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / DAY_MS);
  const fmt = (d, o = { day: "numeric", month: "short" }) => d.toLocaleDateString("en-NZ", o);
  const fmtLong = (d) => d.toLocaleDateString("en-NZ", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const terms = TERMS.map((t) => ({ ...t, s: parse(t.start), e: parse(t.end) }));
  const tamilStarts = TAMIL_MONTHS.map((m) => ({ ...m, d: parse(m.start) }));

  function termOf(d) {
    return terms.find((t) => d >= t.s && d <= t.e) || null;
  }

  function tamilDate(d) {
    let cur = tamilStarts[0];
    for (const m of tamilStarts) { if (m.d <= d) cur = m; else break; }
    return { month: cur, day: dayDiff(d, cur.d) + 1 };
  }

  function dayInfo(d) {
    const key = iso(d);
    const term = termOf(d);
    const isSat = d.getDay() === 6;
    return {
      key, term, isSat,
      isClass: !!term && isSat,
      pub: PUBLIC[key], fest: FESTIVALS[key], check: CHECK[key],
      tamil: tamilDate(d),
    };
  }

  const classDays = [];
  for (let d = parse(`${YEAR}-01-01`); d.getFullYear() === YEAR; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    if (d.getDay() === 6 && termOf(d)) classDays.push(new Date(d));
  }

  function tooltip(d, info) {
    const parts = [fmtLong(d), `${info.tamil.month.ta} ${info.tamil.day} (${info.tamil.month.en})`];
    if (info.isClass) parts.push(`Class day – Term ${info.term.n}`);
    else if (info.term) parts.push(`Term ${info.term.n}`);
    else parts.push("School holidays");
    if (info.pub) parts.push(`NZ holiday: ${info.pub}`);
    if (info.fest) parts.push(info.fest);
    if (info.check) parts.push(info.check);
    return parts.join("\n");
  }

  function buildMonth(m) {
    const first = new Date(YEAR, m, 1);
    const last = new Date(YEAR, m + 1, 0);
    const t1 = tamilDate(first).month, t2 = tamilDate(last).month;
    const tamilNames = t1 === t2 ? t1.ta : `${t1.ta} · ${t2.ta}`;
    const today = iso(new Date());

    let html = `<article class="month"><div class="month-head"><h4>${EN_MONTHS[m]} ${YEAR}</h4><span class="ta-m" lang="ta">${TA_MONTHS_G[m]} · ${tamilNames}</span></div><div class="grid">`;
    html += EN_DOW.map((n, i) => `<div class="dow">${n}<small lang="ta">${TA_DOW[i]}</small></div>`).join("");
    for (let i = 0; i < first.getDay(); i++) html += `<div class="day empty"></div>`;
    for (let day = 1; day <= last.getDate(); day++) {
      const d = new Date(YEAR, m, day);
      const info = dayInfo(d);
      const cls = ["day"];
      if (info.isClass) cls.push("class");
      else if (!info.term) cls.push("holiday");
      if (info.pub) cls.push("public");
      if (info.fest) cls.push("festival");
      if (info.isClass && info.check) cls.push("check");
      if (info.key === today) cls.push("today");
      const tl = info.tamil.day === 1 ? `${info.tamil.month.ta} 1` : info.tamil.day;
      html += `<div class="${cls.join(" ")}" data-key="${info.key}" title="${tooltip(d, info).replace(/"/g, "&quot;")}">${day}<span class="ta-d${info.tamil.day === 1 ? " first" : ""}" lang="ta">${tl}</span></div>`;
    }
    return html + `</div></article>`;
  }

  function renderYear() {
    $("#view-year").innerHTML = `<div class="months">${EN_MONTHS.map((_, m) => buildMonth(m)).join("")}</div>`;
    $("#view-year").addEventListener("click", (e) => {
      const cell = e.target.closest(".day[data-key]");
      if (!cell) return;
      document.querySelectorAll(".day.selected").forEach((x) => x.classList.remove("selected"));
      cell.classList.add("selected");
      const box = $("#dayInfo");
      box.textContent = cell.title;
      box.classList.add("show");
    });
  }

  function renderTerms() {
    $("#terms").innerHTML = terms.map((t) => {
      const n = classDays.filter((d) => d >= t.s && d <= t.e).length;
      return `<div class="term-card"><h4>Term ${t.n}</h4><p>${fmt(t.s)} – ${fmt(t.e, { day: "numeric", month: "short", year: "numeric" })}</p><p class="count">${n} Saturday classes</p></div>`;
    }).join("");
  }

  function renderList() {
    $("#view-list").innerHTML = terms.map((t) => {
      const days = classDays.filter((d) => d >= t.s && d <= t.e);
      const rows = days.map((d) => {
        const info = dayInfo(d);
        const notes = [info.fest, info.check].filter(Boolean).join(" · ");
        return `<li><span class="d">${fmt(d, { weekday: "short", day: "numeric", month: "long" })}</span><span class="t" lang="ta">${info.tamil.month.ta} ${info.tamil.day}</span><span class="n">${notes}</span></li>`;
      }).join("");
      return `<section class="list-term"><h4>Term ${t.n} · ${fmt(t.s)} – ${fmt(t.e)} · ${days.length} classes · 9:00–11:00 AM</h4><ol>${rows}</ol></section>`;
    }).join("");
  }

  function renderKeyDates() {
    const items = [];
    terms.forEach((t) => {
      items.push([t.s, `Term ${t.n} starts`, "term"]);
      items.push([t.e, `Term ${t.n} ends`, "term"]);
    });
    items.push([classDays[0], "First Saturday class of 2027", "term"]);
    items.push([classDays[classDays.length - 1], "Last Saturday class of 2027", "term"]);
    Object.entries(FESTIVALS).forEach(([k, v]) => items.push([parse(k), v, "fest"]));
    ["2027-01-25", "2027-03-26", "2027-06-07", "2027-06-25", "2027-10-25"].forEach((k) => items.push([parse(k), PUBLIC[k], "pub"]));
    items.sort((a, b) => a[0] - b[0]);
    const label = { term: "School", pub: "NZ holiday", fest: "Tamil" };
    $("#keydates").innerHTML = items.map(([d, text, type]) =>
      `<li><b>${fmt(d, { weekday: "short", day: "numeric", month: "short" })}</b> – ${text}<span class="tag tag-${type}">${label[type]}</span></li>`
    ).join("");
  }

  function setupCountdown() {
    const el = $("#countdown");
    const days = dayDiff(classDays[0], new Date());
    if (days > 0) {
      el.textContent = `First class: ${fmtLong(classDays[0])} · ${days} day${days === 1 ? "" : "s"} to go`;
      el.hidden = false;
    } else if (days === 0) {
      el.textContent = "Our first class of 2027 is today!";
      el.hidden = false;
    }
  }

  function setupForm() {
    const form = $("#enquiryForm");
    const msg = $("#formMsg"), btn = $("#formBtn");
    const f = { name: $("#fName"), email: $("#fEmail"), phone: $("#fPhone"), message: $("#fMessage") };
    const show = (text, ok) => { msg.textContent = text; msg.className = `form-msg ${ok ? "ok" : "err"}`; };
    const clearErr = () => Object.values(f).forEach((el) => el.removeAttribute("aria-invalid"));

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearErr();
      const v = Object.fromEntries(Object.entries(f).map(([k, el]) => [k, el.value.trim()]));

      if (!v.name) { f.name.setAttribute("aria-invalid", "true"); f.name.focus(); return show("Please enter your name.", false); }
      if (!v.email && !v.phone) {
        f.email.setAttribute("aria-invalid", "true"); f.phone.setAttribute("aria-invalid", "true"); f.email.focus();
        return show("Please enter an email address or a phone number.", false);
      }
      if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) {
        f.email.setAttribute("aria-invalid", "true"); f.email.focus(); return show("Please enter a valid email address.", false);
      }
      if (v.phone && !/^\+?[\d\s()-]{7,30}$/.test(v.phone)) {
        f.phone.setAttribute("aria-invalid", "true"); f.phone.focus(); return show("Please enter a valid phone number.", false);
      }

      if ($("#fHoney").value) { form.reset(); return show("Thank you! Your message has been sent.", true); }

      btn.disabled = true;
      show("Sending…", true);
      try {
        const res = await fetch("https://formsubmit.co/ajax/nztamilschool@gmail.com", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            name: v.name, email: v.email || "Not provided", phone: v.phone || "Not provided", message: v.message || "(no message)",
            _subject: `Website enquiry from ${v.name}`, _template: "table", _captcha: "false",
            ...(v.email ? { _replyto: v.email } : {}),
          }),
        });
        const data = await res.json();
        if (!res.ok || String(data.success) !== "true") throw new Error(data.message || "Send failed");
        form.reset();
        show("Thank you! Your message has been sent. We will get back to you soon.", true);
      } catch {
        const body = encodeURIComponent(`Name: ${v.name}\nEmail: ${v.email}\nPhone: ${v.phone}\n\n${v.message}`);
        msg.className = "form-msg err";
        msg.innerHTML = `Sorry, we could not send your message. Please <a href="mailto:nztamilschool@gmail.com?subject=Website%20enquiry&body=${body}">email us directly</a> or call us.`;
      } finally {
        btn.disabled = false;
      }
    });
  }

  function setupUI() {
    const details = $("#calDetails");
    $("#printBtn").addEventListener("click", () => { details.open = true; $("#view-year").hidden = false; window.print(); });
    setupForm();
    document.querySelectorAll(".tabs button").forEach((b) => b.addEventListener("click", () => {
      document.querySelectorAll(".tabs button").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      $("#view-year").hidden = b.dataset.view !== "year";
      $("#view-list").hidden = b.dataset.view !== "list";
    }));
    $("#toggleTamil").addEventListener("change", (e) => document.body.classList.toggle("hide-tamil", !e.target.checked));

    const nav = $("#nav"), toggle = document.querySelector(".nav-toggle");
    toggle.addEventListener("click", () => toggle.setAttribute("aria-expanded", String(nav.classList.toggle("open"))));
    nav.addEventListener("click", (e) => { if (e.target.tagName === "A") { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); } });
  }

  renderTerms();
  renderYear();
  renderList();
  renderKeyDates();
  setupCountdown();
  setupUI();
})();
