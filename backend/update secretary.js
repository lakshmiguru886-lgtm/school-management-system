const db = require('./db');
const bcrypt = require('bcryptjs');

async function updatePassword() {
    const hashedPassword = await bcrypt.hash('secretary12', 10);

    db.query(
        "UPDATE users SET password = ? WHERE email = ?",
        [hashedPassword, 'secretary@gmail.com'],
        (err) => {
            if (err) console.log(err);
            else console.log('Password updated successfully!');
            db.end();
        }
    );
}

updatePassword();