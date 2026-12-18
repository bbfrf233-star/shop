export function showProducts(products) {
    let block = document.getElementById("products")

    block.innerHTML = ""

    products.forEach(function(product) {
        block.innerHTML += `
            <div>
                <img src="${product.thumbnail}" width="150">
                <h3>${product.title}</h3>
                <p>Цена: ${product.price}$</p>
                <button onclick="showProduct(${product.id})">Подробнее</button>
            </div>
        `
    })
}

export function showDetails(product) {
    let block = document.getElementById("details")

    document.getElementById("products").style.display = "none"

    block.innerHTML = `
        <h2>${product.title}</h2>
        <p>${product.description}</p>
        <p>Бренд: ${product.brand}</p>
        <p>Категория: ${product.category}</p>
        <p>Остаток: ${product.stock}</p>
        <button id="back">Назад</button>
    `
}