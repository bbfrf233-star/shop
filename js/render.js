export function showProducts(products, favs) {
    var block = document.getElementById("products")

    if (products.length === 0) {
        block.innerHTML = "Ничего не найдено"
        return
    }

    block.innerHTML = ""

    products.forEach(function(product) {
        var isFav = favs.indexOf(product.id) !== -1
        var favText = isFav ? "Убрать из избранного" : "В избранное"

        block.innerHTML += `
            <div>
                <img src="${product.thumbnail}" width="250">
                <h3>${product.title}</h3>
                <p>Цена: ${product.price}$ | Рейтинг: ${product.rating}</p>
                <button onclick="showProduct(${product.id})">Подробнее</button>
                <button onclick="toggleFav(${product.id})">${favText}</button>
            </div>
        `
    })
}

export function showDetails(product, isFav) {
    var block = document.getElementById("details")
    document.getElementById("products").style.display = "none"

    var favText = isFav ? "Убрать из избранного" : "В избранное"
    var brand = product.brand ? product.brand : "Не указан"

    block.innerHTML = `
        <h2>${product.title}</h2>
        <p>${product.description}</p>
        <p>Бренд: ${brand}</p>
        <p>Категория: ${product.category}</p>
        <p>Остаток: ${product.stock}</p>
        <button onclick="toggleFav(${product.id})">${favText}</button>
        <button id="back">Назад</button>
    `
}