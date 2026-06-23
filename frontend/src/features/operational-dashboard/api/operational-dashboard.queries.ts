import { useQuery } from '@tanstack/react-query';
import { operationalDashboardService } from '@/features/operational-dashboard/api/operational-dashboard.service';

export const operationalDashboardQueryKeys = {
  coach: ['operational-dashboard', 'coach'] as const,
  admin: ['operational-dashboard', 'admin'] as const,
};

export function useCoachDashboardQuery(enabled: boolean) {
  return useQuery({
    queryKey: operationalDashboardQueryKeys.coach,
    queryFn: operationalDashboardService.getCoachDashboard,
    enabled,
    retry: false,
  });
}

export function useAdminDashboardQuery(enabled: boolean) {
  return useQuery({
    queryKey: operationalDashboardQueryKeys.admin,
    queryFn: operationalDashboardService.getAdminDashboard,
    enabled,
    retry: false,
  });
}
