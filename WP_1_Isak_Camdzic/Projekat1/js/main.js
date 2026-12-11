
const themeBtn = document.getElementById("theme_toggle");
const icon = themeBtn.querySelector("i");

themeBtn.addEventListener("click", () => {
    const isDark = document.documentElement.classList.toggle("dark");
    if (isDark) {
        icon.classList.replace("bi-moon", "bi-sun");
    } else {
        icon.classList.replace("bi-sun", "bi-moon");
    }
})