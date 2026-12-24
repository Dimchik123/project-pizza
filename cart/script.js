document.addEventListener("DOMContentLoaded", () => {
    let allPizzas = []
    let pizzaContainer = document.querySelector(".pizza_container")
    let cart = JSON.parse(localStorage.getItem("cart")) || []
    let clear = document.querySelector(".clear")
    let back = document.querySelector(".back")
    let summ = document.querySelector(".summ")
    let all = document.querySelector(".all")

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

    function renderPizzas() {
        let totalCount = 0
        let totalPrice = 0
        pizzaContainer.innerHTML = ""
        if (cart.length == 0) {
            location.href = "../empty-cart/main.html"
        }
        cart.forEach((pizza, index) => {
            let pizzaElement = document.createElement("div")
            pizzaElement.classList.add("pizza")
            pizzaElement.innerHTML = `
                <div class="pizza_info">
                    <img src="${pizza.image}" alt="pizza">
                    <div class="data">
                        <p class="name">${pizza.name}</p>
                    </div>
                </div>
                <div class="count">
                    <img class="minus" src="Group 35.png" alt="-">
                    <p>${pizza.quantity}</p>
                    <img class="plus" src="Group 36.png" alt="+">
                </div>
                <p class="price">${pizza.price * pizza.quantity}</p>
                <img class="delete" src="Group 36 (1).png" alt="delete">
            `
            pizzaContainer.append(pizzaElement)

            pizzaElement.querySelector(".plus").addEventListener("click", () => {
                pizza.quantity += 1
                localStorage.setItem("cart", JSON.stringify(cart))
                renderPizzas()
            })
            pizzaElement.querySelector(".minus").addEventListener("click", () => {
                if (pizza.quantity != 1) {
                    pizza.quantity -= 1
                    localStorage.setItem("cart", JSON.stringify(cart))
                    renderPizzas()
                }
            })
            pizzaElement.querySelector(".delete").addEventListener("click", () => {
                cart.splice(index, 1)
                localStorage.setItem("cart", JSON.stringify(cart))
                renderPizzas()
            })

            totalCount += pizza.quantity
            totalPrice += pizza.price * pizza.quantity
        })
        summ.innerText = `Сумма заказа: ${totalPrice}р`
        all.innerText = `Всего товаров: ${totalCount}шт.`
    }
    renderPizzas()

    clear.addEventListener("click", () => {
        cart = []
        localStorage.setItem("cart", JSON.stringify(cart))
        renderPizzas()
    })
    back.addEventListener("click", () => {
        location.href = "../main/main.html"
    })
})
