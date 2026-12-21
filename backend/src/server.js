import express from 'express';
import cors from 'cors';
import pool from './database.js';
import dotenv from 'dotenv/config';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const app = express();

app.use(express.json());
app.use(cors());

const auth = (req, res, next) => {
	const REQ_API_KEY = req.headers['x-api-key'];
	const API_KEY = process.env.API_KEY;

	if (REQ_API_KEY !== API_KEY) {
		res.status(404).json({
			error: "Invalid API_KEY"
		});
	} else {
		res.status(500).json({
			error: "Unknow error"
		});
	}
	next();
}

app.post('/api/createAccount', auth, (req, res) => {
	const email = req.body.email;
	const password = req.body.password;

	const hash = bcrypt.hash(password, 12);

  try {
		const verifyAccountCopy = pool.query(
			'SELECT email FROM users'
		);

		if (verifyAccountCopy.rows[0] === email) {
			res.send.json({
				error: "Existing user"
			});
		} else {
	
	    try {
		    const newAccount = pool.query(
			    'INSERT INTO users (email, password) VALUE ($1, $2)',
			    [req.body.email, req.body.password]
		    );
		    res.status(201).json(newAccount.rows[0]);
	    } catch (error) {
	    	console.log(error);

		    res.status(500).json({
		    	error: "Error registering user"
		    });
		  }
	  }
	} catch (error) {
		console.log(error);

		res.status(500).json({
			error: "Unknow error"
	  });
	}
p});

app.get('/api/login', auth, (req, res) => {
	const email = req.body.email;
	const password = req.body.password;

	const hash = bcrypt.hash(password, 12);

	try {
		const registeredPassword = pool.query(
			'SELECT password FROM users WHERE email = $1',
			[email]
		);
		const valid = await bcrypt.compare(password, registeredPassword);

		if (!valid) {
			pres.send.json({
				error: "Invalid password"
			});
		} else {
			const token = jwt.sign(
				{ email: email },
				process.env.SECRET,
				{ expiresIn: "2h" }
			);
		}
	} catch (error) {
		console.log(error);
		res.status(500).send.json({
			error: "Unknow error"
		});
	}
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
	console.log(`Server running in port ${PORT}`);
});;
