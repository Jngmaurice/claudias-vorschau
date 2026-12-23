// Claudias Imbiss – Logik ohne Bibliotheken.
// Testparameter: ?zeit=2026-12-24T18:30 (Uhrzeit in Europe/Berlin simulieren), ?quick (keine Animation)
import { DATEN } from "./daten.js";
import { INHALTE } from "./inhalte.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const q = new URLSearchParams(location.search);
document.documentElement.classList.add("js");
if (q.has("quick")) document.documentElement.classList.add("quick");

/* ---------- Zeit in Europe/Berlin ---------- */
const TAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const KURZ = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

function jetzt() {
  const z = q.get("zeit");
  const m = z && z.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (m) return { y: +m[1], m: +m[2], d: +m[3], min: +m[4] * 60 + +m[5] };
  const p = Object.fromEntries(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, min: +p.hour * 60 + +p.minute };
}
const iso = (t) => `${t.y}-${String(t.m).padStart(2, "0")}-${String(t.d).padStart(2, "0")}`;
const plusTage = (t, n) => { const d = new Date(Date.UTC(t.y, t.m - 1, t.d + n)); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), min: 0 }; };
const wochentag = (t) => new Date(Date.UTC(t.y, t.m - 1, t.d)).getUTCDay();
const minuten = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
const uhr = (min) => { const h = Math.floor(min / 60) % 24, m = min % 60; return m ? `${h}:${String(m).padStart(2, "0")} Uhr` : `${h} Uhr`; };
const datum = (t) => `${KURZ[wochentag(t)]}, ${t.d}. ${MONATE[t.m - 1]}`;

// Gesetzliche Feiertage im Saarland
function feiertage(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const om = Math.floor((h + l - 7 * m + 114) / 31), od = ((h + l - 7 * m + 114) % 31) + 1;
  const ostern = { y, m: om, d: od };
  const f2 = (n, name) => [iso(plusTage(ostern, n)), name];
  return new Map([
    [`${y}-01-01`, "Neujahr"], f2(-2, "Karfreitag"), f2(1, "Ostermontag"), [`${y}-05-01`, "Tag der Arbeit"],
    f2(39, "Christi Himmelfahrt"), f2(50, "Pfingstmontag"), f2(60, "Fronleichnam"), [`${y}-08-15`, "Mariä Himmelfahrt"],
    [`${y}-10-03`, "Tag der Deutschen Einheit"], [`${y}-11-01`, "Allerheiligen"], [`${y}-12-25`, "1. Weihnachtstag"], [`${y}-12-26`, "2. Weihnachtstag"],
  ]);
}

function tag(t) {
  const k = iso(t);
  const sonder = DATEN.sonderzeiten.find((s) => k >= s.von && k <= s.bis);
  const feiertag = feiertage(t.y).get(k) || null;
  let zeiten = (DATEN.zeiten[wochentag(t)] || []).map(([a, b]) => [minuten(a), minuten(b)]);
  if (sonder) zeiten = (sonder.zeiten || []).map(([a, b]) => [minuten(a), minuten(b)]);
  else if (feiertag && DATEN.feiertageGeschlossen === true) zeiten = [];
  return { zeiten, sonder, feiertag, unsicher: !sonder && feiertag && DATEN.feiertageGeschlossen === null };
}

// Intervalle als absolute Minuten ab heute 0:00, auch über Mitternacht (bis < von)
function intervalle(heute, tageVor = 45) {
  const out = [];
  for (let n = -1; n <= tageVor; n++) {
    const t = plusTage(heute, n), info = tag(t);
    for (const [a, b] of info.zeiten) out.push({ von: n * 1440 + a, bis: n * 1440 + (b <= a ? b + 1440 : b), tag: t, info });
  }
  return out;
}

function status() {
  const t = jetzt(), heute = tag(t), iv = intervalle(t);
  const offen = iv.find((x) => t.min >= x.von && t.min < x.bis);
  const naechst = iv.find((x) => x.von > t.min);
  let lang, kurz, zustand;
  if (heute.unsicher) {
    zustand = "unbekannt";
    lang = `Heute ist ${heute.feiertag}. Ob offen ist, bitte kurz anrufen.`;
    kurz = lang;
  } else if (offen) {
    zustand = "offen";
    const rest = offen.bis - t.min;
    lang = `Jetzt geöffnet bis ${uhr(offen.bis % 1440)}${rest <= 45 ? `, noch ${rest} Minuten` : ""}`;
    kurz = lang;
  } else {
    zustand = "zu";
    let wann = "Nächste Öffnung folgt";
    if (naechst) {
      const diff = Math.floor(naechst.von / 1440);
      wann = diff === 0 ? `Öffnet heute um ${uhr(naechst.von % 1440)}`
        : diff === 1 ? `Öffnet morgen um ${uhr(naechst.von % 1440)}`
        : `Öffnet ${datum(naechst.tag)} um ${uhr(naechst.von % 1440)}`;
    }
    const s = heute.sonder;
    if (s) {
      const [y, m, d] = s.bis.split("-").map(Number);
      lang = `${s.text} bis ${datum({ y, m, d })} – ${wann.replace("Öffnet ", "ab ").replace(" um ", ", ")} wieder da.`;
      kurz = `${s.text}. ${wann}.`;
    } else {
      lang = `Gerade geschlossen. ${wann}.`;
      kurz = lang;
    }
  }
  return { t, offen: !!offen, zustand, lang, kurz, sonder: heute.sonder };
}

function zeigeStatus() {
  const s = status();
  const schild = $("[data-schild]");
  if (schild) {
    schild.dataset.zustand = s.zustand;
    $(".schild__neon", schild).textContent = s.zustand === "offen" ? "Geöffnet" : s.zustand === "zu" ? "Geschlossen" : "Feiertag";
  }
  $("[data-status]").textContent = s.lang;
  $("[data-status-kurz]").textContent = s.kurz;
  $("[data-zeiten-titel]").textContent = DATEN.zeitenTitel;

  // Wochenliste Mo–So mit Heute-Markierung
  const reihe = [1, 2, 3, 4, 5, 6, 0], heute = wochentag(s.t);
  $("[data-woche]").innerHTML = reihe.map((w) => {
    const z = DATEN.zeiten[w] || [];
    const txt = z.length ? z.map(([a, b]) => `${a}–${b}`).join(", ") : "geschlossen";
    return `<tr${w === heute ? ' class="heute" aria-current="date"' : ""}><th scope="row">${TAGE[w]}</th><td>${txt}</td></tr>`;
  }).join("");
  const sonderEl = $("[data-sonder]");
  const kommend = DATEN.sonderzeiten.filter((x) => x.bis >= iso(s.t));
  if (kommend.length) {
    sonderEl.hidden = false;
    sonderEl.textContent = kommend.map((x) => {
      const [a, b] = [x.von, x.bis].map((v) => { const [y, m, d] = v.split("-").map(Number); return datum({ y, m, d }); });
      return `${x.text}: ${a} bis ${b}${x.zeiten && x.zeiten.length ? "" : " geschlossen"}`;
    }).join(" · ");
  }

  // Erreichbarkeit: außerhalb der Zeiten statt Anruf die E-Mail anbieten
  const telOk = !DATEN.telefonNurZuOeffnungszeiten || s.offen;
  $$("[data-erreichbar]").forEach((e) => (e.textContent = telOk ? "jetzt erreichbar" : "während der Öffnungszeiten"));
  const lk = $("[data-leiste-kontakt]");
  if (lk) {
    lk.href = telOk ? `tel:${DATEN.telefon.tel}` : `mailto:${DATEN.email}?subject=${encodeURIComponent("Frage an Claudias Imbiss")}`;
    $("[data-leiste-text]", lk).textContent = telOk ? "Anrufen" : "E-Mail";
    lk.dataset.cta = telOk ? "leiste-anruf" : "leiste-email";
  }
}

/* ---------- Speisekarte ---------- */
const euro = (n) => new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(n);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const L = INHALTE.allergenLegende;
const ALLERGEN_CHIP = `<span class="chip" data-platzhalter="Allergene vom Betrieb fehlen">* Allergene folgen</span>`;
function kennz(e) {
  const a = e.allergene;
  const al = Array.isArray(a)
    ? a.map((k) => `<abbr title="${esc(L[k] || k)}">${esc(k)}</abbr>`).join(", ")
    : `<span class="stern" title="Allergene folgen">*</span>`;
  const zs = Array.isArray(e.zusatz) && e.zusatz.length ? ` <sup>${e.zusatz.join(",")}</sup>` : "";
  return al + zs;
}
const fehltAllergen = (liste) => liste.some((e) => !Array.isArray(e.allergene));
function preis(e) {
  return e.preis == null ? `<span class="chip" data-platzhalter="Preis nicht belegt">Preis folgt</span>` : euro(e.preis);
}
function zeigeKarte() {
  $("[data-tafel-text]").textContent = INHALTE.tafel.text || "Tagesangebot folgt";
  if (INHALTE.tafel.text) $("[data-tafel-text]").removeAttribute("data-platzhalter");

  if (fehltAllergen(INHALTE.menues)) $("[data-menues-chip]").innerHTML = ALLERGEN_CHIP;
  $("[data-menues]").innerHTML = INHALTE.menues.map((m) => `
    <li class="bon"><p class="bon__name">${esc(m.name)}${kennz(m)}</p><p class="bon__info">${esc(m.info)}</p><p class="bon__preis">${euro(m.preis)}</p></li>`).join("");

  $("[data-karte]").innerHTML = INHALTE.karte.map((g) => `
    <div class="gruppe"><div class="gruppe__kopf"><h3 class="band" id="k-${g.id}">${esc(g.titel)}</h3>${fehltAllergen(g.eintraege) ? ALLERGEN_CHIP : ""}</div><ul class="posten">${g.eintraege.map((e) => `
      <li><span class="posten__name">${esc(e.name)}${kennz(e)}</span><span class="posten__punkte" aria-hidden="true"></span><span class="posten__preis">${preis(e)}</span>
      <span class="posten__info">${esc(e.info)}${e.mengeFehlt ? ` <span class="chip" data-platzhalter="Menge nicht belegt">Menge folgt</span>` : ""}</span></li>`).join("")}
    </ul></div>`).join("");

  $("[data-sprung]").innerHTML = [`<a href="#menues">Spar-Menüs</a>`, ...INHALTE.karte.map((g) => `<a href="#k-${g.id}">${esc(g.titel)}</a>`)].join("");
  $("[data-legende]").innerHTML = Object.entries(L).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
  $("[data-stimmen]").innerHTML = INHALTE.stimmen.map((s) => `<li><blockquote><p>„${esc(s.text)}“</p></blockquote><small>Google-Rezension, ${esc(s.wann)}</small></li>`).join("");
}

/* ---------- Galerie-Dialog ---------- */
function galerie() {
  const dlg = $("[data-dialog]"), bild = $("[data-dialog-bild]"), text = $("[data-dialog-text]");
  const knoepfe = $$("[data-gross]");
  let i = 0, ausloeser = null;
  const zeige = (n) => {
    i = (n + knoepfe.length) % knoepfe.length;
    const k = knoepfe[i], img = $("img", k), name = k.dataset.gross;
    const gross = $$("source, img", k).flatMap((s) => (s.getAttribute("srcset") || "").split(",")).map((x) => x.trim().split(" ")[0]).filter((x) => x.endsWith(".webp")).pop() || img.src;
    bild.src = gross; bild.alt = img.alt; bild.width = img.width; bild.height = img.height;
    text.textContent = `${img.alt} – Foto: Claudias Imbiss (${i + 1} von ${knoepfe.length})`;
    bild.dataset.name = name;
  };
  knoepfe.forEach((k, n) => k.addEventListener("click", () => { ausloeser = k; zeige(n); dlg.showModal(); $("[data-dialog-zu]").focus(); }));
  $("[data-dialog-zu]").addEventListener("click", () => dlg.close());
  $("[data-dialog-vor]").addEventListener("click", () => zeige(i + 1));
  $("[data-dialog-zurueck]").addEventListener("click", () => zeige(i - 1));
  dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") zeige(i + 1); if (e.key === "ArrowLeft") zeige(i - 1); });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => ausloeser && ausloeser.focus());
  let x0 = null;
  dlg.addEventListener("pointerdown", (e) => (x0 = e.clientX));
  dlg.addEventListener("pointerup", (e) => { if (x0 != null && Math.abs(e.clientX - x0) > 50) zeige(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
}

/* ---------- Kopf, Menü, Aktionsleiste ---------- */
function navigation() {
  const knopf = $("[data-menue]"), nav = $("#nav"), mq = matchMedia("(max-width: 1023.98px)");
  const setze = (auf) => {
    knopf.setAttribute("aria-expanded", String(auf));
    nav.classList.toggle("ist-offen", auf);
    if (mq.matches && !auf) nav.setAttribute("inert", ""); else nav.removeAttribute("inert");
  };
  knopf.addEventListener("click", () => setze(knopf.getAttribute("aria-expanded") !== "true"));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => mq.matches && setze(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && knopf.getAttribute("aria-expanded") === "true") { setze(false); knopf.focus(); } });
  mq.addEventListener("change", () => setze(false));
  setze(false);
}

function aktionsleiste() {
  const leiste = $("[data-aktionsleiste]"), kopf = $("#kopf");
  const sicht = { hero: true, kontakt: false, fuss: false };
  let fokusFeld = false;
  const update = () => {
    const weg = sicht.hero || sicht.kontakt || sicht.fuss || fokusFeld;
    leiste.classList.toggle("ist-weg", weg);
    leiste.toggleAttribute("inert", weg);
    kopf.classList.toggle("kopf--primaer", !sicht.hero && !sicht.kontakt);
  };
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { sicht[e.target.dataset.beob] = e.isIntersecting; });
    update();
  });
  const ziele = [["hero", "[data-hero-cta]"], ["kontakt", "[data-kontaktbereich] .wege"], ["fuss", "[data-fuss]"]];
  ziele.forEach(([k, s]) => { const el = $(s); if (el) { el.dataset.beob = k; io.observe(el); } });
  document.addEventListener("focusin", (e) => { fokusFeld = e.target.matches("input, textarea, select"); update(); });
  document.addEventListener("focusout", () => { fokusFeld = false; update(); });
  update();
}

function platzhalterSchalter() {
  const k = $("[data-platzhalter-schalter]");
  k.addEventListener("click", () => {
    const an = document.documentElement.classList.toggle("zeige-platzhalter");
    k.setAttribute("aria-pressed", String(an));
    k.textContent = an ? `Platzhalter ausblenden (${$$("[data-platzhalter]").length})` : "Platzhalter zeigen";
  });
}

/* ---------- Strukturierte Daten aus daten.js ---------- */
function jsonLd() {
  const tageEn = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const ld = {
    "@context": "https://schema.org", "@type": "FastFoodRestaurant",
    name: DATEN.name, slogan: DATEN.slogan, telephone: DATEN.telefon.tel, email: DATEN.email,
    url: "https://www.example.de/", image: "https://www.example.de/assets/img/og-claudias-imbiss.jpg",
    hasMenu: "https://www.example.de/#karte", servesCuisine: ["Imbiss", "Currywurst", "Pommes frites", "Grill"], priceRange: "2–11 €",
    address: { "@type": "PostalAddress", streetAddress: DATEN.adresse.strasse, postalCode: DATEN.adresse.plz, addressLocality: DATEN.adresse.ort, addressRegion: "Saarland", addressCountry: DATEN.adresse.land },
    geo: { "@type": "GeoCoordinates", latitude: DATEN.geo.lat, longitude: DATEN.geo.lng },
    openingHoursSpecification: Object.entries(DATEN.zeiten).flatMap(([w, z]) => z.map(([a, b]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: tageEn[w], opens: a, closes: b }))),
    specialOpeningHoursSpecification: DATEN.sonderzeiten.filter((s) => !s.zeiten.length).map((s) => ({ "@type": "OpeningHoursSpecification", validFrom: s.von, validThrough: s.bis, opens: "00:00", closes: "00:00" })),
  };
  const s = document.createElement("script");
  s.type = "application/ld+json"; s.textContent = JSON.stringify(ld);
  document.head.append(s);
}

zeigeStatus();
zeigeKarte();
galerie();
navigation();
aktionsleiste();
platzhalterSchalter();
jsonLd();
setInterval(zeigeStatus, 60_000);
