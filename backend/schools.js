
const express = require('express');
const router = express.Router();
const db = require('./db');
const jwt = require('jsonwebtoken');

const SECRET_KEY = 'school_secret_key';

// VERIFY TOKEN
const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            message: 'Token required'
        });
    }

    try {
        req.user = jwt.verify(token, SECRET_KEY);
        next();
    } catch (err) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }
};

// SUPER ADMIN ONLY
const superAdminOnly = (req, res, next) => {
    if (req.user.role !== 'super_admin') {
        return res.status(403).json({
            message: 'Super Admin access only'
        });
    }

    next();
};

// ADD SCHOOL - SUPER ADMIN ONLY
router.post('/add', verifyToken, superAdminOnly, (req, res) => {
    const schoolName = String(req.body.school_name || '').trim();
    const address = req.body.address || null;

    if (!schoolName) {
        return res.status(400).json({
            message: 'School name required'
        });
    }

    db.query(
        'INSERT INTO schools (school_name, address) VALUES (?, ?)',
        [schoolName, address],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            return res.status(201).json({
                message: 'School added successfully',
                school_id: result.insertId
            });
        }
    );
});

// VIEW SCHOOLS
router.get('/all', verifyToken, (req, res) => {
    let sql;
    let params = [];

    if (
        req.user.role === 'super_admin' ||
        req.user.role === 'secretary'
    ) {
        // Super Admin and Secretary can view ALL schools.
        sql = `
            SELECT *
            FROM schools
            ORDER BY school_id DESC
        `;
    } else if (req.user.role === 'principal') {
        // Principal can view only their own school.
        if (!req.user.school_id) {
            return res.status(403).json({
                message: 'Your account is not assigned to a school'
            });
        }

        sql = `
            SELECT *
            FROM schools
            WHERE school_id = ?
        `;

        params = [Number(req.user.school_id)];
    } else {
        return res.status(403).json({
            message: 'Access denied'
        });
    }

    db.query(sql, params, (err, results) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        return res.json(results);
    });
});

// DELETE SCHOOL - SUPER ADMIN ONLY
router.delete('/delete/:id', verifyToken, superAdminOnly, (req, res) => {
    const schoolId = Number(req.params.id);

    if (!Number.isInteger(schoolId) || schoolId <= 0) {
        return res.status(400).json({
            message: 'Invalid school ID'
        });
    }

    db.beginTransaction((err) => {
        if (err) {
            return res.status(500).json({
                message: 'Unable to start transaction'
            });
        }

        db.query(
            'DELETE FROM users WHERE school_id = ?',
            [schoolId],
            (userErr) => {
                if (userErr) {
                    return db.rollback(() => {
                        res.status(500).json({
                            message: userErr.message
                        });
                    });
                }

                db.query(
                    'DELETE FROM schools WHERE school_id = ?',
                    [schoolId],
                    (schoolErr, result) => {
                        if (schoolErr) {
                            return db.rollback(() => {
                                res.status(500).json({
                                    message: schoolErr.message
                                });
                            });
                        }

                        if (result.affectedRows === 0) {
                            return db.rollback(() => {
                                res.status(404).json({
                                    message: 'School not found'
                                });
                            });
                        }

                        db.commit((commitErr) => {
                            if (commitErr) {
                                return db.rollback(() => {
                                    res.status(500).json({
                                        message: 'Delete failed'
                                    });
                                });
                            }

                            return res.json({
                                message: 'School deleted successfully'
                            });
                        });
                    }
                );
            }
        );
    });
});

module.exports = router;
