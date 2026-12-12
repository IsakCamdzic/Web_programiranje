document.addEventListener("DOMContentLoaded", () => {
  const board = document.getElementById("board");
  const ctx = board.getContext("2d");

  const saveBtn = document.getElementById("saveBtn");
  const pdfBtn = document.getElementById("save_pdf");
  const colorPicker = document.getElementById("colorPicker");
  const brushSize = document.getElementById("brushSize");
  const clearBtn = document.getElementById("clearBtn");
  const eraserBtn = document.getElementById("eraserBtn");

  // Popuni pozadinu bijelom bojom da JPEG ne bude crn
  function obojiBijeluPozadinu() {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, board.width, board.height);
  }
  obojiBijeluPozadinu();

  // Snimi kao JPEG (funkcija iz main.js)
  saveBtn.addEventListener("click", () => {
    sacuvajKaoSliku(board, "whiteboard.jpeg");
  });

  // Snimi kao PDF
  pdfBtn.addEventListener("click", () => {
    html2pdf()
      .set({
        margin: 10,
        filename: "whiteboard.pdf",
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "mm", format: "a4", orientation: "landscape" }
      })
      .from(board)
      .save();
  });

  // ====== Pocetne postavke ======
  let drawing = false;
  let currentColor = colorPicker.value;
  let isErasing = false;

  // ====== Funkcije crtanja ======
  function startDraw(e) {
    drawing = true;
    draw(e);
  }

  function endDraw() {
    drawing = false;
    ctx.beginPath();
  }

  function draw(e) {
    if (!drawing) return;

    const rect = board.getBoundingClientRect();

    // Prilagodite polozaj misa velicini ploce
    const scaleX = board.width / rect.width;
    const scaleY = board.height / rect.height;

    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY;

    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    ctx.lineWidth = brushSize.value;
    ctx.lineCap = "round";
    ctx.strokeStyle = isErasing ? "#FFFFFF" : currentColor;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  }

  // ====== Mouse Events ======
  board.addEventListener("mousedown", startDraw);
  board.addEventListener("mouseup", endDraw);
  board.addEventListener("mouseleave", endDraw); // Zaustavi crtanje ako miš izađe van ploče
  board.addEventListener("mousemove", draw);

  // ====== Touch Events (mobile/tablet) ======
  board.addEventListener("touchstart", (e) => {
    e.preventDefault();
    startDraw(e);
  });
  board.addEventListener("touchmove", (e) => {
    e.preventDefault();
    draw(e);
  });
  board.addEventListener("touchend", endDraw);

  // ====== Toolbar Logic ======
  colorPicker.addEventListener("input", () => {
    currentColor = colorPicker.value;
    isErasing = false;
    eraserBtn.textContent = "Briši";
  });

  eraserBtn.addEventListener("click", () => {
    isErasing = !isErasing;
    eraserBtn.textContent = isErasing ? "Piši" : "Briši";
  });

  clearBtn.addEventListener("click", () => {
    ctx.clearRect(0, 0, board.width, board.height);
    obojiBijeluPozadinu(); // Vrati bijelu pozadinu nakon čišćenja
  });
});