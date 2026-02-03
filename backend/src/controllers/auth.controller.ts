import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { getDB } from '../config/db';
import { registerSchema, loginSchema } from '../schema/validation';

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_key';

export const register = async (req: Request, res: Response) => {
    try {
        const validatedData = registerSchema.parse(req.body);
        const db = getDB();

        const existingUser = await db.get('SELECT * FROM users WHERE email = ?', validatedData.email);

        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(validatedData.password, 10);
        const id = uuidv4();
        const role = validatedData.role || 'USER';

        await db.run(
            'INSERT INTO users (id, email, password, role) VALUES (?, ?, ?, ?)',
            [id, validatedData.email, hashedPassword, role]
        );

        res.status(201).json({
            message: 'User registered successfully',
            user: { id, email: validatedData.email, role },
        });
    } catch (error: any) {
        res.status(400).json({ error: error.errors || error.message });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const validatedData = loginSchema.parse(req.body);
        const db = getDB();

        const user = await db.get('SELECT * FROM users WHERE email = ?', validatedData.email);

        if (!user || !(await bcrypt.compare(validatedData.password, user.password))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: { id: user.id, email: user.email, role: user.role },
        });
    } catch (error: any) {
        res.status(400).json({ error: error.errors || error.message });
    }
};
