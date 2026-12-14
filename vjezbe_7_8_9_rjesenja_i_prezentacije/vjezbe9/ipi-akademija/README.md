# IPI Akademija – statički sajt u Reactu

Pojednostavljena kopija tri stranice sa [ipi-akademija.ba](https://ipi-akademija.ba/):
**Početna** (`/`), **Nastava** (`/nastava`) i **Kontakt** (`/kontakt`).

> Potreban je **Node.js 22.22 ili noviji** (`node -v`), jer to traži React Router 8.

```bash
npm install
npm run dev      # razvoj: http://localhost:5173
npm run build    # gotov sajt u folderu dist/
```

## Struktura

| Fajl | Šta radi |
|------|----------|
| `public/images/` | slike. U kodu se pišu bez `public`: `/images/logo.png` |
| `public/_redirects` | za Netlify: da refresh na `/kontakt` radi |
| `src/main.jsx` | `BrowserRouter` oko aplikacije |
| `src/App.jsx` | dijelovi koji su na svakoj stranici + rute |
| `src/data.js` | sav tekst sajta (linkovi, novosti, dokumenti, kalendar, kontakti) |
| `src/index.css` | svi stilovi |
| `src/components/TopBar.jsx` | gornja traka sa linkovima |
| `src/components/Header.jsx` | logo i meni (`NavLink`) |
| `src/components/CtaBanner.jsx` | plavi blok „Odluči se za kvalitet“ |
| `src/components/Partners.jsx` | logotipi partnera |
| `src/components/Footer.jsx` | adresa, telefon, © |
| `src/components/NewsCard.jsx` | kartica jedne novosti (`props`) |
| `src/components/Calendar.jsx` | kalendar nastave 2026/27 (`useState`, `Date`) |
| `src/components/ContactForm.jsx` | forma (`useState`, `onChange`, `preventDefault`) |
| `src/pages/Home.jsx` | slika, korisni linkovi, novosti |
| `src/pages/Nastava.jsx` | dokumenti i kalendar |
| `src/pages/Kontakt.jsx` | podaci, osobe, forma, mapa |
| `src/pages/NotFound.jsx` | 404 stranica |
