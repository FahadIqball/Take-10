import { PermissionsAndroid, Platform, Rationale } from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

export class CallPermissionManager {
  static async requestCallPermissions(): Promise<boolean> {
    if (Platform.OS !== 'android') return true;

    const apiLevel = Platform.Version as number;

    const permissions = [
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      PermissionsAndroid.PERMISSIONS.CAMERA,
    ];

    // Android 13+ (API 33)
    if (apiLevel >= 33) {
      permissions.push(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
    }

    // Android 14+ (API 34)
    if (apiLevel >= 34) {
      // These are usually granted automatically if declared in manifest, 
      // but some specific types might need checks.
    }

    try {
      const results = await PermissionsAndroid.requestMultiple(permissions);
      
      const allGranted = Object.values(results).every(
        (result) => result === PermissionsAndroid.RESULTS.GRANTED
      );

      if (!allGranted) {
        console.warn('One or more permissions were denied');
      }

      return allGranted;
    } catch (err) {
      console.error('Permission request error:', err);
      return false;
    }
  }

  static async checkBluetoothPermissions(): Promise<boolean> {
    if (Platform.OS !== 'android' || (Platform.Version as number) < 31) return true;
    
    const result = await check(PERMISSIONS.ANDROID.BLUETOOTH_CONNECT);
    if (result !== RESULTS.GRANTED) {
      const status = await request(PERMISSIONS.ANDROID.BLUETOOTH_CONNECT);
      return status === RESULTS.GRANTED;
    }
    return true;
  }
}
