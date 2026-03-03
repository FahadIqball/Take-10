import { launchImageLibrary, ImagePickerResponse, Asset } from 'react-native-image-picker';
import * as DocumentPicker from '@react-native-documents/picker';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { PermissionsAndroid, Platform } from 'react-native';
import { CLOUDINARY_CONFIG } from '../config/cloudinary';

export interface PickedFile {
  uri: string;
  type: string;
  fileName: string;
  resourceType: 'image' | 'video' | 'raw';
}

class MediaService {
  /**
   * Opens the device gallery for both images and videos.
   */
  async pickMedia(): Promise<PickedFile | null> {
    return new Promise((resolve) => {
      launchImageLibrary(
        {
          mediaType: 'mixed',
          quality: 0.8,
          selectionLimit: 1,
          includeBase64: false,
        },
        (response: ImagePickerResponse) => {
          if (response.didCancel || response.errorCode || !response.assets?.length) {
            resolve(null);
            return;
          }

          const asset: Asset = response.assets[0];
          const isVideo = asset.type?.startsWith('video/') || asset.duration !== undefined;
          
          resolve({
            uri: asset.uri || '',
            type: asset.type || (isVideo ? 'video/mp4' : 'image/jpeg'),
            fileName: asset.fileName || `${isVideo ? 'video' : 'photo'}_${Date.now()}.${isVideo ? 'mp4' : 'jpg'}`,
            resourceType: isVideo ? 'video' : 'image'
          });
        }
      );
    });
  }

  /**
   * Opens the device image gallery for photos.
   */
  async pickImage(): Promise<PickedFile | null> {
    return this.pickMedia(); // Leverage mixed picker for generic 'pickImage' calls to be more inclusive
  }

  /**
   * Opens the device gallery for videos.
   */
  async pickVideo(): Promise<PickedFile | null> {
    return new Promise((resolve) => {
      launchImageLibrary(
        {
          mediaType: 'video',
          quality: 0.8,
        },
        (response: ImagePickerResponse) => {
          if (response.didCancel || response.errorCode || !response.assets?.length) {
            resolve(null);
            return;
          }

          const asset: Asset = response.assets[0];
          resolve({
            uri: asset.uri || '',
            type: asset.type || 'video/mp4',
            fileName: asset.fileName || `video_${Date.now()}.mp4`,
            resourceType: 'video'
          });
        }
      );
    });
  }

  /**
   * Opens device document picker for any file type.
   */
  async pickDocument(): Promise<PickedFile | null> {
    try {
      const res = await DocumentPicker.pick({
        type: [DocumentPicker.types.allFiles],
      });
      const file = res[0];
      return {
        uri: file.uri,
        type: file.type || 'application/octet-stream',
        fileName: file.name || `file_${Date.now()}`,
        resourceType: 'raw'
      };
    } catch (err) {
      if (DocumentPicker.isErrorWithCode(err) && err.code === DocumentPicker.errorCodes.OPERATION_CANCELED) {
        return null;
      }
      throw err;
    }
  }

  /**
   * Uploads a local file URI to Cloudinary.
   */
  async uploadFile(localUri: string, fileName: string, mimeType: string, resourceType: 'image' | 'video' | 'raw'): Promise<string> {
    const { cloudName, uploadPreset, folder } = CLOUDINARY_CONFIG;

    // Normalize path for ReactNativeBlobUtil (it needs the real path without file://)
    const cleanPath = localUri.replace('file://', '');
    
    console.log(`[MediaService] Uploading via BlobUtil from:`, cleanPath);

    try {
      // We use 'auto' as the resource type to let Cloudinary decide based on the file content
      const res = await ReactNativeBlobUtil.fetch(
        'POST',
        `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
        {
          'Content-Type': 'multipart/form-data',
        },
        [
          { 
            name: 'file', 
            filename: fileName, 
            type: mimeType, 
            data: ReactNativeBlobUtil.wrap(cleanPath) 
          },
          { name: 'upload_preset', data: uploadPreset },
          { name: 'folder', data: folder },
        ]
      );

      const status = res.info().status;
      const data = JSON.parse(res.data);

      if (status >= 200 && status < 300) {
        return data.secure_url;
      } else {
        throw new Error(data.error?.message || `Upload failed with status ${status}`);
      }
    } catch (err) {
      console.error('[MediaService] ReactNativeBlobUtil Error:', err);
      throw err;
    }
  }

  /**
   * Saves an image or video to the device library.
   */
  async saveToLibrary(url: string, type: 'image' | 'video'): Promise<void> {
    if (Platform.OS === 'android') {
      const hasPermission = await this.requestStoragePermission();
      if (!hasPermission) throw new Error('Storage permission denied');
    }

    try {
      const res = await ReactNativeBlobUtil.config({
        fileCache: true,
        appendExt: type === 'image' ? 'jpg' : 'mp4',
      }).fetch('GET', url);
      
      const filePath = res.path();
      await CameraRoll.saveAsset(filePath, { type: type === 'image' ? 'photo' : 'video' });
      // Clean up temp file
      await ReactNativeBlobUtil.fs.unlink(filePath);
    } catch (err) {
      console.error('Failed to save media:', err);
      throw new Error('Failed to save to gallery');
    }
  }

  /**
   * Downloads a file to the Downloads folder (Android only for now).
   */
  async downloadFile(url: string, fileName: string): Promise<void> {
    if (Platform.OS === 'android') {
      const hasPermission = await this.requestStoragePermission();
      if (!hasPermission) throw new Error('Storage permission denied');
    }

    try {
      const { dirs } = ReactNativeBlobUtil.fs;
      await ReactNativeBlobUtil.config({
        addAndroidDownloads: {
          useDownloadManager: true,
          notification: true,
          path: `${dirs.DownloadDir}/${fileName}`,
          description: 'Downloading file...',
        },
      }).fetch('GET', url);
    } catch (err) {
      console.error('Failed to download file:', err);
      throw new Error('Failed to download file');
    }
  }

  private async requestStoragePermission(): Promise<boolean> {
    if (Platform.OS !== 'android') return true;
    
    const version = Number(Platform.Version);
    
    // On Android 13+ (API 33+), the WRITE_EXTERNAL_STORAGE permission is deprecated 
    // and doesn't grant access. For saving to the gallery via MediaStore (CameraRoll), 
    // no permission is strictly required on modern Android.
    if (version >= 33) {
      return true;
    }

    // For older Android versions, we still need the generic write permission
    try {
      const isAlreadyGranted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE);
      if (isAlreadyGranted) return true;

      // Small delay to ensure activity is ready if this was called immediately on screen mount
      await new Promise(resolve => setTimeout(() => resolve(true), 100));

      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: 'Storage Permission',
          message: 'TakeSio needs access to your storage to save media.',
          buttonPositive: 'OK',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn('[MediaService] Error requesting storage permission:', err);
      return false;
    }
  }

  async requestAudioPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') return true;
    
    try {
        const isAlreadyGranted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
        if (isAlreadyGranted) return true;

        // Small delay to ensure activity is ready if this was called immediately on screen mount
        await new Promise(resolve => setTimeout(() => resolve(true), 100));

        const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
            {
                title: 'Microphone Permission',
                message: 'TakeSio needs access to your microphone to record voice notes.',
                buttonPositive: 'OK',
            }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
        console.warn('[MediaService] Error requesting audio permission:', err);
        return false;
    }
  }

  /**
   * Legacy wrapper for pickAndUpload (backward compatibility)
   */
  async pickAndUpload(): Promise<string | null> {
    const picked = await this.pickImage();
    if (!picked) return null;
    return this.uploadFile(picked.uri, picked.fileName, picked.type, picked.resourceType);
  }
}

export const mediaService = new MediaService();
