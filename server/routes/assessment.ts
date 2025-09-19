
import { Router } from 'express';
import { Request, Response } from 'express';
import pool from '../db';
import {
    calculatePHQ9Score,
    calculateGAD7Score,
    calculateCombinedRiskLevel
} from '@shared/utils/assessment';
import { AssessmentSubmission } from '@shared/types/assessment';

const router = Router();

const handleSubmitAssessment = async (req: Request, res: Response) => {
    const { phq9Answers, gad7Answers, freeText, userPseudoId } = req.body as AssessmentSubmission;

    if (!userPseudoId) {
        return res.status(400).json({ message: 'userPseudoId is required.' });
    }

    // 1. Calculate scores
    const phq9Score = calculatePHQ9Score(phq9Answers);
    const gad7Score = calculateGAD7Score(gad7Answers);
    const combinedScore = phq9Score + gad7Score;

    // 2. Determine risk level
    const riskLevel = calculateCombinedRiskLevel(combinedScore);

    // 3. Store in the database
    try {
        const result = await pool.query(
            `INSERT INTO assessments 
                (user_pseudo_id, phq9_score, gad7_score, combined_score, risk_level, phq9_answers, gad7_answers, free_text)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING *`,
            [
                userPseudoId,
                phq9Score,
                gad7Score,
                combinedScore,
                riskLevel,
                JSON.stringify(phq9Answers),
                JSON.stringify(gad7Answers),
                freeText
            ]
        );

        const newAssessment = result.rows[0];

        // 4. Return the result to the client
        res.status(201).json({
            assessmentId: newAssessment.id,
            phq9Score,
            gad7Score,
            combinedScore,
            riskLevel
        });

    } catch (error) {
        console.error('Error submitting assessment:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

router.post('/', handleSubmitAssessment);

export default router;
