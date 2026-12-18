import { getProducts, getProductById, searchProducts, getCategories, getProductsByCategory } from "./api.js"
import { prepareProducts } from "./data.js"
import { showProducts, showDetails } from "./render.js"

var items = []
var favMode = false
var favs = JSON.parse(localStorage.getItem("favs") || "[]")

function setFavs(newFavs) {
    favs = newFavs
    localStorage.setItem("favs", JSON.stringify(favs))
    document.getElementById("fav-count").innerHTML = favs.length
}

function render(list) {
    showProducts(list, favs)
    document.getElementById("count").innerHTML = "Товаров: " + list.length
}

window.toggleFav = async function(id) {
    var index = favs.indexOf(id)
    var nextFavs = favs.slice()

    if (index === -1) {
        nextFavs.push(id)
    } else {
        nextFavs.splice(index, 1)
    }

    setFavs(nextFavs)

    if (favMode) {
        await openFavs()
    } else {
        render(items)
    }
}

window.showProduct = async function(id) {
    try {
        var product = await getProductById(id)
        var isFav = favs.indexOf(id) !== -1
        showDetails(product, isFav)
    } catch (error) {
        document.getElementById("details").innerHTML = "Товар не найден"
    }
}

async function openFavs() {
    favMode = true
    document.getElementById("products").style.display = "block"
    document.getElementById("details").innerHTML = ""

    if (favs.length === 0) {
        document.getElementById("products").innerHTML = "В избранном пусто"
        document.getElementById("count").innerHTML = "Товаров: 0"
        return
    }

    var favProducts = []
    for (var i = 0; i < favs.length; i++) {
        var product = await getProductById(favs[i])
        favProducts.push(product)
    }

    render(favProducts)
}

async function start() {
    try {
        setFavs(favs)

        var categories = await getCategories()
        var categorySelect = document.getElementById("category")

        categories.forEach(function(cat) {
            var slug = cat.slug ? cat.slug : cat
            var name = cat.name ? cat.name : cat
            categorySelect.innerHTML += `<option value="${slug}">${name}</option>`
        })

        var loadedProducts = await getProducts()
        items = prepareProducts(loadedProducts)
        render(items)
    } catch (error) {
        document.getElementById("products").innerHTML = "Ошибка загрузки"
    }
}

document.addEventListener("click", function(event) {
    if (event.target.id === "back") {
        document.getElementById("products").style.display = "block"
        document.getElementById("details").innerHTML = ""
    }

    if (event.target.id === "btn-fav") {
        openFavs()
    }

    if (event.target.id === "btn-all") {
        favMode = false
        document.getElementById("products").style.display = "block"
        document.getElementById("details").innerHTML = ""
        render(items)
    }
})

document.getElementById("search").addEventListener("input", async function(event) {
    favMode = false
    var word = event.target.value

    if (word === "") {
        items = await getProducts()
    } else {
        items = await searchProducts(word)
    }

    render(items)
})

document.getElementById("category").addEventListener("change", async function(event) {
    favMode = false
    var selectedCategory = event.target.value

    if (selectedCategory === "all") {
        items = await getProducts()
    } else {
        items = await getProductsByCategory(selectedCategory)
    }

    render(items)
})

var searchTimer = null

document.getElementById("search").addEventListener("input", function(event) {
    var word = event.target.value

    clearTimeout(searchTimer)

    searchTimer = setTimeout(async function() {
        favMode = false
        document.getElementById("products").style.display = "block"
        document.getElementById("details").innerHTML = ""

        if (word === "") {
            items = await getProducts()
        } else {
            items = await searchProducts(word)
        }

        render(items)
    }, 400)
})

start()