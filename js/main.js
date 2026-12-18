import { getProducts, getProductById, searchProducts, getCategories, getProductsByCategory, loginUser, getMe, addProduct } from "./api.js"
import { prepareProducts } from "./data.js"
import { showProducts, showDetails } from "./render.js"

var items = []
var favMode = false
var favs = JSON.parse(localStorage.getItem("favs") || "[]")
var token = localStorage.getItem("token") || ""

async function renderAuth() {
    var box = document.getElementById("auth-box")

    if (!token) {
        box.innerHTML = '<button id="btn-open-login">Войти</button>'
        return
    }

    try {
        var me = await getMe(token)
        box.innerHTML = `
            <img src="${me.image}" width="32">
            <span>${me.firstName} ${me.lastName}</span>
            <button id="btn-logout">Выйти</button>
        `
    } catch (error) {
        token = ""
        localStorage.removeItem("token")
        box.innerHTML = '<button id="btn-open-login">Войти</button>'
    }
}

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
    document.getElementById("login-box").style.display = "none"
    document.getElementById("create-box").style.display = "none"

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
        await renderAuth()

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

document.getElementById("login-form").addEventListener("submit", async function(event) {
    event.preventDefault()
    var username = document.getElementById("login-user").value.trim()
    var password = document.getElementById("login-pass").value.trim()
    document.getElementById("login-err").innerHTML = ""

    try {
        var data = await loginUser(username, password)
        token = data.accessToken
        localStorage.setItem("token", token)
        document.getElementById("login-box").style.display = "none"
        document.getElementById("products").style.display = "block"
        await renderAuth()
    } catch (error) {
        document.getElementById("login-err").innerHTML = "Неверный логин или пароль"
    }
})

document.getElementById("create-form").addEventListener("submit", async function(event) {
    event.preventDefault()

    var title = document.getElementById("prod-title").value.trim()
    var price = Number(document.getElementById("prod-price").value)
    var desc = document.getElementById("prod-desc").value.trim()

    document.getElementById("err-title").innerHTML = ""
    document.getElementById("err-price").innerHTML = ""
    document.getElementById("err-desc").innerHTML = ""

    var valid = true

    if (title.length < 3 || title.length > 60) {
        document.getElementById("err-title").innerHTML = "Название от 3 до 60 символов"
        valid = false
    }

    if (!price || price <= 0) {
        document.getElementById("err-price").innerHTML = "Цена должна быть больше 0"
        valid = false
    }

    if (desc.length < 20) {
        document.getElementById("err-desc").innerHTML = "Описание не короче 20 символов"
        valid = false
    }

    if (!valid) {
        return
    }

    var btn = document.getElementById("btn-submit-prod")
    btn.disabled = true

    try {
        var created = await addProduct({
            title: title,
            price: price,
            description: desc,
            rating: 5,
            thumbnail: "https://dummyjson.com/image/150"
        }, token)

        items.unshift(created)
        favMode = false
        document.getElementById("create-box").style.display = "none"
        document.getElementById("products").style.display = "block"
        render(items)
        document.getElementById("create-form").reset()
    } catch (error) {
        document.getElementById("err-desc").innerHTML = "Не удалось создать товар"
    } finally {
        btn.disabled = false
    }
})

document.addEventListener("click", function(event) {
    if (event.target.id === "back") {
        document.getElementById("products").style.display = "block"
        document.getElementById("details").innerHTML = ""
    }

    if (event.target.id === "btn-open-login") {
        document.getElementById("login-box").style.display = "block"
        document.getElementById("create-box").style.display = "none"
        document.getElementById("login-err").innerHTML = ""
    }

    if (event.target.id === "btn-logout") {
        token = ""
        localStorage.removeItem("token")
        renderAuth()
    }

    if (event.target.id === "btn-create") {
        if (!token) {
            document.getElementById("login-box").style.display = "block"
            document.getElementById("login-err").innerHTML = "Войдите, чтобы добавить товар"
            return
        }
        document.getElementById("products").style.display = "none"
        document.getElementById("details").innerHTML = ""
        document.getElementById("login-box").style.display = "none"
        document.getElementById("create-box").style.display = "block"
    }

    if (event.target.id === "btn-fav") {
        openFavs()
    }

    if (event.target.id === "btn-all") {
        favMode = false
        document.getElementById("products").style.display = "block"
        document.getElementById("details").innerHTML = ""
        document.getElementById("login-box").style.display = "none"
        document.getElementById("create-box").style.display = "none"
        render(items)
    }
})

var searchTimer = null

document.getElementById("search").addEventListener("input", function(event) {
    var word = event.target.value

    clearTimeout(searchTimer)

    searchTimer = setTimeout(async function() {
        favMode = false
        document.getElementById("products").style.display = "block"
        document.getElementById("details").innerHTML = ""
        document.getElementById("login-box").style.display = "none"
        document.getElementById("create-box").style.display = "none"

        if (word === "") {
            items = await getProducts()
        } else {
            items = await searchProducts(word)
        }

        render(items)
    }, 400)
})

document.getElementById("category").addEventListener("change", async function(event) {
    favMode = false
    document.getElementById("products").style.display = "block"
    document.getElementById("details").innerHTML = ""
    document.getElementById("login-box").style.display = "none"
    document.getElementById("create-box").style.display = "none"
    var selectedCategory = event.target.value

    if (selectedCategory === "all") {
        items = await getProducts()
    } else {
        items = await getProductsByCategory(selectedCategory)
    }

    render(items)
})

document.getElementById("sort").addEventListener("change", function(event) {
    var sortType = event.target.value

    if (sortType === "price") {
        items.sort(function(a, b) {
            return a.price - b.price
        })
    }

    if (sortType === "rating") {
        items.sort(function(a, b) {
            return b.rating - a.rating
        })
    }

    render(items)
})

start()