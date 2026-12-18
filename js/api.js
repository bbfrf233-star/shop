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