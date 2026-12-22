import { apiClient } from '$api/client';

export type DevicePlatform = 'ios' | 'android';

export type DeviceRegistration = {
  token: string;
  platform: DevicePlatform;
};

export const devicesApi = {
  register: (device: DeviceRegistration) =>
    apiClient.post<void>('/devices', device),
  remove: (device: Pick<DeviceRegistration, 'token' | 'platform'>) =>
    apiClient.request<void>('/devices', {
      method: 'DELETE',
      body: device,
    }),
};
