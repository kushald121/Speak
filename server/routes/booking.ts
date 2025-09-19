
import { Router } from 'express';
import { Request, Response } from 'express';
import matchingService from '../services/matchingService';
import { AssessmentResult } from '@shared/types/assessment';
import pool from '../db';
import { useAuth } from '@/contexts/AuthContext'; // This is a client-side hook, can't be used here

const router = Router();

const findMatches = async (req: Request, res: Response) => {
    const assessmentResult = req.body.assessmentResult as AssessmentResult;

    if (!assessmentResult) {
        return res.status(400).json({ message: 'Assessment result is required.' });
    }

    try {
        const rankedCounselors = await matchingService.getMatchingCounselors(assessmentResult);

        // Return the top 3 matches
        const top3Matches = rankedCounselors.slice(0, 3);

        res.status(200).json({ matches: top3Matches });

    } catch (error) {
        console.error('Error finding counselor matches:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

const getAvailability = async (req: Request, res: Response) => {
    const { counselorId } = req.params;

    try {
        const { rows: availability } = await pool.query(
            'SELECT * FROM counselor_availability WHERE counselor_id = $1 AND is_booked = false AND start_time > NOW() ORDER BY start_time ASC',
            [counselorId]
        );

        res.status(200).json({ availability });

    } catch (error) {
        console.error('Error getting availability:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

const confirmBooking = async (req: Request, res: Response) => {
    const { userPseudoId, counselorId, availabilityId } = req.body;

    if (!userPseudoId || !counselorId || !availabilityId) {
        return res.status(400).json({ message: 'Missing required booking information.' });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 1. Get the availability slot
        const availabilityRes = await client.query(
            'SELECT * FROM counselor_availability WHERE id = $1 AND counselor_id = $2 FOR UPDATE',
            [availabilityId, counselorId]
        );

        const slot = availabilityRes.rows[0];

        if (!slot || slot.is_booked) {
            throw new Error('This time slot is no longer available.');
        }

        // 2. Mark the slot as booked
        await client.query('UPDATE counselor_availability SET is_booked = true WHERE id = $1', [availabilityId]);

        // 3. Create the booking record
        const bookingRes = await client.query(
            `INSERT INTO bookings (user_pseudo_id, counselor_id, availability_id, start_time, end_time)
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [userPseudoId, counselorId, availabilityId, slot.start_time, slot.end_time]
        );

        await client.query('COMMIT');

        res.status(201).json({ booking: bookingRes.rows[0] });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error confirming booking:', error);
        res.status(500).json({ message: error.message || 'Internal server error' });
    } finally {
        client.release();
    }
};

const getMyAppointments = async (req: Request, res: Response) => {
    const { userPseudoId } = req.query; // Passed as a query parameter

    if (!userPseudoId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
        const { rows: bookings } = await pool.query(
            `SELECT b.*, c.name as counselor_name 
             FROM bookings b
             JOIN counselors c ON b.counselor_id = c.id
             WHERE b.user_pseudo_id = $1 AND b.status = 'confirmed' AND b.start_time > NOW()
             ORDER BY b.start_time ASC`,
            [userPseudoId]
        );

        res.status(200).json({ bookings });

    } catch (error) {
        console.error('Error getting appointments:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

const cancelBooking = async (req: Request, res: Response) => {
    const { bookingId } = req.params;
    const { userPseudoId } = req.body;

    if (!userPseudoId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 1. Get the booking and lock the row
        const bookingRes = await client.query(
            'SELECT * FROM bookings WHERE id = $1 AND user_pseudo_id = $2 FOR UPDATE',
            [bookingId, userPseudoId]
        );

        const booking = bookingRes.rows[0];

        if (!booking) {
            throw new Error('Booking not found or you do not have permission to cancel it.');
        }

        // 2. Mark the booking as cancelled
        await client.query('UPDATE bookings SET status = \'cancelled\' WHERE id = $1', [bookingId]);

        // 3. Make the availability slot available again
        await client.query('UPDATE counselor_availability SET is_booked = false WHERE id = $1', [booking.availability_id]);

        await client.query('COMMIT');

        res.status(200).json({ message: 'Booking cancelled successfully.' });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error cancelling booking:', error);
        res.status(500).json({ message: error.message || 'Internal server error' });
    } finally {
        client.release();
    }
};

router.post('/find-matches', findMatches);
router.get('/availability/:counselorId', getAvailability);
router.post('/confirm', confirmBooking);
router.get('/my-appointments', getMyAppointments);
router.post('/cancel/:bookingId', cancelBooking);

export default router;
