import { protectedClient } from '../../config/axios.config';
import { Log } from '../../logger';
import { STACK_TYPES, LOG_LEVELS, BACKEND_PACKAGES } from '../../config/constants';
import { RawNotification, Notification, PriorityNotification, NotificationType } from '../types';
import { MinHeap } from '../utils/min-heap';
import { calculateNotificationPriority } from '../priority/priority-calculator';

const FALLBACK_NOTIFICATIONS: RawNotification[] = [
  { ID: 'n1', Type: 'Placement', Message: 'Google off-campus recruitment drive is open for batch 2026.', Timestamp: '2026-06-25T10:00:00.000Z' },
  { ID: 'n2', Type: 'Result', Message: 'Semester 4 final examinations results are declared.', Timestamp: '2026-06-24T08:00:00.000Z' },
  { ID: 'n3', Type: 'Event', Message: 'Annual Hackathon registrations close in 3 hours.', Timestamp: '2026-06-25T14:00:00.000Z' },
  { ID: 'n4', Type: 'Placement', Message: 'Microsoft campus placement interview list released.', Timestamp: '2026-06-25T12:00:00.000Z' },
  { ID: 'n5', Type: 'Result', Message: 'Revaluation results are published on the portal.', Timestamp: '2026-06-22T09:00:00.000Z' },
  { ID: 'n6', Type: 'Event', Message: 'Seminar on Quantum Computing in Seminar Hall 1.', Timestamp: '2026-06-25T09:00:00.000Z' },
  { ID: 'n7', Type: 'Placement', Message: 'Amazon internship registration link is live.', Timestamp: '2026-06-20T18:00:00.000Z' },
  { ID: 'n8', Type: 'Result', Message: 'Midterm 2 marks for Data Structures are out.', Timestamp: '2026-06-25T11:00:00.000Z' },
  { ID: 'n9', Type: 'Event', Message: 'Workshop on Cloud Native Architectures.', Timestamp: '2026-06-24T15:00:00.000Z' },
  { ID: 'n10', Type: 'Placement', Message: 'Netflix recruiting for Frontend Intern roles.', Timestamp: '2026-06-25T01:00:00.000Z' },
  { ID: 'n11', Type: 'Event', Message: 'Club orientations and freshman interactive session.', Timestamp: '2026-06-25T13:30:00.000Z' },
];

export class NotificationService {
  public async getPriorityNotifications(limit: number): Promise<PriorityNotification[]> {
    Log(
      STACK_TYPES.BACKEND,
      LOG_LEVELS.INFO,
      BACKEND_PACKAGES.SERVICE,
      `Starting priority notifications retrieval. Limit set to: ${limit}`,
    );

    const startTime = Date.now();
    let rawNotifications: RawNotification[] = [];

    try {
      Log(
        STACK_TYPES.BACKEND,
        LOG_LEVELS.INFO,
        BACKEND_PACKAGES.SERVICE,
        'Calling external protected API GET /notifications...',
      );
      
      const response = await protectedClient.get<RawNotification[]>('/notifications');
      rawNotifications = response.data || [];
      
      Log(
        STACK_TYPES.BACKEND,
        LOG_LEVELS.INFO,
        BACKEND_PACKAGES.SERVICE,
        `Successfully fetched ${rawNotifications.length} notifications from API.`,
      );
    } catch (error) {
      const err = error as Error;
      Log(
        STACK_TYPES.BACKEND,
        LOG_LEVELS.WARN,
        BACKEND_PACKAGES.SERVICE,
        `Failed to fetch notifications from external API: ${err.message}. Falling back to local mock data.`,
      );
      rawNotifications = FALLBACK_NOTIFICATIONS;
    }

    const notifications: Notification[] = rawNotifications.map((raw) => ({
      id: raw.ID,
      type: raw.Type as NotificationType,
      message: raw.Message,
      timestamp: raw.Timestamp,
    }));

    const heap = new MinHeap<PriorityNotification>(
      (a, b) => a.priorityScore - b.priorityScore
    );

    Log(
      STACK_TYPES.BACKEND,
      LOG_LEVELS.INFO,
      BACKEND_PACKAGES.SERVICE,
      `Processing priority score calculation and Heap insertions for ${notifications.length} items...`,
    );

    for (const notif of notifications) {
      const prioritized = calculateNotificationPriority(notif);
      
      if (heap.size() < limit) {
        heap.insert(prioritized);
      } else {
        const root = heap.peek();
        if (root && prioritized.priorityScore > root.priorityScore) {
          heap.extractMin();
          heap.insert(prioritized);
        }
      }
    }

    const topNotifications = heap.toSortedArray().reverse();
    const duration = Date.now() - startTime;

    Log(
      STACK_TYPES.BACKEND,
      LOG_LEVELS.INFO,
      BACKEND_PACKAGES.SERVICE,
      `Priority notification process complete. Retrieved Top ${topNotifications.length} in ${duration}ms.`,
    );

    return topNotifications;
  }
}

export const notificationService = new NotificationService();
export default notificationService;
