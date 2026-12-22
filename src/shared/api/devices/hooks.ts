import { useMutation } from '@tanstack/react-query';
import { devicesApi } from './index';

export const useRegisterDevice = () =>
  useMutation({ mutationFn: devicesApi.register });

export const useRemoveDevice = () =>
  useMutation({ mutationFn: devicesApi.remove });
