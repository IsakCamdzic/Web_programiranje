// Sav tekst sajta je ovdje. Komponente ga samo prikazuju.

export const socialLinks = [
  { name: "Moodle", url: "http://ipi-nastava.ba/moodle/login/index.php" },
  { name: "Facebook", url: "https://www.facebook.com/ipiakademija/" },
  { name: "YouTube", url: "https://www.youtube.com/channel/UCK0FwOGEVWpRoYuXt038edw" },
  { name: "Instagram", url: "https://www.instagram.com/ipi_akademija/" },
];

// ---------- Početna ----------
export const usefulLinks = [
  { name: "Agencija za razvoj visokog obrazovanja i osiguranje kvaliteta", url: "http://hea.gov.ba" },
  { name: "European Higher Education Area and Bologna Process", url: "http://www.ehea.info/" },
  { name: "Centar za informiranje i priznavanje dokumenata", url: "http://www.cip.gov.ba/" },
];

export const news = [
  { id: 1, title: "Obavijest o odbrani završnog rada", text: "Kapetanović Dženita, 02.12.2026. u 09:00 sati.", date: "24.11.2026", image: "/images/novost-1.png" },
  { id: 2, title: "Obavijest o odbrani završnog rada", text: "Đedović Medina, 23.11.2026. u 15:30 sati.", date: "16.11.2026", image: "/images/novost-2.png" },
  { id: 3, title: "Obavijest o odbrani završnog rada", text: "Klopić Ena, 19.11.2026. u 15:30 sati.", date: "12.11.2026", image: "/images/novost-3.png" },
  { id: 4, title: "Obavijest o odbrani završnog rada", text: "Jurišić Mia, 18.11.2026. u 16:15 sati.", date: "11.11.2026", image: "/images/novost-4.png" },
];

export const partners = [
  { id: 1, image: "/images/partner-1.jpg" },
  { id: 2, image: "/images/partner-2.jpg" },
  { id: 3, image: "/images/partner-3.jpg" },
  { id: 4, image: "/images/partner-4.jpg" },
  { id: 5, image: "/images/partner-5.jpg" },
  { id: 6, image: "/images/partner-6.jpg" },
  { id: 7, image: "/images/partner-7.jpg" },
];

// ---------- Nastava ----------
export const documents = [
  { id: 1, title: "Apsolventsko-imatrikulanski rok - oktobar 2026", url: "https://ipi-akademija.ba/file/apsolventsko-imatrikulanski-rok-okt-26/411" },
  { id: 2, title: "Plan realizacije nastave, ak. 2026/27. godina", url: "https://ipi-akademija.ba/file/plan-realizacije-nastave-ak-2026-27/406" },
  { id: 3, title: "Raspored 2026 2027 zimski semestar", url: "https://ipi-akademija.ba/file/raspored-2026-2027-zimski-semestar-zadnji/405" },
  { id: 4, title: "Kalendar organizacije nastave i ispita ak. 2026./2027.", url: "https://ipi-akademija.ba/file/kalendar-nastave-2026-2027/401" },
  { id: 5, title: "Odluka o izbornim predmetima u ak. 2026/27.", url: "https://ipi-akademija.ba/file/odluka-222-2026-o-izbornim-predmetima-u-ak-2026-27/242" },
];

// Kalendar nastave 2026/27 (datumi sa sajta).
// Datum je zapisan kao broj GGGGMMDD, npr. 20261001 = 01.10.2026.
// Tako se datumi lako porede: 20261001 < 20270113
// Aprilski rok je ispred ljetne nastave, jer je važniji (pronađe se prvi).
export const calendarPeriods = [
  { name: "Nastava", color: "#bcd0f7", start: 20261001, end: 20270113 },
  { name: "Završni ispiti", color: "#fcd5a5", start: 20270118, end: 20270130 },
  { name: "Popravni ispiti", color: "#f5b7b1", start: 20270201, end: 20270213 },
  { name: "Aprilski rok", color: "#b7e4c7", start: 20270412, end: 20270424 },
  { name: "Nastava", color: "#bcd0f7", start: 20270215, end: 20270529 },
  { name: "Završni ispiti", color: "#fcd5a5", start: 20270607, end: 20270619 },
  { name: "Popravni ispiti", color: "#f5b7b1", start: 20270621, end: 20270703 },
  { name: "Septembarski rok", color: "#b7e4c7", start: 20270823, end: 20270918 },
];

// ---------- Kontakt ----------
export const contact = {
  address: "Kulina bana br. 2 (Skver), 75000 Tuzla",
  phone: "+387 35 258 454",
  email: "info@ipi-akademija.ba",
  hours: "08:00 - 21:00 h",
};

export const people = [
  { id: 1, role: "Direktor", name: "Dr. sc. Anida Zahirović Suhonjić", email: "direktor@ipi-akademija.ba" },
  { id: 2, role: "Studentska služba", name: "Emina Šarić, dipl.oec.", email: "studentska@ipi-akademija.ba" },
  { id: 3, role: "Biblioteka", name: "Indira Hadžić", email: "info@ipi-akademija.ba" },
];
