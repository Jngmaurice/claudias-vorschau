// Wechselnde Inhalte: Speisekarte, Tafel, Stimmen. Preise in Euro inkl. MwSt.
// Quelle der Karte: Speisekarte-Aushang Nov. 2026 (claudias-imbiss.de).
// allergene: Kürzel aus der Legende unten, z. B. ["A", "C"]. null = noch nicht angegeben (Platzhalter).
// zusatz: Zusatzstoff-Nummern, z. B. [1, 3]. null = noch nicht angegeben.
export const INHALTE = {
  tafel: {
    // Was heute auf der Kreidetafel steht. text: null -> Platzhalter
    text: null,
    hinweis: "Tagesangebot von der Tafel – trägt Claudia hier selbst ein",
  },
  menues: [
    { name: "Menü 1 – Currywurst", info: "Currywurst mit Currysauce + Pommes + 1 Getränk", preis: 9.0, allergene: null, zusatz: null },
    { name: "Menü 2 – Rostwurst", info: "Rostwurst + Pommes + 1 Getränk", preis: 8.5, allergene: null, zusatz: null },
    { name: "Menü 3 – Curry-Klops", info: "Curry-Klops (250 g) + Pommes + 1 Getränk", preis: 11.0, allergene: null, zusatz: null },
  ],
  karte: [
    {
      id: "curry", titel: "Currywurst & Co.",
      eintraege: [
        { name: "Currywurst weiß", info: "mit Currysauce und ½ Doppelweck", preis: 4.0 },
        { name: "Currywurst rot", info: "mit Currysauce und ½ Doppelweck", preis: 4.0 },
        { name: "Curry-Klops (250 g)", info: "mit Currysauce und ½ Doppelweck", preis: 6.0 },
        { name: "Curry-Frikadelle", info: "mit ½ Weck", preis: 5.0 },
        { name: "Frikadelle", info: "mit ½ Weck", preis: 4.5 },
        { name: "Gammler", info: "mit ½ Doppelweck mit Currysauce", preis: 2.0 },
      ],
    },
    {
      id: "grill", titel: "Vom Grill",
      eintraege: [
        { name: "Rostwurst weiß", info: "mit ½ Weck", preis: 3.5 },
        { name: "Rostwurst rot", info: "mit ½ Weck", preis: 3.5 },
      ],
    },
    {
      id: "pommes", titel: "Pommes",
      eintraege: [
        { name: "Pommes normal", info: "", preis: 3.0 },
        { name: "Pommes rot-weiß", info: "mit Ketchup & Mayo", preis: 4.0 },
        { name: "Pommes groß", info: "", preis: 5.0 },
        { name: "Pommes groß rot-weiß", info: "mit Ketchup & Mayo", preis: 6.0 },
      ],
    },
    {
      id: "extras", titel: "Beilagen & Extras",
      eintraege: [
        { name: "Currysauce", info: "", preis: 0.7 },
        { name: "Mayonnaise", info: "", preis: 0.5 },
        { name: "Ketchup", info: "", preis: 0.5 },
        { name: "Röstzwiebel", info: "", preis: 0.7 },
      ],
    },
    {
      id: "getraenke", titel: "Getränke",
      eintraege: [
        { name: "Stubbi / Gründels Fresh", info: "0,33 l", preis: 2.5 },
        { name: "Wasser", info: "0,5 l", preis: 2.5 },
        { name: "Cola", info: "0,5 l", preis: 2.5 },
        { name: "Cola Zero", info: "0,5 l", preis: 2.5 },
        { name: "Sprite", info: "0,5 l", preis: 2.5 },
        { name: "Fanta", info: "0,5 l", preis: 2.5 },
        { name: "Kaffee schwarz", info: "", preis: 2.0, mengeFehlt: true },
        { name: "Espresso", info: "", preis: 2.0 },
        { name: "Glühwein", info: "im Winter", preis: null },
      ],
    },
  ],
  // 14 Hauptallergene nach LMIV Anhang II
  allergenLegende: {
    A: "glutenhaltiges Getreide", B: "Krebstiere", C: "Eier", D: "Fisch", E: "Erdnüsse",
    F: "Soja", G: "Milch/Laktose", H: "Schalenfrüchte (Nüsse)", L: "Sellerie", M: "Senf",
    N: "Sesam", O: "Schwefeldioxid/Sulfite", P: "Lupinen", R: "Weichtiere",
  },
  // Kurze Zitate aus Google-Rezensionen (gekürzt, ohne Namen). Freigabe vor Livegang.
  stimmen: [
    { text: "Super Currywurst mit echt knackigen Pommes und einer leckeren hausgemachte Soße", wann: "Nov. 2026" },
    { text: "Der Imbiss ist, wie man es sich wünscht – einfach lecker. Die Besitzerin ist super freundlich.", wann: "Dez. 2026" },
    { text: "Ob Klopse, Frikadellen oder Würstchen, ausgezeichnete Qualität.", wann: "Nov. 2026" },
  ],
};
