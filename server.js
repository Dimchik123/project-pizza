const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}
app.use('/uploads', express.static(uploadsDir));

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

const db = new sqlite3.Database('./database.sqlite', (err) => {
    if (err) {
        console.error('Ошибка подключения к БД:', err.message);
    } else {
        console.log('Подключено к базе данных SQLite.');
        db.run(`CREATE TABLE IF NOT EXISTS site_settings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            logo TEXT
        )`);
        db.run(`CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            price INTEGER,
            image TEXT,
            category TEXT
        )`);
    }
});

app.get('/site', (req, res) => {
    db.get('SELECT title, logo FROM site_settings ORDER BY id DESC LIMIT 1', (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row || { title: "Название магазина", logo: "" });
    });
});

app.get('/pizzas', (req, res) => {
    db.all('SELECT id, name, price, image, category FROM products', (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        const formattedRows = rows.map(row => ({
            ...row,
            category: row.category ? row.category.split(',').map(c => c.trim()) : []
        }));
        res.json(formattedRows);
    });
});

app.post('/setup', upload.any(), (req, res) => {
    const { title, products } = req.body;
    let productsData = [];
    
    try {
        productsData = JSON.parse(products);
    } catch (e) {
        return res.status(400).json({ error: "Неверный формат данных товаров" });
    }

    const logoFile = req.files.find(f => f.fieldname === 'logo');
    const logoUrl = logoFile ? `/uploads/${logoFile.filename}` : '';

    db.serialize(() => {
        db.run('DELETE FROM site_settings');
        db.run('DELETE FROM products');

        db.run('INSERT INTO site_settings (title, logo) VALUES (?, ?)', [title, logoUrl], function(err) {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: err.message });
            }
        });

        const stmt = db.prepare('INSERT INTO products (name, price, image, category) VALUES (?, ?, ?, ?)');
        productsData.forEach(prod => {
            const imageFile = req.files.find(f => f.fieldname === `image_${prod.index}`);
            const imageUrl = imageFile ? `/uploads/${imageFile.filename}` : '';
            const categoryStr = Array.isArray(prod.category) ? prod.category.join(',') : prod.category;
            
            stmt.run(prod.name, prod.price, imageUrl, categoryStr);
        });
        stmt.finalize();
        
        res.json({ success: true, message: "Данные успешно сохранены!" });
    });
});

app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});
