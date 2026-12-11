const board = document.getElementById("board")
const dodajBtn = document.getElementById("dodaj");
const slikaBtn = document.getElementById("slika");
const citatBtn = document.getElementById("citat");
const slikaInput = document.getElementById("slika_input");

const snimiBtn = document.getElementById("snimi");
const ocistiBtn = document.getElementById("ocisti");

const boje = ["boja1", "boja2", "boja3", "boja4", "boja5", "boja6"]

const sampleQuotes = [
  { tekst: "“Jedini način da radite sjajan posao jeste da volite ono što radite.”", autor: "Steve Jobs" },
  { tekst: "“Život je ono što vam se dešava dok pravite druge planove.”", autor: "John Lennon" },
  { tekst: "“Uspjeh nije konačan, neuspjeh nije fatalan: hrabrost da se nastavi je ono što se računa.”", autor: "Winston Churchill" },
  { tekst: "“Ne brojite dane, učinite da dani broje.”", autor: "Muhammad Ali" },
  { tekst: "“Mašta je važnija od znanja. Znanje je ograničeno, dok mašta obuhvata cijeli svijet.”", autor: "Albert Einstein" },
  { tekst: "“Budite promjena koju želite vidjeti u svijetu.”", autor: "Mahatma Gandhi" },
  { tekst: "“Sve što možete zamisliti je stvarno.”", autor: "Pablo Picasso" },
  { tekst: "“Najbolje vrijeme za sadnju drveta bilo je prije dvadeset godina. Drugo najbolje vrijeme je danas.”", autor: "Kineska poslovica" },
  { tekst: "“Ne bojte se odreći dobrog da biste krenuli za sjajnim.”", autor: "John D. Rockefeller" },
  { tekst: "“Ono što nas ne ubije, to nas ojača.”", autor: "Friedrich Nietzsche" }
];

function makeDraggable(el) {
  let offsetX, offsetY;

  // logika povlacenja
  el.addEventListener("mousedown", dragStart);

  function dragStart(e) {
    if(e.button !== 0) return;
    offsetX = e.clientX - el.offsetLeft;
    offsetY = e.clientY - el.offsetTop;
    document.addEventListener("mousemove", drag);
    document.addEventListener("mouseup", dragEnd);
  }

  function drag(e) {
    e.preventDefault();
    
    let novaLijevo = e.clientX - offsetX;
    let novaGore = e.clientY - offsetY;

    // Maximalne granice boarda
    const maxLijevo = board.clientWidth - el.offsetWidth; 
    const maxGore = board.clientHeight - el.offsetHeight;


    novaLijevo = Math.max(0, Math.min(novaLijevo, maxLijevo));
    novaGore = Math.max(0, Math.min(novaGore, maxGore));

    // 4. Primijeni ograničene koordinate
    el.style.left = novaLijevo + "px";
    el.style.top = novaGore + "px";
  }

  function dragEnd() {
    document.removeEventListener("mousemove", drag);
    document.removeEventListener("mouseup", dragEnd);
  }
}

// Dodaj dugme funkcionalnost 
dodajBtn.addEventListener("click", () => {
    const note = document.createElement("div");
    note.className = "note " + boje[Math.floor(Math.random() * boje.length)]
    note.contentEditable = "true";
    note.style.left = Math.random() * 500 + "px";
    note.style.top = Math.random() * 300 + "px";
    note.textContent = "Klikni za unos...";
    board.appendChild(note);
    makeDraggable(note);
});

//Dodaj sliku
slikaBtn.addEventListener("click", () => {
    slikaInput.click();
});

// 2. Kada korisnik odabere sliku sa računara
slikaInput.addEventListener("change", (event) => {
  const fajl = event.target.files[0];
  if (!fajl) return;

  const reader = new FileReader();

  reader.addEventListener("load", () => {
    // Kreiraj karticu na tabli (kao i za sticky note)
    const slikaKartica = document.createElement("div");
    slikaKartica.className = "note slika-note";
    slikaKartica.style.left = Math.random() * 400 + "px";
    slikaKartica.style.top = Math.random() * 250 + "px";

    // Ubaci sliku unutar kartice
    const img = document.createElement("img");
    img.src = reader.result;
    img.draggable = false;

    slikaKartica.appendChild(img);
    makeDraggable(slikaKartica);
    board.appendChild(slikaKartica);

    slikaInput.value = "";
  });

  reader.readAsDataURL(fajl);
});

//Dodaj citat 
citatBtn.addEventListener("click", () => {
  const randomCitat = sampleQuotes[Math.floor(Math.random() * sampleQuotes.length)];

  const q = document.createElement("div");
  q.className = "quote";
  q.style.left = Math.random() * 400 + "px";
  q.style.top = Math.random() * 250 + "px";
  q.contentEditable = "true";

  // Dio u navodnicima (italic)
  const tekstEl = document.createElement("p");
  tekstEl.className = "quote-tekst";
  tekstEl.textContent = randomCitat.tekst;

  // Autor ispod citata
  const autorEl = document.createElement("span");
  autorEl.className = "quote-autor";
  autorEl.textContent = "— " + randomCitat.autor;

  q.appendChild(tekstEl);
  q.appendChild(autorEl);

  makeDraggable(q);
  board.appendChild(q);
});
//Brisanje notes sa desnim klikom 
board.addEventListener("contextmenu", (event) => {
    const kliknutaKartica = event.target.closest(".note");
    if (!kliknutaKartica) return;

    event.preventDefault();
    kliknutaKartica.remove();
});

// SNimanje boarda kao jpeg
snimiBtn.addEventListener("click", () => {
  html2canvas(board, {
    useCORS: true,
    scale: 2 
  }).then((canvas) => {
    const slikaUrl = canvas.toDataURL("image/jpeg", 0.95);

    const link = document.createElement("a");
    link.download = "moja-tabla.jpg";
    link.href = slikaUrl;
    link.click();
  });
});

//Ocisti plocu 
ocistiBtn.addEventListener("click", () => {
    if(confirm("Clear the board?")){
        board.innerHTML = '';
    }
});


