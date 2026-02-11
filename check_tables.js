const { Pool } = require('pg');

const pool = new Pool({
    connectionString: 'postgresql://neondb_owner:npg_5utiYfIQ8Hyg@ep-gentle-bonus-ahh659m3-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
    ssl: { rejectUnauthorized: false }
});

async function checkCourses() {
    try {
        const res = await pool.query("SELECT * FROM courses");
        console.log('Courses:', res.rows);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkCourses();
