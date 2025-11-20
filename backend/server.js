import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import userRoutes from './routes/userRoutes.js';
import pool from './config/db.js';

dotenv.config();

const createTable = async () => {
    try {
        await pool.query(`
      CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        age INTEGER,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);
        console.log('Cədvəl hazırdır.');
    } catch (err) {
        console.error('Cədvəl yaratmaq mümkün olmadı:', err.message);
    }
};


const app = express();

app.use(cors());
app.use(express.json());


createTable();


app.use('/users', userRoutes);

app.get('/', (req, res) => {
    res.json({ message: 'Task 6 – Full Stack API işləyir!' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Backend işləyir → http://localhost:${PORT}`);
});
