import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { passportApi } from './index';
import type { CheckInPayload } from './types';

export const passportKeys = {
  me: ['passport', 'me'] as const,
};

export const usePassport = () =>
  useQuery({
    queryKey: passportKeys.me,
    queryFn: () => passportApi.me(),
  });

export const useCheckIn = (eventId: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: CheckInPayload) =>
      passportApi.checkIn(eventId, payload),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: passportKeys.me });
      // The event page shows "Checked in", the profile the new counts.
      void client.invalidateQueries({
        queryKey: ['explore', 'announcements', 'detail', eventId],
      });
      void client.invalidateQueries({ queryKey: ['profile', 'detail'] });
    },
  });
};
