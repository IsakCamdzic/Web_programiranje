const root = document.documentElement;
const toggleBtn = document.querySelector("#theme_toggle");
const systemDarkQuery = window.matchMedia("(prefers-color-scheme: dark)");

function initTheme() {
    const savedTheme = localStorage.getItem("theme");

    // ako je u localStorage theme dark, postavlja tamnu temu
    if (savedTheme === "dark"){
        root.classList.add("dark");
    }
    else if (savedTheme === "light"){
        root.classList.remove("dark");
    }
    else {
        root.classList.toggle("dark", systemDarkQuery.matches);
    }
}

function toggleTheme(){
    const isDark = root.classList.toggle("dark");
    localStorage.setItem("theme", isDark ? "dark" : "light");
}

systemDarkQuery.addEventListener("change", (event) => {
    if(!localStorage.getItem("theme")) {
        root.classList.toggle("dark", event.matches)
    }
});

initTheme();
toggleBtn?.addEventListener("click", toggleTheme);
