export async function getProducts() {
    let response = await fetch("https://dummyjson.com/products?limit=30")
    let data = await response.json()
    return data.products
}

export async function getProductById(id) {
    let response = await fetch("https://dummyjson.com/products/" + id)
    let data = await response.json()
    return data
}

export async function searchProducts(word) {
    let response = await fetch("https://dummyjson.com/products/search?q=" + word)
    let data = await response.json()
    return data.products
}

export async function getCategories() {
    let response = await fetch("https://dummyjson.com/products/categories")
    let data = await response.json()
    return data
}

export async function getProductsByCategory(category) {
    let response = await fetch("https://dummyjson.com/products/category/" + category)
    let data = await response.json()
    return data.products
}

export async function loginUser(username, password) {
    var response = await fetch("https://dummyjson.com/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username, password: password })
    })
    if (!response.ok) {
        throw new Error("Ошибка входа")
    }
    var data = await response.json()
    return data
}

export async function getMe(token) {
    var response = await fetch("https://dummyjson.com/auth/me", {
        headers: { "Authorization": "Bearer " + token }
    })
    if (!response.ok) {
        throw new Error("Ошибка профиля")
    }
    var data = await response.json()
    return data
}

export async function addProduct(productData, token) {
    var headers = { "Content-Type": "application/json" }
    if (token) {
        headers["Authorization"] = "Bearer " + token
    }

    var response = await fetch("https://dummyjson.com/products/add", {
        method: "POST",
        headers: headers,
        body: JSON.stringify(productData)
    })

    if (!response.ok) {
        throw new Error("Ошибка создания")
    }

    var data = await response.json()
    return data
}