
const express = require('express');
const router = express.Router();
const db = require('./db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const SECRET_KEY = 'school_secret_key';

const schoolRoles = [
    'coordinator',
    'vice principal',
    'hod',
    'office staff'
];

const adminRoles = [
    'secretary',
    'principal'
];

// VERIFY TOKEN
const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Authentication required'
        });
    }

    try {
        req.user = jwt.verify(
            authHeader.split(' ')[1],
            SECRET_KEY
        );
        next();
    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }
};

// LOGIN
router.post('/login', (req, res) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    db.query(
        'SELECT * FROM users WHERE email = ?',
        [email],
        async (err, results) => {
            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            if (!results.length) {
                return res.status(401).json({
                    message: 'Invalid email or password'
                });
            }

            try {
                const user = results[0];

                const valid = await bcrypt.compare(
                    password,
                    user.password
                );

                if (!valid) {
                    return res.status(401).json({
                        message: 'Invalid email or password'
                    });
                }

                const token = jwt.sign({
                    user_id: user.user_id,
                    role: user.role,
                    school_id: user.school_id
                }, SECRET_KEY, {
                    expiresIn: '1d'
                });

                return res.json({
                    message: 'Login successful',
                    token,
                    user: {
                        user_id: user.user_id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        school_id: user.school_id
                    }
                });

            } catch (error) {
                return res.status(500).json({
                    message: error.message
                });
            }
        }
    );
});

// CREATE LOGIN
router.post('/add-user', verifyToken, async (req, res) => {
    try {
        const {
            name,
            email,
            role,
            school_id,
            passwordMode,
            password
        } = req.body;

        const normalizedName = String(name || '').trim();
        const normalizedEmail = String(email || '').trim().toLowerCase();
        const normalizedRole = String(role || '').trim().toLowerCase();

        if (!normalizedName || !normalizedEmail || !normalizedRole) {
            return res.status(400).json({
                message: 'Name, email and role are required'
            });
        }

        let finalSchoolId;

        // SUPER ADMIN
        if (req.user.role === 'super_admin') {
            if (!adminRoles.includes(normalizedRole)) {
                return res.status(403).json({
                    message: 'Super Admin can create only Secretary and Principal logins'
                });
            }

            finalSchoolId = Number(school_id);

            if (!Number.isInteger(finalSchoolId) || finalSchoolId <= 0) {
                return res.status(400).json({
                    message: 'Please select a school'
                });
            }
        }

        // PRINCIPAL
        else if (req.user.role === 'principal') {
            if (!schoolRoles.includes(normalizedRole)) {
                return res.status(403).json({
                    message: 'Principal can create only school staff logins'
                });
            }

            if (!req.user.school_id) {
                return res.status(403).json({
                    message: 'Your account is not assigned to a school'
                });
            }

            finalSchoolId = Number(req.user.school_id);
        }

        // SECRETARY AND OTHER ROLES
        else {
            return res.status(403).json({
                message: 'You do not have permission to create logins'
            });
        }

        // CHECK SCHOOL EXISTS
        db.query(
            'SELECT school_id FROM schools WHERE school_id = ?',
            [finalSchoolId],
            async (schoolErr, schoolResults) => {
                if (schoolErr) {
                    return res.status(500).json({
                        message: schoolErr.message
                    });
                }

                if (!schoolResults.length) {
                    return res.status(404).json({
                        message: 'Selected school not found'
                    });
                }

                try {
                    let finalPassword;

                    if (passwordMode === 'manual') {
                        finalPassword = String(password || '');

                        if (finalPassword.length < 8) {
                            return res.status(400).json({
                                message: 'Password must contain at least 8 characters'
                            });
                        }
                    } else if (passwordMode === 'auto' || !passwordMode) {
                        finalPassword = crypto.randomBytes(9).toString('base64url');
                    } else {
                        return res.status(400).json({
                            message: 'Invalid password mode'
                        });
                    }

                    const hashedPassword = await bcrypt.hash(
                        finalPassword,
                        10
                    );

                    // user_id is not AUTO_INCREMENT in the current database.
                    db.query(
                        'SELECT COALESCE(MAX(user_id), 0) + 1 AS nextId FROM users',
                        (idErr, idResults) => {
                            if (idErr) {
                                return res.status(500).json({
                                    message: idErr.message
                                });
                            }

                            const nextId = idResults[0].nextId;

                            const sql = `
                                INSERT INTO users
                                (user_id, name, email, password, role, school_id)
                                VALUES (?, ?, ?, ?, ?, ?)
                            `;

                            db.query(
                                sql,
                                [
                                    nextId,
                                    normalizedName,
                                    normalizedEmail,
                                    hashedPassword,
                                    normalizedRole,
                                    finalSchoolId
                                ],
                                (err) => {
                                    if (err) {
                                        if (err.code === 'ER_DUP_ENTRY') {
                                            return res.status(409).json({
                                                message: 'Email already exists'
                                            });
                                        }

                                        return res.status(500).json({
                                            message: err.message
                                        });
                                    }

                                    return res.status(201).json({
                                        message: 'Login created successfully',
                                        user_id: nextId,
                                        email: normalizedEmail,
                                        role: normalizedRole,
                                        school_id: finalSchoolId,
                                        temporaryPassword: finalPassword
                                    });
                                }
                            );
                        }
                    );

                } catch (error) {
                    return res.status(500).json({
                        message: error.message
                    });
                }
            }
        );

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
});

// GET LOGIN ACCOUNTS
router.get('/users', verifyToken, (req, res) => {
    let sql = `
        SELECT
            u.user_id,
            u.name,
            u.email,
            u.role,
            u.school_id,
            s.school_name
        FROM users u
        LEFT JOIN schools s ON u.school_id = s.school_id
    `;

    const params = [];

    if (req.user.role === 'super_admin') {
        // Super Admin can view every login.
    } else if (req.user.role === 'principal') {
        if (!req.user.school_id) {
            return res.status(403).json({
                message: 'Your account is not assigned to a school'
            });
        }

        sql += ' WHERE u.school_id = ?';
        params.push(Number(req.user.school_id));

    } else {
        return res.status(403).json({
            message: 'You do not have permission to view login accounts'
        });
    }

    sql += ' ORDER BY u.role, u.name';

    db.query(sql, params, (err, results) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        return res.json(results);
    });
});

// DELETE LOGIN ACCOUNT
router.delete('/users/:id', verifyToken, (req, res) => {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId < 0) {
        return res.status(400).json({
            message: 'Invalid user ID'
        });
    }

    if (userId === Number(req.user.user_id)) {
        return res.status(400).json({
            message: 'You cannot delete your own login'
        });
    }

    let sql = 'DELETE FROM users WHERE user_id = ?';
    const params = [userId];

    if (req.user.role === 'super_admin') {
        // Super Admin can delete any other login.

    } else if (req.user.role === 'principal') {
        if (!req.user.school_id) {
            return res.status(403).json({
                message: 'Your account is not assigned to a school'
            });
        }

        sql += `
            AND school_id = ?
            AND role NOT IN ('super_admin', 'secretary', 'principal')
        `;

        params.push(Number(req.user.school_id));

    } else {
        return res.status(403).json({
            message: 'You do not have permission to delete login accounts'
        });
    }

    db.query(sql, params, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Login not found or access denied'
            });
        }

        return res.json({
            message: 'Login deleted successfully'
        });
    });
});

module.exports = router;
