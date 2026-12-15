const dialog = document.querySelector('#moj_prompt');
const forma = document.querySelector('#prompt_forma');
const otkaziBtn = document.querySelector('#otkaziBtn');
const dialogNaslov = dialog.querySelector('h3');

let aktivniKontejner = null;

// Otvaranje modala klikom na +
document.querySelectorAll('.plus').forEach(plusBtn => {
  plusBtn.addEventListener('click', () => {
    const karticaDana = plusBtn.closest('.dan');
    const nazivDana = karticaDana.querySelector('.dan_naziv').textContent.trim();

    aktivniKontejner = karticaDana.querySelector('.kursevi');
    dialogNaslov.textContent = `Dodaj kurs - ${nazivDana}`;

    forma.reset();
    dialog.showModal();
  });
});

// Zatvaranje na Otkaži
otkaziBtn.addEventListener('click', () => {
  dialog.close();
});

// Zatvaranje klikom izvan modala
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) {
    dialog.close();
  }
});

// Dodavanje kursa nakon potvrde
forma.addEventListener('submit', () => {
  if (!aktivniKontejner) return;

  const podaci = new FormData(forma);
  const naziv = podaci.get('naziv');
  const pocetak = podaci.get('pocetak');
  const kraj = podaci.get('kraj');

  const kursEl = document.createElement('div');
  kursEl.classList.add('kurs_item');
  kursEl.innerHTML = `
    <div class="kurs_info">
      <strong>${naziv}</strong>
      <small><i class="bi bi-clock"></i> ${pocetak} - ${kraj}</small>
    </div>
    <button type="button" class="obrisi_kurs" title="Ukloni kurs">&times;</button>
  `;

  kursEl.querySelector('.obrisi_kurs').addEventListener('click', () => {
    kursEl.remove();
  });

  aktivniKontejner.appendChild(kursEl);
});

//Sacuvaj kao pdf
const saveBtn = document.getElementById("save_pdf");
const raspored = document.querySelector(".raspored");

saveBtn.addEventListener("click", () => {
  html2pdf().from(raspored).save("raspored_kurseva.pdf");
})