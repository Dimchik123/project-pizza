document.addEventListener("DOMContentLoaded", () => {
    let back = document.querySelector(".back")

    const pageTitle = document.getElementById("page-title");
    const siteLogo = document.getElementById("site-logo");

    fetch("http://localhost:3000/site")
        .then((response) => response.json())
        .then((site) => {
            if (site.title) {
                pageTitle.innerText = site.title;
                document.title = site.title;
            }
            if (site.logo) {
                siteLogo.src = site.logo;
            }
        })
        .catch((err) => console.warn("Настройки сайта не загрузились:", err));

    back.addEventListener("click", () => {
        location.href = "../main/main.html"
    })
})
