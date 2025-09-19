
import { RequestHandler } from "express";
import pool from '../db';

export const handleGetUserProfile: RequestHandler = async (req, res) => {
  // The pseudoId is added to the request object by the authenticateToken middleware
  const pseudoId = (req as any).user.pseudoId;

  try {
    const userResult = await pool.query(
      `SELECT u.pseudo_id, i.name as institution_name 
       FROM users u 
       JOIN institutions i ON u.institution_id = i.id 
       WHERE u.pseudo_id = $1`,
      [pseudoId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const userProfile = userResult.rows[0];
    res.json(userProfile);

  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
