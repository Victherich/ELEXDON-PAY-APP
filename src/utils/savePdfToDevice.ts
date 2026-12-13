import { Platform } from 'react-native';
// Expo SDK 54+: 'expo-file-system/legacy'. On SDK 53 or older, use 'expo-file-system'.
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

/**
 * Saves a generated PDF onto the phone.
 *
 * Android: opens the folder picker once so the user can pick where to save
 *          (e.g. Downloads or a new folder) and writes the PDF there directly.
 * iOS:     opens the share sheet -> "Save to Files".
 *
 * Returns a short message describing what happened.
 */
export const savePdfToDevice = async (
  tempUri: string,
  fileName: string,
  pdfBase64?: string
): Promise<string> => {
  const baseName = fileName.replace(/\.pdf$/i, '').replace(/[^a-zA-Z0-9_-]/g, '_');

  // 1. Put the PDF in the app's own storage.
  //    Prefer the base64 returned by expo-print (no reading from the print
  //    cache, which is what fails with "isn't readable").
  const finalUri = `${FileSystem.documentDirectory}${baseName}.pdf`;
  await FileSystem.deleteAsync(finalUri, { idempotent: true });
  if (pdfBase64) {
    await FileSystem.writeAsStringAsync(finalUri, pdfBase64, {
      encoding: FileSystem.EncodingType.Base64,
    });
  } else {
    await FileSystem.copyAsync({ from: tempUri, to: finalUri });
  }

  // 2. Android: write straight into a folder the user picks.
  if (Platform.OS === 'android') {
    try {
      const SAF = FileSystem.StorageAccessFramework;
      const permission = await SAF.requestDirectoryPermissionsAsync(
        SAF.getUriForDirectoryInRoot('Download')
      );

      if (permission.granted) {
        const base64 =
          pdfBase64 ??
          (await FileSystem.readAsStringAsync(finalUri, {
            encoding: FileSystem.EncodingType.Base64,
          }));
        const destUri = await SAF.createFileAsync(
          permission.directoryUri,
          baseName,
          'application/pdf'
        );
        await FileSystem.writeAsStringAsync(destUri, base64, {
          encoding: FileSystem.EncodingType.Base64,
        });
        return `${baseName}.pdf has been saved to your phone.`;
      }
    } catch {
      // fall through to the share sheet below
    }
  }

  // 3. iOS (and Android fallback): share sheet -> "Save to Files" / Drive / etc.
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(finalUri, {
      mimeType: 'application/pdf',
      dialogTitle: `Save ${baseName}.pdf`,
      UTI: 'com.adobe.pdf',
    });
    return `${baseName}.pdf is ready. Choose "Save to Files" (or your preferred app) to keep it.`;
  }

  throw new Error('Unable to save the PDF on this device.');
};