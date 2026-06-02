const themeBtn = document.getElementById("themeToggle");

function applyTheme(theme) {

    if (theme === "light") {

        document.body.setAttribute("data-theme", "light");
        themeBtn.innerHTML = "☀️";

    } else {

        document.body.setAttribute("data-theme", "dark");
        themeBtn.innerHTML = "🌙";

    }

}

const savedTheme =
localStorage.getItem("theme") || "dark";

applyTheme(savedTheme);

themeBtn.addEventListener("click", () => {

    const currentTheme =
        document.body.getAttribute("data-theme");

    const newTheme =
        currentTheme === "dark"
            ? "light"
            : "dark";

    applyTheme(newTheme);

    localStorage.setItem(
        "theme",
        newTheme
    );

});