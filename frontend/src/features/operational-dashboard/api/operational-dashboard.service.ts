import { apiClient, unwrapApiResponse } from '@/services/api-client';
import type {
  AdminDashboard,
  CoachDashboard,
} from '@/features/operational-dashboard/types/operational-dashboard.types';

export const operationalDashboardService = {
  getCoachDashboard: () => unwrapApiResponse<CoachDashboard>(apiClient.get('/dashboard/coach')),
  getAdminDashboard: () => unwrapApiResponse<AdminDashboard>(apiClient.get('/dashboard/admin')),
};
