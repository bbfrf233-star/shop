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