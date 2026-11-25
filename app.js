// ===== STATE =====
let todos = JSON.parse(localStorage.getItem("todos")) || [];
let filterAktif = "semua";
let kataKunci = "";

// ===== DOM ELEMENTS =====
const form = document.querySelector("#form-todo");
const input = document.querySelector("#input-todo");
const selectPrioritas = document.querySelector("#select-prioritas");
const inputCari = document.querySelector("#input-cari");
const filterBtns = document.querySelectorAll(".filter-btn");
const btnHapusSelesai = document.querySelector("#btn-hapus-selesai");
const list = document.querySelector("#list-todo");
const stats = document.querySelector("#stats");

// ===== FUNCTIONS =====
function simpan() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function getFilteredTodos() {
  return todos.filter((todo) => {
    const cocokStatus =
      filterAktif === "semua" ||
      (filterAktif === "belum" && !todo.selesai) ||
      (filterAktif === "selesai" && todo.selesai);

    const cocokCari = todo.teks.toLowerCase().includes(kataKunci.toLowerCase());
    return cocokStatus && cocokCari;
  });
}

function render() {
  list.innerHTML = "";
  const daftarTampil = getFilteredTodos();

  if (daftarTampil.length === 0) {
    const pesanKosong =
      todos.length === 0
        ? "Belum ada tugas. Tambahkan!"
        : "Tidak ada tugas yang sesuai filter.";
    list.innerHTML = `<li class="kosong"><span>${pesanKosong}</span></li>`;
  } else {
    daftarTampil.forEach((todo) => {
      const li = document.createElement("li");
      if (todo.selesai) li.classList.add("selesai");

      li.innerHTML = `
        <input type="checkbox" ${todo.selesai ? "checked" : ""} data-id="${todo.id}">
        <div class="konten-tugas">
          <span class="teks">${todo.teks}</span>
          <div class="meta-tugas">
            <span class="badge ${todo.prioritas}">${todo.prioritas}</span>
            <span>${todo.waktu}</span>
          </div>
        </div>
        <div class="aksi">
          <button type="button" class="edit" data-id="${todo.id}">Edit</button>
          <button type="button" class="hapus" data-id="${todo.id}">Hapus</button>
        </div>
      `;
      list.appendChild(li);
    });
  }

  const belum = todos.filter((t) => !t.selesai).length;
  stats.textContent = `${belum} tugas belum selesai`;
}

function tambahTodo(teks, prioritas) {
  const waktuSekarang = new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

  todos.push({
    id: Date.now(),
    teks: teks.trim(),
    prioritas: prioritas,
    waktu: waktuSekarang,
    selesai: false,
  });
  simpan();
  render();
}

function editTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (!todo) return;

  const teksBaru = prompt("Edit nama tugas:", todo.teks);
  if (teksBaru !== null && teksBaru.trim() !== "") {
    todo.teks = teksBaru.trim();
    simpan();
    render();
  }
}

function hapusTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  simpan();
  render();
}

function toggleSelesai(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) {
    todo.selesai = !todo.selesai;
    simpan();
    render();
  }
}

// ===== EVENTS =====
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (input.value.trim()) {
    tambahTodo(input.value, selectPrioritas.value);
    input.value = "";
  }
});

inputCari.addEventListener("input", (e) => {
  kataKunci = e.target.value;
  render();
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    filterAktif = btn.dataset.filter;
    render();
  });
});

btnHapusSelesai.addEventListener("click", () => {
  todos = todos.filter((t) => !t.selesai);
  simpan();
  render();
});

list.addEventListener("change", (e) => {
  if (e.target.type === "checkbox") {
    toggleSelesai(Number(e.target.dataset.id));
  }
});

list.addEventListener("click", (e) => {
  const id = Number(e.target.dataset.id);
  if (e.target.classList.contains("hapus")) {
    hapusTodo(id);
  } else if (e.target.classList.contains("edit")) {
    editTodo(id);
  }
});

// ===== INIT =====
render();