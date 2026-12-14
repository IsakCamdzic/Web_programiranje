# IPI Akademija - Web aplikacija i Student Fun Zone

Web aplikacija izrađena u okviru predmeta **Web programiranje (Projekat 1)** na Internacionalnoj poslovno-informacionoj akademiji (IPI) Tuzla za akademsku 2026/2027. godinu.

Projekat predstavlja redizajniranu web stranicu IPI Akademije sa potpuno integrisanom interaktivnom sekcijom **Student Fun Zone**, izrađenu isključivo pomoću čistog **HTML5**, **CSS3** i **Vanilla JavaScript-a**.

---

## Pregled funkcionalnosti

### Glavne stranice akademije
- **O kursevima (`index.html`)** - Početna stranica sa pregledom ICT kurseva, pogodnostima za studente i nezaposlene, informacijama o učionicama i aktuelnim terminima.
- **Raspored kurseva (`raspored_kurseva.html`)** - Interaktivni sedmični planer sa `<dialog>` modalom za dodavanje novih kurseva (naziv, vrijeme početka i kraja), brisanjem termina i izvozom u PDF.
- **Kontakt (`kontakt.html`)** - Lokacija akademije sa ugrađenom Google mapom, brzim linkovima za navigaciju i kontakt formom povezanom sa Gmail klijentom.

### Student Fun Zone (radijalni podmeni)
Svih šest interaktivnih stranica dostupno je kroz animirani radijalni podmeni unutar zajedničkog navigacionog okvira:
1. **Interaktivni Whiteboard (`whiteboard.html`)** - Crtanje na HTML5 `<canvas>` elementu uz odabir boje, debljine četke, gumice, podrške za dodir (touch), čišćenja ploče te izvoza u sliku i PDF.
2. **Vision Board (`vision_board.html`)** - Dodavanje uređivih Post-It bilješki u 6 tema boja, učitavanje slika sa uređaja (`FileReader`), dodavanje nasumičnih citata, slobodno prevlačenje elemenata, brisanje desnim klikom i izvoz u sliku/PDF.
3. **Kanban Board (`kanban_board.html`)** - Organizacija zadataka kroz kolone *To Do*, *In Progress* i *Done* sa modalom za unos, drag-and-drop premještanjem, automatskim brojačima, brisanjem i izvozom u sliku/PDF.
4. **Interaktivni Akvarijum (`aquarium.html`)** - Edukativni akvarijum podijeljen u 3 zone dubine (*Površina*, *Sredina*, *Dno*) sa pješčanim dnom, 6 vrsta riba, validacijom staništa pri prevlačenju (drag-and-drop), filterima po dubini, CSS animacijom plivanja i izvozom u PDF.
5. **Kviz (`kviz.html`)** - 15 HTML/CSS pitanja (single i multiple choice) sa automatskim bodovanjem, vizuelnim prikazom tačnih/netačnih odgovora i izvozom u PDF.
6. **Bingo (`bingo.html`)** - Interaktivna 5×5 studentska Bingo tabela prilagođena dizajnu aplikacije.

### Dodatne funkcionalnosti
- **Svijetli i tamni režim (Light / Dark Mode)** - Centralizovan sistem CSS varijabli u `:root` i `:root.dark` uz automatsku detekciju sistemske teme i pamćenje izbora u `localStorage`.
- **Responzivna prilagodba** - Prilagođeni gridovi za manje ekrane na ključnim modulima.

---

## Korištene tehnologije

- **HTML5** (semantički elementi, `<canvas>`, `<dialog>`)
- **CSS3** (CSS varijable, Grid, Flexbox, animacije, tamna/svijetla tema)
- **Vanilla JavaScript (ES6+)** (DOM API, Drag and Drop API, Canvas API, FileReader API, `localStorage`)
- **Dozvoljene pomoćne biblioteke (CDN):**
  - [html2canvas](https://html2canvas.hertzen.com/) (`v1.4.1`) - izvoz DOM elemenata u sliku
  - [html2pdf.js](https://ekoopmans.github.io/html2pdf.js/) (`v0.10.1`) - izvoz sadržaja u PDF

---

## Struktura projekta

```text
Projekat1/
├── index.html
├── raspored_kurseva.html
├── kontakt.html
├── whiteboard.html
├── vision_board.html
├── kanban_board.html
├── kviz.html
├── bingo.html
├── aquarium.html
├── style/
│   ├── style.css
│   ├── o_kursevima.css
│   ├── raspored_kurseva.css
│   ├── kontakt.css
│   ├── whiteboard.css
│   ├── vision_board.css
│   ├── kanban_board.css
│   ├── kviz.css
│   ├── bingo.css
│   └── aquarium.css
├── js/
│   ├── theme.js
│   ├── main.js
│   ├── whiteboard.js
│   ├── vision_board.js
│   ├── kanban_board.js
│   ├── provjeraKviza.js
│   ├── raspored_kurseva.js
│   ├── kontakt.js
│   └── aquarium.js
└── photos/
    ├── favicon.ico
    ├── images-modified.png
    ├── ipi_classroom_students.jpeg
    └── ribice/
```

---

## Pokretanje projekta (Setup)

Projekat ne zahtijeva instalaciju dodatnih paketa niti build alata.

1. Klonirajte repozitorij:
   ```bash
   git clone https://github.com/IsakCamdzic/Web_programiranje/tree/main/WP_1_Isak_Camdzic/Projekat1
   cd Projekat1
   ```
2. Otvorite `index.html` direktno u modernom web pregledniku (Chrome, Firefox, Edge), ili pokrenite lokalni razvojni server (npr. **Live Server** ekstenzija u VS Code-u ili Python):
   ```bash
   python3 -m http.server 8000
   ```
   Zatim otvorite `http://localhost:8000` u pregledniku.

> **Napomena:** Za učitavanje Google fontova, ikonica i biblioteka za izvoz (`html2canvas`, `html2pdf.js`) potrebna je aktivna internet konekcija.

---

## Način korištenja

- **Navigacija:** Koristite lijevi bočni meni za kretanje kroz stranice. Prelaskom miša preko stavke **Student Fun Zone** otvara se radijalni podmeni sa svih 6 interaktivnih alata.
- **Promjena teme:** Kliknite na dugme sa ikonicom mjeseca u gornjem desnom uglu za prebacivanje između svijetle i tamne teme.
- **Akvarijum:** Prevucite karticu ribe iz desnog panela u odgovarajuću zonu dubine (*Površina*, *Sredina* ili *Dno*). Klikom na ribicu u akvarijumu uklanjate je sa platna.
- **Whiteboard / Vision Board / Kanban:** Koristite gornju alatnu traku za crtanje ili dodavanje elemenata, a dugmad na dnu stranice za izvoz u PDF.

---

## Izvori resursa

- **Fontovi:** [Google Fonts](https://fonts.google.com/) - *Bricolage Grotesque*, *Instrument Sans*, *Roboto*
- **Ikonice:** [Bootstrap Icons](https://icons.getbootstrap.com/) (`v1.11.3`)
- **Biblioteke za izvoz:** `html2canvas` (jsDelivr CDN) i `html2pdf.js` (cdnjs)
- **Fotografije i ilustracije:**
  - Ilustracije riba (`photos/ribice/`): slobodni PNG resursi korišteni za edukativne svrhe projekta 

---

## Autor

- **Ime i prezime:** Isak Čamdžić
- **Predmet:** Web programiranje - Projekat 1 (2026/2027)
- **Ustanova:** Internacionalna poslovno-informaciona akademija Tuzla
