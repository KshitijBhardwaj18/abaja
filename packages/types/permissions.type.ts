import { PERMISSIONS } from '@repo/constants';

export type PermissionType = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
export type PermissionValueType = PermissionType['value'];
