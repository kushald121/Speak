import { Router } from 'express';
import type { 
  AssessmentResult, 
  CounselorMatch, 
  PriorityQueueEntry 
} from '../../shared/types/assessment';
import { calculatePriorityScore } from '../../shared/utils/assessment';

const router = Router();

// In-memory priority queue (in production, this would be a persistent store)
let priorityQueue: PriorityQueueEntry[] = [];

// Counselor availability (in production, this would be a persistent store with real-time updates)
const counselorAvailability = new Map<string, {
  availableSlots: string[];
  currentLoad: number;
  maxLoad: number;
  specialties: string[];
  languages: string[];
  modes: ('online' | 'in-person')[];
}>();

router.post('/assessment', (req, res) => {
  const assessment: AssessmentResult = req.body;
  
  // Calculate priority score
  const priorityScore = calculatePriorityScore(assessment);
  
  // Create queue entry
  const entry: PriorityQueueEntry = {
    studentId: req.headers['x-student-id'] as string || 'anonymous', // In production, use proper session management
    assessment,
    timestamp: new Date().toISOString(),
    priority: priorityScore,
    status: 'pending'
  };
  
  // Add to queue
  priorityQueue.push(entry);
  
  // Sort queue by priority
  priorityQueue.sort((a, b) => b.priority - a.priority);
  
  // Find matches
  const matches = findMatches(entry);
  
  res.json({ 
    success: true, 
    priority: priorityScore,
    matches,
    estimatedWaitTime: calculateWaitTime(priorityScore)
  });
});

function findMatches(entry: PriorityQueueEntry): CounselorMatch[] {
  const matches: CounselorMatch[] = [];
  
  for (const [counselorId, availability] of counselorAvailability.entries()) {
    // Skip if counselor is at max load
    if (availability.currentLoad >= availability.maxLoad) continue;
    
    // Calculate match score
    let matchScore = 0;
    
    // Language match
    if (availability.languages.includes(entry.assessment.preferences.language)) {
      matchScore += 30;
    }
    
    // Mode match
    if (entry.assessment.preferences.preferredMode === 'both' ||
        availability.modes.includes(entry.assessment.preferences.preferredMode)) {
      matchScore += 20;
    }
    
    // Specialty match
    if (entry.assessment.preferences.specialties) {
      const specialtyMatches = entry.assessment.preferences.specialties.filter(
        s => availability.specialties.includes(s)
      ).length;
      matchScore += specialtyMatches * 15;
    }
    
    // Load balancing factor
    const loadFactor = 1 - (availability.currentLoad / availability.maxLoad);
    matchScore *= loadFactor;
    
    // Add as potential match if score is above threshold
    if (matchScore > 30) {
      matches.push({
        counselorId,
        matchScore,
        availableSlots: availability.availableSlots,
        estimatedWaitTime: calculateWaitTime(entry.priority),
        specialties: availability.specialties,
        languages: availability.languages,
        modes: availability.modes
      });
    }
  }
  
  // Sort matches by score
  return matches.sort((a, b) => b.matchScore - a.matchScore);
}

function calculateWaitTime(priority: number): number {
  // Base wait time in minutes
  let waitTime = 60; // 1 hour default
  
  if (priority > 800) { // Crisis
    waitTime = 0; // Immediate
  } else if (priority > 600) { // Severe
    waitTime = 15;
  } else if (priority > 400) { // Moderate
    waitTime = 30;
  }
  
  // Adjust for queue length
  const queueAhead = priorityQueue.filter(e => e.priority > priority).length;
  waitTime += queueAhead * 5; // Add 5 minutes per person ahead in queue
  
  return waitTime;
}

export default router;