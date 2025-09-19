
import pool from './db';
import bcrypt from 'bcrypt';

const institutions = [
  { name: 'Stanford University', domain: 'stanford.edu' },
  { name: 'Massachusetts Institute of Technology', domain: 'mit.edu' },
  { name: 'Harvard University', domain: 'harvard.edu' },
  { name: 'University of California, Berkeley', domain: 'berkeley.edu' },
  { name: 'California Institute of Technology', domain: 'caltech.edu' },
];

const initializeDatabase = async () => {
  try {
    // Drop existing tables in reverse order of dependency
    await pool.query('DROP TABLE IF EXISTS institution_credentials;');
    await pool.query('DROP TABLE IF EXISTS users;');
    await pool.query('DROP TABLE IF EXISTS institutions;');
    console.log('Existing tables dropped successfully.');

    // Create tables
    await pool.query(`
      CREATE TABLE institutions (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          domain VARCHAR(255) NOT NULL UNIQUE
      );

      CREATE TABLE institution_credentials (
          id SERIAL PRIMARY KEY,
          email VARCHAR(255) NOT NULL UNIQUE,
          password_hash VARCHAR(255) NOT NULL,
          institution_id INT NOT NULL,
          FOREIGN KEY (institution_id) REFERENCES institutions(id)
      );

      CREATE TABLE users (
          id SERIAL PRIMARY KEY,
          pseudo_id VARCHAR(255) NOT NULL UNIQUE,
          hashed_email VARCHAR(255) NOT NULL,
          institution_id INT NOT NULL,
          FOREIGN KEY (institution_id) REFERENCES institutions(id)
      );
    `);
    console.log('Tables created successfully.');

    // Seed institutions
    for (const inst of institutions) {
      const institutionResult = await pool.query(
        'INSERT INTO institutions (name, domain) VALUES ($1, $2) RETURNING id',
        [inst.name, inst.domain]
      );
      const institutionId = institutionResult.rows[0].id;
      console.log(`Inserted institution: ${inst.name}`);

      // Seed dummy credentials for the institution
      for (let i = 1; i <= 5; i++) {
        const email = `student${i}@${inst.domain}`;
        const password = 'password123';
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);
        
        await pool.query(
          'INSERT INTO institution_credentials (email, password_hash, institution_id) VALUES ($1, $2, $3)',
          [email, passwordHash, institutionId]
        );
        console.log(`Inserted credential for ${email}`);
      }
    }

    console.log('Database initialization complete.');
  } catch (error) {
    console.error('Error initializing database:', error);
  } finally {
    await pool.end();
  }
};

initializeDatabase();
