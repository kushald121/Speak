import { Router } from 'express';
import type { CounselorAvailability } from '../../shared/types/assessment';
import { EventEmitter } from 'events';

const router = Router();

// Event emitter for real-time updates
const availabilityEmitter = new EventEmitter();

// In-memory store for counselor availability (in production, use Redis or similar)
const counselorAvailability = new Map<string, CounselorAvailability>();

router.post('/availability/:counselorId', (req, res) => {
  const { counselorId } = req.params;
  const availability: CounselorAvailability = req.body;
  
  counselorAvailability.set(counselorId, availability);
  
  // Emit update event
  availabilityEmitter.emit('availability-update', { counselorId, availability });
  
  res.json({ success: true });
});

router.get('/availability/:counselorId', (req, res) => {
  const { counselorId } = req.params;
  const availability = counselorAvailability.get(counselorId);
  
  if (!availability) {
    res.status(404).json({ error: 'Counselor not found' });
    return;
  }
  
  res.json(availability);
});

// SSE endpoint for real-time updates
router.get('/availability-stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  
  const sendUpdate = (data: any) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };
  
  // Send initial state
  const initialState = Array.from(counselorAvailability.entries()).reduce(
    (acc, [id, availability]) => ({ ...acc, [id]: availability }), 
    {}
  );
  sendUpdate({ type: 'initial', data: initialState });
  
  // Listen for updates
  availabilityEmitter.on('availability-update', sendUpdate);
  
  // Cleanup on client disconnect
  req.on('close', () => {
    availabilityEmitter.removeListener('availability-update', sendUpdate);
  });
});

// Update counselor load
router.post('/load/:counselorId', (req, res) => {
  const { counselorId } = req.params;
  const { currentLoad } = req.body;
  
  const availability = counselorAvailability.get(counselorId);
  if (!availability) {
    res.status(404).json({ error: 'Counselor not found' });
    return;
  }
  
  availability.currentLoad = currentLoad;
  counselorAvailability.set(counselorId, availability);
  
  // Emit update event
  availabilityEmitter.emit('availability-update', { counselorId, availability });
  
  res.json({ success: true });
});

// Bulk update available slots
router.post('/slots/:counselorId', (req, res) => {
  const { counselorId } = req.params;
  const { availableSlots } = req.body;
  
  const availability = counselorAvailability.get(counselorId);
  if (!availability) {
    res.status(404).json({ error: 'Counselor not found' });
    return;
  }
  
  availability.availableSlots = availableSlots;
  counselorAvailability.set(counselorId, availability);
  
  // Emit update event
  availabilityEmitter.emit('availability-update', { counselorId, availability });
  
  res.json({ success: true });
});

export default router;