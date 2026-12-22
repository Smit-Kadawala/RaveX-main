// No native Firebase app in Jest: push support reports itself as disabled.
export const getApps = () => [];
export const getApp = jest.fn();
