import express from 'express';
import pool from '../config/db.js';

const router = express.Router();


router.get('/setup', async (req, res) => {
    try {
        await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        age INTEGER,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

        await pool.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW()
    `);

        res.json({
            message: 'Cədvəl hazırdır! created_at və updated_at sütunları əlavə olundu.',
            test: 'İndi PUT (düzəlt) düyməsi 100% işləyəcək!'
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.get('/', async (req, res) => {
    try {
        const { rows } = await pool.query('SELECT * FROM users ORDER BY id');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.post('/', async (req, res) => {
    const { name, email, age } = req.body;
    if (!name?.trim() || !email?.trim()) {
        return res.status(400).json({ error: 'Ad və email mütləqdir' });
    }

    try {
        const { rows } = await pool.query(
            'INSERT INTO users (name, email, age) VALUES ($1, $2, $3) RETURNING *',
            [name.trim(), email.trim().toLowerCase(), age || null]
        );
        res.status(201).json(rows[0]);
    } catch (err) {
        if (err.code === '23505') {
            return res.status(409).json({ error: 'Bu email artıq istifadə olunur' });
        }
        res.status(500).json({ error: err.message });
    }
});


router.put('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const { name, email, age } = req.body;

    if (!name?.trim() || !email?.trim()) {
        return res.status(400).json({ error: 'Ad və email mütləqdir' });
    }

    try {
        const { rows } = await pool.query(
            `UPDATE users 
       SET name = $1, 
           email = $2, 
           age = $3, 
           updated_at = NOW() 
       WHERE id = $4 
       RETURNING *`,
            [name.trim(), email.trim().toLowerCase(), age || null, id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'İstifadəçi tapılmadı' });
        }

        res.json(rows[0]);
    } catch (err) {
        if (err.code === '23505') {
            return res.status(409).json({ error: 'Bu email artıq başqa istifadəçiyə aiddir' });
        }
        res.status(500).json({ error: err.message });
    }
});


router.delete('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const { rows } = await pool.query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'İstifadəçi tapılmadı' });
        }
        res.json({ message: 'İstifadəçi silindi', deletedUser: rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
