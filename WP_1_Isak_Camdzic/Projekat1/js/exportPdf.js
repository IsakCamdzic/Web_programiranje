function sacuvajKaoPdf(elementZaSnimanje, nazivFajla) {
  if (!elementZaSnimanje) return;

  html2canvas(elementZaSnimanje, {
    useCORS: true,
    scale: 2
  }).then((canvas) => {
    const slikaData = canvas.toDataURL("image/jpeg", 0.95);
    const sirina = canvas.width;
    const visina = canvas.height;
    const orijentacija = sirina > visina ? "landscape" : "portrait";

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
      orientation: orijentacija,
      unit: "px",
      format: [sirina, visina]
    });

    pdf.addImage(slikaData, "JPEG", 0, 0, sirina, visina);
    pdf.save(nazivFajla + ".pdf");
  });
}


//snimi kao PDF dugme
const snimiPdfBtn = document.querySelector("#save_pdf");

snimiPdfBtn.addEventListener("click", () => {
    const tabla = document.querySelector("[data-export-board]");
    const imeFajla = tabla.dataset.exportBoard;
    
    sacuvajKaoPdf(tabla, imeFajla);
})
