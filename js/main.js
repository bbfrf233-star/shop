import { getProducts, getProductById } from "./api.js"
import { prepareProducts } from "./data.js"
import { showProducts, showDetails } from "./render.js"

async function start() {
    try {
        let products = await getProducts()
        products = prepareProducts(products)
        showProducts(products)
    } catch (error) {
        document.getElementById("products").innerHTML = "Ошибка загрузки"
    }
}

window.showProduct = async function(id) {
    try {
        let product = await getProductById(id)
        showDetails(product)
    } catch (error) {
        document.getElementById("details").innerHTML = "Товар не найден"
    }
}

document.addEventListener("click", function(event) {
    if (event.target.id === "back") {
        document.getElementById("products").style.display = "block"
        document.getElementById("details").innerHTML = ""
    }
})

start()