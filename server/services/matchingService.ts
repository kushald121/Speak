
import pool from '../db';
import { AssessmentResult } from '@shared/types/assessment';

// This is a simplified matching algorithm for demonstration purposes.
// In a real-world scenario, this would be a more complex system
// potentially involving machine learning models.

const getMatchingCounselors = async (assessmentResult: AssessmentResult) => {
    const { riskLevel, phq9Score, gad7Score } = assessmentResult;

    // 1. Determine the primary concern based on scores
    let primaryConcern = 'general';
    if (phq9Score > gad7Score && phq9Score > 10) {
        primaryConcern = 'depression';
    } else if (gad7Score > phq9Score && gad7Score > 8) {
        primaryConcern = 'anxiety';
    }

    // 2. Fetch all available counselors
    const { rows: counselors } = await pool.query(
        `SELECT c.*, COUNT(ca.id) as availability_score
         FROM counselors c
         LEFT JOIN counselor_availability ca ON c.id = ca.counselor_id AND ca.is_booked = false AND ca.start_time > NOW()
         GROUP BY c.id`
    );

    // 3. Score and rank counselors
    const rankedCounselors = counselors.map(counselor => {
        let score = 0;

        // Specialization Match (40%)
        if (counselor.specializations.includes(primaryConcern)) {
            score += 40;
        } else if (counselor.specializations.includes('general')) {
            score += 20; // Generalists are a decent backup
        }

        // Availability Score (30%)
        // This is a simple score based on the number of available slots.
        // A more advanced system would consider the urgency and timing of the slots.
        const availabilityScore = Math.min(counselor.availability_score * 5, 30); // Cap at 30
        score += availabilityScore;

        // Workload Balance (20%) - Not implemented in this simplified version
        // In a real system, you would track each counselor's active sessions.
        score += 20; // Assuming all have a balanced workload for now

        // Success Rate (10%) - Not implemented
        score += 10; // Assuming all have a good success rate

        return { ...counselor, score };
    });

    // 4. Sort by score in descending order
    rankedCounselors.sort((a, b) => b.score - a.score);

    return rankedCounselors;
};

export default { getMatchingCounselors };
