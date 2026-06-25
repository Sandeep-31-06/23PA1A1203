import { Router } from 'express';
import { notificationController } from '../controller/notification.controller';

const router = Router();

router.get('/priority-notifications', notificationController.getPriorityNotifications.bind(notificationController));

export default router;
