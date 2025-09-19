const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../../db/db');
const { jwtSecret } = require('../../config/config');

exports.login = async (req, res) => {
  const {username, password} = req.body;
    try{
        const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);

        if (result.rows.length === 0) {
            return res.status(401).json({message: 'invalid credential'});
        }
        const user = result.rows[0];
        const validPassword = await bcrypt.compare(password, user.password);

        if (!validPassword) {
            return res.status(401).json({message:'access denied'});
        }
        const token = jwt.sign({ id: user.id, username: user.username}, process.env.JWT_SECRET, {expiresIn: '1h'});
        await pool.query('UPDATE users SET token = $1 WHERE id = $2', [token, user.id]);
        res.json({ message: 'Login successful', token });
    } 

    catch(err) {
        console.error(err);
        res.status(500).json({message:'server error'});
    }
};

exports.logout = async (req, res) => {
  const token = req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(400).json({error: 'token required'});

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        await pool.query('UPDATE users SET token = NULL WHERE id = $1', [decoded.id]);

        res.json({message: 'Logout successful'});
    } 

    catch(err) {
        console.error(err);
        res.status(401).json({ error: 'Invalid token'});
    }
};
