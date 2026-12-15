function sacuvajKaoSliku(element, nazivFajla = "slika.jpg") {
  if (!element) {
    console.error("Element za snimanje nije pronađen!");
    return;
  }

  html2canvas(element, {
    useCORS: true,
    scale: 2
  }).then((canvas) => {
    const slikaUrl = canvas.toDataURL("image/jpeg", 0.95);

    const link = document.createElement("a");
    link.download = nazivFajla;
    link.href = slikaUrl;
    link.click();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const mailBtn = document.querySelector(".save_btns button:has(.bi-envelope)");
  if (!mailBtn) return;

  const modal = document.createElement("dialog");
  modal.id = "mailModal";
  modal.innerHTML = `
    <form method="dialog">
      <h3>Pošalji mailom</h3>
      <input type="email" id="mailInput" value="isakcamdzic12@gmail.com" placeholder="Unesite e-mail adresu..." required />
      <div class="mail_modal_actions">
        <button type="button" id="cancelMailBtn">Poništi</button>
        <button type="submit" id="confirmMailBtn">Pošalji</button>
      </div>
    </form>
  `;
  document.body.appendChild(modal);

  const mailInput = modal.querySelector("#mailInput");
  const cancelBtn = modal.querySelector("#cancelMailBtn");

  mailBtn.addEventListener("click", () => {
    mailInput.value = "isakcamdzic12@gmail.com";
    modal.showModal();
    mailInput.focus();
  });

  cancelBtn.addEventListener("click", () => {
    modal.close();
  });

  modal.querySelector("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = mailInput.value.trim();
    if (!email) return;

    const subject = `IPI Akademija - ${document.title}`;
    const body = `Pozdrav,\n\nŠaljem rad sa stranice: ${document.title}.`;
    const mailtoUrl = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    modal.close();

    // Standardna mailto metoda (za sisteme sa podešenim e-mail klijentom)
    const mailLink = document.createElement("a");
    mailLink.href = mailtoUrl;
    mailLink.click();

    // Otvori i Gmail u novom tabu (kao na kontakt stranici, za sisteme bez desktop mail klijenta)
    window.open(gmailUrl, "_blank");
  });
});
