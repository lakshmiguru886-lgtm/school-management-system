
const db = require('./db');
const bcrypt = require('bcryptjs');

async function createUsers() {
    const secretaryPassword = await bcrypt.hash('secret123', 10);
    const principal1Password = await bcrypt.hash('principal123', 10);
    const principal2Password = await bcrypt.hash('principal123', 10);

    const users = [
        ['Secretary', 'secretary@school.com', secretaryPassword, 'secretary', null],
        ['ABC Principal', 'abc@school.com', principal1Password, 'principal', 1],
        ['XYZ Principal', 'xyz@school.com', principal2Password, 'principal', 2]
    ];

    const sql = `INSERT INTO users
        (name, email, password_hash, role, school_id)
        VALUES (?, ?, ?, ?, ?)`;

    for (const user of users) {
        await new Promise((resolve, reject) => {
            db.query(sql, user, (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
    }

    console.log('All login accounts created!');
    db.end();
}

createUsers().catch(err => {
    console.error(err);
    db.end();
});
