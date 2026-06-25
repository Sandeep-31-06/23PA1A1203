import { Router } from 'express';
import { scheduleController } from '../controllers/schedule.controller';

const router = Router();

// Define route for maintenance schedule
router.get('/schedule', scheduleController.getSchedule.bind(scheduleController));

export default router;
