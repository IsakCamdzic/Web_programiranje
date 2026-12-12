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
