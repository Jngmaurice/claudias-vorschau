// Betriebsdaten – zentrale Stelle. Quellen: _unterlagen/FAKTEN.md (nicht öffentlich).
// Zeiten ändern: unten bei "zeiten" (0 = Sonntag … 6 = Samstag). Sonderzeiten/Urlaub bei "sonderzeiten".
export const DATEN = {
  name: "Claudias Imbiss",
  inhaberin: "Claudia Wentz",
  slogan: "Hauptsach gudd gess!",
  adresse: {
    strasse: "Saarbrücker Str.",          // Hausnummer fehlt (siehe OFFENE-PUNKTE.md)
    plz: "66625",
    ort: "Nohfelden-Türkismühle",
    land: "DE",
  },
  geo: { lat: 49.5778914, lng: 7.1116293 },
  telefon: { anzeige: "0176 55133299", tel: "+4917655133299" },
  email: "info@claudias-imbiss.de",
  website: "https://claudias-imbiss.de/",
  // Route: Google Maps per Koordinaten (Hausnummer fehlt), Apple Karten als Alternative
  route: {
    google: "https://www.google.com/maps/dir/?api=1&destination=49.5778914%2C7.1116293",
    apple: "https://maps.apple.com/?daddr=49.5778914,7.1116293&q=Claudias%20Imbiss",
    profil: "https://www.google.com/maps/place/Claudias+Imbiss/@49.5778914,7.1116293,17z",
  },
  bewertung: { schnitt: "4,8", anzahl: 22, quelle: "Google", stand: "22.12.2026" },
  // Winteröffnungszeiten laut Aushang (Nov. 2026). [von, bis] als "HH:MM"; leer = geschlossen.
  zeitenTitel: "Winteröffnungszeiten",
  zeiten: {
    1: [["11:00", "19:00"]],
    2: [["11:00", "19:00"]],
    3: [["11:00", "19:00"]],
    4: [["11:00", "19:00"]],
    5: [["11:00", "19:00"]],
    6: [["12:00", "19:00"]],
    0: [],
  },
  // Sonderzeiten: von/bis inklusive (JJJJ-MM-TT). zeiten: [] = zu, sonst eigene Zeiten.
  sonderzeiten: [
    { von: "2026-12-19", bis: "2027-01-03", text: "Betriebsferien", zeiten: [] },
  ],
  // An gesetzlichen Feiertagen im Saarland ist nicht belegt, ob geöffnet ist.
  // true = geschlossen, false = normale Zeiten, null = unbekannt (Hinweis "bitte anrufen")
  feiertageGeschlossen: null,
  // Telefon ist während der Öffnungszeiten erreichbar (Annahme, siehe OFFENE-PUNKTE.md)
  telefonNurZuOeffnungszeiten: true,
  // Antwortzeit E-Mail: nicht bestätigt -> keine Zusage
  antwortzeit: null,
  // WhatsApp: Mobilnummer vorhanden, aber nicht als Kontaktweg bestätigt -> aus
  whatsapp: null,
};
