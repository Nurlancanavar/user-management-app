import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

console.log('DATABASE_URL yükləndi:', process.env.DATABASE_URL ? '✓ (gizli parol üçün)' : '❌ YOXDUR!');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

pool.connect((err, client, release) => {
    if (err) {
        console.error('Neon XƏTASI:', err.message);
        console.error('Tam xəta:', err);
        process.exit(1);
    }
    console.log('Neon-a UĞURLA qoşuldu! 🎉');
    release();
});

export default pool;