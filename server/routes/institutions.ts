
import { Request, Response } from 'express';
import pool from '../db';

export const handleGetInstitutions = async (_req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT id, name FROM institutions ORDER BY name');
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error fetching institutions:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
