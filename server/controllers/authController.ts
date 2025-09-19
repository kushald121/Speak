
import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import pool from '../db';
import { RegisterRequest, AuthResponse } from '@shared/types/auth';

export const handleRegister = async (req: Request, res: Response) => {
  const { email, password, institutionId }: RegisterRequest = req.body;

  try {
    // 1. Verify credentials against the institution_credentials table first
    const credentialResult = await pool.query(
      'SELECT * FROM institution_credentials WHERE email = $1 AND institution_id = $2',
      [email, institutionId]
    );

    if (credentialResult.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid institutional credentials or institution.' });
    }

    const credential = credentialResult.rows[0];
    const isPasswordValid = await bcrypt.compare(password, credential.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid institutional credentials.' });
    }

    // 2. Credentials are valid. Now check if user is already registered in our system.
    const allUsersResult = await pool.query('SELECT pseudo_id, hashed_email FROM users');
    let existingUser: { pseudo_id: string } | null = null;

    for (const user of allUsersResult.rows) {
      const emailMatches = await bcrypt.compare(email, user.hashed_email);
      if (emailMatches) {
        existingUser = { pseudo_id: user.pseudo_id };
        break;
      }
    }
    
    let pseudoId: string;
    let statusCode = 200; // Default to 200 OK for login

    if (existingUser) {
      // 3a. User exists (Login) - use their existing pseudoId
      pseudoId = existingUser.pseudo_id;
    } else {
      // 3b. User does not exist (Register) - create a new user
      statusCode = 201; // Set to 201 Created for new registration
      pseudoId = uuidv4();
      const hashedEmail = await bcrypt.hash(email, 10);

      await pool.query(
        'INSERT INTO users (pseudo_id, hashed_email, institution_id) VALUES ($1, $2, $3)',
        [pseudoId, hashedEmail, institutionId]
      );
    }

    // 4. Generate a JWT token for the session
    const authToken = jwt.sign({ pseudoId }, process.env.JWT_SECRET as string, { expiresIn: '1h' });

    const authResponse: AuthResponse = { token: authToken, pseudoId };
    res.status(statusCode).json(authResponse);

  } catch (error) {
    console.error('Error during authentication:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
