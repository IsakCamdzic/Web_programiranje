const kvizForm = document.querySelector("#kviz_form");
const rezultatBox = document.querySelector("#rezultati");

function izracunajRezultatKviza(event) {
    //Ne refreshuje page
    event.preventDefault();

    const pitanja = document.querySelectorAll(".pitanje");
    let rezultat = 0;

    // Petlja za svako pitanje u bloku
    for(const pitanje of pitanja) {
        pitanje.classList.remove("tacno", "netacno");

        const inputs = pitanje.querySelectorAll("input");
        let jeTacnoPitanje = true;

        for(const input of inputs){
            const label = input.parentElement;
            label.classList.remove("tacanOdgovor", "netacanOdgovor");

            const oznacenOdgovor = input.checked;
            const tacan = input.dataset.correct === "true";

            if (oznacenOdgovor !== tacan){
                jeTacnoPitanje = false;
            }

            if(tacan) {
                label.classList.add("tacanOdgovor");
            } else if(oznacenOdgovor) {
                label.classList.add("netacanOdgovor");
            }
        }

        if(jeTacnoPitanje){
            rezultat++;
            pitanje.classList.add("tacno")
        } else {
            pitanje.classList.add("netacno");
        }
    }

    rezultatBox.textContent = `Broj tacnih odgovora ${rezultat} od ${pitanja.length}`;
    rezultatBox.classList.add("prikazi");
}


kvizForm.addEventListener("submit", izracunajRezultatKviza);

const saveBtn = document.getElementById("save_pdf");
const form = document.getElementById("kviz_form");

saveBtn.addEventListener("click", () => {
    html2pdf().from(form).save("kviz.pdf")
});
