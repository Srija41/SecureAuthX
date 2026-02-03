import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDB } from '../config/db';
import { taskSchema } from '../schema/validation';
import { AuthRequest } from '../middlewares/auth';

export const getTasks = async (req: AuthRequest, res: Response) => {
    try {
        const db = getDB();
        let tasks;
        if (req.user?.role === 'ADMIN') {
            tasks = await db.all(`
        SELECT t.*, u.email as userEmail 
        FROM tasks t 
        JOIN users u ON t.userId = u.id
      `);
            // Format to match expected frontend structure
            tasks = tasks.map(t => ({ ...t, user: { email: t.userEmail } }));
        } else {
            tasks = await db.all('SELECT * FROM tasks WHERE userId = ?', req.user?.id);
        }
        res.json(tasks);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const createTask = async (req: AuthRequest, res: Response) => {
    try {
        const validatedData = taskSchema.parse(req.body);
        const db = getDB();
        const id = uuidv4();
        const userId = req.user!.id;

        await db.run(
            'INSERT INTO tasks (id, title, description, status, userId) VALUES (?, ?, ?, ?, ?)',
            [id, validatedData.title, validatedData.description || null, validatedData.status || 'PENDING', userId]
        );

        const task = await db.get('SELECT * FROM tasks WHERE id = ?', id);
        res.status(201).json(task);
    } catch (error: any) {
        res.status(400).json({ error: error.errors || error.message });
    }
};

export const updateTask = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    try {
        const validatedData = taskSchema.partial().parse(req.body);
        const db = getDB();

        const existingTask = await db.get('SELECT * FROM tasks WHERE id = ?', id);
        if (!existingTask) return res.status(404).json({ message: 'Task not found' });

        if (req.user?.role !== 'ADMIN' && existingTask.userId !== req.user?.id) {
            return res.status(403).json({ message: 'Not authorized to update this task' });
        }

        const title = validatedData.title ?? existingTask.title;
        const description = validatedData.description ?? existingTask.description;
        const status = validatedData.status ?? existingTask.status;

        await db.run(
            'UPDATE tasks SET title = ?, description = ?, status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
            [title, description, status, id]
        );

        const task = await db.get('SELECT * FROM tasks WHERE id = ?', id);
        res.json(task);
    } catch (error: any) {
        res.status(400).json({ error: error.errors || error.message });
    }
};

export const deleteTask = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    try {
        const db = getDB();
        const existingTask = await db.get('SELECT * FROM tasks WHERE id = ?', id);
        if (!existingTask) return res.status(404).json({ message: 'Task not found' });

        if (req.user?.role !== 'ADMIN' && existingTask.userId !== req.user?.id) {
            return res.status(403).json({ message: 'Not authorized to delete this task' });
        }

        await db.run('DELETE FROM tasks WHERE id = ?', id);
        res.json({ message: 'Task deleted successfully' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
