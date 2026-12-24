const countInput = document.getElementById('product-count');
const box = document.querySelector('.box');
const productTemplate = box.querySelector('.product');

function renderProducts() {
    let n = parseInt(countInput.value, 10);
    if (isNaN(n) || n < 1) n = 1;
    if (n > 500) n = 500;
    
    const current = box.querySelectorAll('.product').length;

    if (n > current) {
        for (let i = current; i < n; i++) {
            const clone = productTemplate.cloneNode(true);
            clone.querySelectorAll('input').forEach(input => {
                input.value = '';
            });
            box.appendChild(clone);
        }
    } else if (n < current) {
        const products = box.querySelectorAll('.product');
        for (let i = products.length - 1; i >= n; i--) {
            products[i].remove();
        }
    }
}

countInput.addEventListener('input', renderProducts);

document.getElementById('submit-btn').addEventListener('click', async () => {
    const title = document.getElementById('store-title').value || 'Мой магазин';
    const logoFile = document.getElementById('store-logo').files[0];
    
    const productElements = box.querySelectorAll('.product');
    const products = [];
    
    const formData = new FormData();
    formData.append('title', title);
    if (logoFile) {
        formData.append('logo', logoFile);
    }

    productElements.forEach((prod, index) => {
        const category = prod.querySelector('.prod-category').value;
        const name = prod.querySelector('.prod-name').value;
        const price = prod.querySelector('.prod-price').value;
        const imageFile = prod.querySelector('.prod-image').files[0];
        
        products.push({
            index: index,
            category: category,
            name: name,
            price: parseInt(price) || 0,
        });
        
        if (imageFile) {
            formData.append(`image_${index}`, imageFile);
        }
    });
    
    formData.append('products', JSON.stringify(products));

    const btn = document.getElementById('submit-btn');
    btn.innerText = 'Сохранение...';
    btn.disabled = true;

    try {
        const response = await fetch('http://localhost:3000/setup', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            window.location.href = 'thx.html';
        } else {
            alert('Ошибка при сохранении данных');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Ошибка соединения с сервером. Убедитесь, что server.js запущен.');
    } finally {
        btn.innerText = 'ОТПРАВИТЬ';
        btn.disabled = false;
    }
});