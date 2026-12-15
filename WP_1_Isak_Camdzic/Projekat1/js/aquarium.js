document.addEventListener('DOMContentLoaded', () => {
  const kartice = document.querySelectorAll('.kartice_ribe');
  const zone = document.querySelectorAll('.akvarijum > div'); // .top, .middle, .bottom
  const porukaEl = document.querySelector('.poruke');
  const filterDugmad = document.querySelectorAll('.filterBtns button');
  const resetBtn = document.querySelector('#resetBtn');
  const isprazniBtn = document.querySelector('.resetDeleteBtns button:nth-child(2)');

  let prevucenaKartica = null;

  // Prikaz poruka korisniku (forsira vidljivost čak i ako je u CSS-u display: none)
  function prikaziPoruku(tekst, tip = 'info') {
    if (!porukaEl) return;
    porukaEl.textContent = tekst;
    porukaEl.className = `poruke ${tip}`;
    porukaEl.style.display = 'block';
    porukaEl.style.visibility = 'visible';
  }

  // Sakrij poruku na početku dok se nešto ne desi
  if (porukaEl) {
    porukaEl.style.display = 'none';
  }

  // 1. Omogući prevlačenje na svakoj kartici ribe
  kartice.forEach(kartica => {
    kartica.setAttribute('draggable', 'true');

    kartica.addEventListener('dragstart', (e) => {
      prevucenaKartica = kartica;
      kartica.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'copy';
    });

    kartica.addEventListener('dragend', () => {
      kartica.classList.remove('dragging');
      prevucenaKartica = null;
    });
  });

  // 2. Konfiguriši zone akvarijuma (.top, .middle, .bottom)
  zone.forEach(zona => {
    zona.addEventListener('dragover', (e) => {
      e.preventDefault();
      zona.classList.add('drag_over');
    });

    zona.addEventListener('dragleave', () => {
      zona.classList.remove('drag_over');
    });

    zona.addEventListener('drop', (e) => {
      e.preventDefault();
      zona.classList.remove('drag_over');

      if (!prevucenaKartica) return;

      const nazivRibe = prevucenaKartica.querySelector('h5').textContent.trim();
      const trazenaDubina = prevucenaKartica.querySelector('.dubina').textContent.trim().toLowerCase();
      const nazivZone = zona.querySelector('.lokacija').textContent.trim();
      const dubinaZone = nazivZone.toLowerCase();

      // PROVJERA: Da li riba pripada ovoj zoni?
      if (trazenaDubina !== dubinaZone) {
        prikaziPoruku(
          `${nazivRibe} ne pripada u zonu "${nazivZone}". Njena zona je ${prevucenaKartica.querySelector('.dubina').textContent.trim()}.`,
          'greska'
        );
        return;
      }

      const jeDekoracija = prevucenaKartica.dataset.dekoracija === 'true';

      // Ubaci samo čistu sliku ribice ili dekoracije (bez pozadine) — dozvoljeno više istih
      const slikaSrc = prevucenaKartica.querySelector('img').getAttribute('src');
      const ribaImg = document.createElement('img');
      ribaImg.src = slikaSrc;
      ribaImg.alt = nazivRibe;
      ribaImg.title = `${nazivRibe} (klikni za uklanjanje)`;
      ribaImg.classList.add('riba_u_akvarijumu');
      if (jeDekoracija) {
        ribaImg.classList.add('dekoracija_u_akvarijumu');
      }

      // Klik na element u akvarijumu uklanja samo taj element
      ribaImg.addEventListener('click', () => {
        ribaImg.remove();
        prikaziPoruku(`Uklonjeno: ${nazivRibe}.`, 'info');
      });

      zona.appendChild(ribaImg);
      prikaziPoruku(`${nazivRibe} je dodan${jeDekoracija ? 'a' : ''} u zonu ${nazivZone}!`, 'uspjeh');
    });
  });

  // 3. Filter dugmad (Sve, Povrsina, Sredina, Dno)
  filterDugmad.forEach(btn => {
    btn.addEventListener('click', () => {
      filterDugmad.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.textContent.trim().toLowerCase();

      kartice.forEach(kartica => {
        const dubina = kartica.querySelector('.dubina').textContent.trim().toLowerCase();
        if (filter === 'sve' || dubina === filter) {
          kartica.style.display = 'flex';
        } else {
          kartica.style.display = 'none';
        }
      });
    });
  });

  // 4. Dugme "Isprazni" i "Resetuj"
  if (isprazniBtn) {
    isprazniBtn.addEventListener('click', () => {
      document.querySelectorAll('.riba_u_akvarijumu').forEach(r => r.remove());
      prikaziPoruku('Akvarijum je ispražnjen.', 'info');
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      document.querySelectorAll('.riba_u_akvarijumu').forEach(r => r.remove());
      kartice.forEach(k => (k.style.display = 'flex'));
      filterDugmad.forEach((b, i) => b.classList.toggle('active', i === 0));
      prikaziPoruku('Akvarijum i filteri su resetovani.', 'info');
    });
  }

  const akvarijum = document.querySelector('.akvarijum');
  const bojaVodeSelect = document.getElementById('bojaVode');

  if (bojaVodeSelect && akvarijum) {
    bojaVodeSelect.addEventListener('change', () => {
      akvarijum.classList.remove('voda-tropska', 'voda-okean', 'voda-zalazak');
      if (bojaVodeSelect.value !== 'klasicna') {
        akvarijum.classList.add(`voda-${bojaVodeSelect.value}`);
      }
    });
  }

  const savePng = document.getElementById('save_png');
  if (savePng) {
    savePng.addEventListener('click', () => {
      html2canvas(akvarijum, {
        useCORS: true,
        scale: 2,
        scrollX: 0,
        scrollY: 0
      }).then((canvas) => {
        const link = document.createElement('a');
        link.download = 'akvarijum.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
      });
    });
  }

  const savePdf = document.getElementById('save_pdf');
  savePdf.addEventListener('click', () => {
    html2pdf().from(akvarijum).save("akvarijum.pdf");
  })
});