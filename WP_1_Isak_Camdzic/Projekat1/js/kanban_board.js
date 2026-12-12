document.addEventListener("DOMContentLoaded", () => {
  const dodajBtn = document.getElementById("dodajBtn");
  const todoList = document.getElementById("todo_list");
  const inprogressList = document.getElementById("inprogress_list");
  const doneList = document.getElementById("done_list");

  const badgeTodo = document.querySelector(".badge_todo");
  const badgeProgress = document.querySelector(".badge_progress");
  const badgeDone = document.querySelector(".badge_done");

  const modal = document.createElement("dialog");
  modal.id = "taskModal";
  modal.innerHTML = `
    <form method="dialog">
      <h3>Novi zadatak</h3>
      <input type="text" id="taskInput" placeholder="Unesite opis zadatka..." required />
      <div class="modal_actions">
        <button type="button" id="cancelModalBtn">Otkaži</button>
        <button type="submit" id="confirmTaskBtn">Dodaj</button>
      </div>
    </form>
  `;
  document.body.appendChild(modal);

  const taskInput = modal.querySelector("#taskInput");
  const cancelModalBtn = modal.querySelector("#cancelModalBtn");

  // Funkcija koja azurira brojace za sva 3 diva
  function azurirajBrojace() {
    badgeTodo.textContent = todoList.children.length;
    badgeProgress.textContent = inprogressList.children.length;
    badgeDone.textContent = doneList.children.length;
  }

  // 3. Funkcija za kreiranje kartice zadatka
  function kreirajKarticu(tekst) {
    const card = document.createElement("div");
    card.classList.add("task_card");
    card.draggable = true; 
    const p = document.createElement("p");
    p.classList.add("task_text");
    p.textContent = tekst;

    const delBtn = document.createElement("button");
    delBtn.classList.add("delete_task_btn");
    delBtn.title = "Obriši zadatak";
    delBtn.innerHTML = `<i class="bi bi-trash3"></i>`;
    delBtn.addEventListener("click", () => {
      card.remove();
      azurirajBrojace();
    });

    card.addEventListener("dragstart", () => {
      card.classList.add("dragging");
    });

    card.addEventListener("dragend", () => {
      card.classList.remove("dragging");
      azurirajBrojace();
    });

    card.appendChild(p);
    card.appendChild(delBtn);
    return card;
  }

  [todoList, inprogressList, doneList].forEach((lista) => {
    lista.addEventListener("dragover", (e) => {
      e.preventDefault();
      const draggingCard = document.querySelector(".dragging");
      if (draggingCard) {
        lista.appendChild(draggingCard);
      }
    });

    lista.addEventListener("drop", () => {
      azurirajBrojace();
    });
  });

  dodajBtn.addEventListener("click", () => {
    taskInput.value = "";
    modal.showModal();
    taskInput.focus();
  });

  cancelModalBtn.addEventListener("click", () => {
    modal.close();
  });

  modal.querySelector("form").addEventListener("submit", () => {
    const tekst = taskInput.value.trim();
    if (tekst !== "") {
      const novaKartica = kreirajKarticu(tekst);
      todoList.appendChild(novaKartica);
      azurirajBrojace();
    }
  });


  //Dio koda samo za obrisi plocu i reset divova
  function resetBrojaca() {
    badgeTodo.textContent = '0';
    badgeProgress.textContent = '0';
    badgeDone.textContent = '0';
  }

    const ocistiPlocu = document.getElementById("ocistiBtn");
    ocistiPlocu.addEventListener("click", () => {
        if(confirm("Clear the board?")) {
            todoList.innerHTML = '';
            inprogressList.innerHTML = '';
            doneList.innerHTML = '';
            resetBrojaca();
        }
    });

    //Snimanje divova kao jpeg
    const snimiBtn = document.getElementById("snimiBtn");
    const board = document.querySelector(".kanban_board");

    snimiBtn.addEventListener("click", () => {
        sacuvajKaoSliku(board, "kanban_board.jpeg");
    });

    const saveBtn = document.getElementById("save_pdf");

    saveBtn.addEventListener("click", () => {
    html2pdf().from(board).save("kanban_board.pdf");
    })
});


