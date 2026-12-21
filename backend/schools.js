
const express = require('express');
const router = express.Router();
const db = require('./db');
const jwt = require('jsonwebtoken');

// Verify login token
const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Token required' });
    }

    try {
        req.user = jwt.verify(token, 'school_secret_key');
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};

// Secretary access only
const secretaryOnly = (req, res, next) => {
    if (req.user.role !== 'secretary') {
        return res.status(403).json({
            message: 'Secretary access only'
        });
    }
    next();
};

// Add new school
router.post('/add', verifyToken, secretaryOnly, (req, res) => {
    const { school_name, school_code, address } = req.body;

    if (!school_name || !school_name.trim()) {
        return res.status(400).json({
            message: 'School name required'
        });
    }

    const sql = `
        INSERT INTO schools (school_name, school_code, address)
        VALUES (?, ?, ?)
    `;

    db.query(
        sql,
        [school_name.trim(), school_code || null, address || null],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            res.status(201).json({
                message: 'School added successfully',
                school_id: result.insertId
            });
        }
    );
});

// View all schools
router.get('/all', verifyToken, secretaryOnly, (req, res) => {
    db.query(
        'SELECT * FROM schools ORDER BY school_id DESC',
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            res.json(results);
        }
    );
});

// Delete school
router.delete('/:id', verifyToken, secretaryOnly, (req, res) => {
    const schoolId = Number(req.params.id);

    if (!Number.isInteger(schoolId) || schoolId <= 0) {
        return res.status(400).json({
            message: 'Invalid school ID'
        });
    }

    db.query(
        'DELETE FROM schools WHERE school_id = ?',
        [schoolId],
        (err, result) => {
            if (err) {
                console.error('School delete error:', err);

                return res.status(500).json({
                    message: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: 'School not found'
                });
            }

            res.json({
                message: 'School deleted successfully',
                school_id: schoolId
            });
        }
    );
});

module.exports = router;
