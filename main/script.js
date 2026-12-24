// PS C:\Users\dimmy\Web> cd project_pizza
// PS C:\Users\dimmy\Web\project_pizza> node server.js

document.addEventListener("DOMContentLoaded", () => {
    let allPizzas = [];
    const pizzaContainer = document.querySelector(".pizzas");
    const filtersContainer = document.querySelector(".filters");

    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    const cartPrice = document.querySelector(".cart_price");
    const cartCount = document.querySelector(".cart_count");

    const pageTitle = document.getElementById("page-title");
    const siteLogo = document.getElementById("site-logo");

    function updateCartUI() {
        const totalCartPrice = cart.reduce((prev, item) => prev + item.price * item.quantity, 0);
        const totalCartCount = cart.reduce((prev, item) => prev + item.quantity, 0);
        cartPrice.innerText = totalCartPrice + "р";
        cartCount.innerText = totalCartCount;
    }
    updateCartUI();

    function loadSiteSettings() {
        return fetch("http://localhost:3000/site")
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
    }

    function loadPizzas() {
        return fetch("http://localhost:3000/pizzas")
            .then((response) => response.json())
            .then((data) => {
                if (Array.isArray(data)) {
                    allPizzas = data;
                } else {
                    allPizzas = data.pizzas || [];
                    if (data.site) {
                        if (data.site.title) {
                            pageTitle.innerText = data.site.title;
                            document.title = data.site.title;
                        }
                        if (data.site.logo) {
                            siteLogo.src = data.site.logo;
                        }
                    }
                }

                renderFilterButtons(allPizzas);
                renderPizzas(allPizzas);
            })
            .catch((err) => console.error("Пиццы не загрузились:", err));
    }

    function renderFilterButtons(pizzas) {
        const categoriesSet = new Set();
        pizzas.forEach((pizza) => {
            if (Array.isArray(pizza.category)) {
                pizza.category.forEach((cat) => categoriesSet.add(cat));
            }
        });

        const categories = Array.from(categoriesSet);

        const allButton = filtersContainer.querySelector('[data-category="Все"]');
        filtersContainer.innerHTML = "";
        filtersContainer.appendChild(allButton);

        categories.forEach((category) => {
            const btn = document.createElement("button");
            btn.setAttribute("data-category", category);
            btn.classList.add("white");
            btn.textContent = category;
            filtersContainer.appendChild(btn);
        });

        setupFilterListeners();
    }

    function setupFilterListeners() {
        const filterButtons = document.querySelectorAll(".filters button");
        filterButtons.forEach((button) => {
            const category = button.getAttribute("data-category");
            button.addEventListener("click", () => {
                let filteredPizzas;
                if (category === "Все") {
                    filteredPizzas = allPizzas;
                } else {
                    filteredPizzas = allPizzas.filter(
                        (pizza) => Array.isArray(pizza.category) && pizza.category.includes(category)
                    );
                }

                filterButtons.forEach((btn) => btn.classList.remove("black"));
                button.classList.add("black");

                renderPizzas(filteredPizzas);
            });
        });
    }

    loadSiteSettings();
    loadPizzas();

    function renderPizzas(pizzas) {
        pizzaContainer.innerHTML = "";
        if (!pizzas || pizzas.length === 0) {
            pizzaContainer.innerHTML = '<p class="empty">В этой категории пока нет пицц</p>';
            return;
        }

        pizzas.forEach((pizza) => {
            const pizzaElement = document.createElement("div");
            pizzaElement.classList.add("pizza");

            pizzaElement.innerHTML = `
                <img src="${pizza.image}" alt="${pizza.name}">
                <p class="name">${pizza.name}</p>
                <div class="bottom">
                    <p class="price">${pizza.price}р</p>
                    <button class="add">+ Добавить</button>
                </div>
            `;

            const addButton = pizzaElement.querySelector(".add");
            addButton.addEventListener("click", () => {
                const existingItem = cart.find((item) => item.id === pizza.id);
                if (existingItem) {
                    existingItem.quantity += 1;
                } else {
                    cart.push({
                        id: pizza.id,
                        name: pizza.name,
                        price: pizza.price,
                        image: pizza.image,
                        quantity: 1
                    });
                }
                localStorage.setItem("cart", JSON.stringify(cart));
                updateCartUI();
            });

            pizzaContainer.append(pizzaElement);
        });
    }

    const busket = document.querySelector(".busket");
    busket.addEventListener("click", () => {
        location.href = "../cart/main.html";
    });
});



