// import { Platform } from 'react-native';
// import * as Print from 'expo-print';
// import * as Sharing from 'expo-sharing';
// import * as FileSystem from 'expo-file-system';
// import { Asset } from 'expo-asset';

// export type BvnSlipVariant = 'slip' | 'card';

// type RectMm = [number, number, number, number]; // [x, y, width, height] in mm
// type PointMm = [number, number]; // [x, y] in mm
// type SizeMm = [number, number]; // [width, height] in mm

// type BvnTemplateConfig = {
//   moduleId: number;
//   mimeType: 'image/jpeg' | 'image/png';
//   bg: RectMm;
//   surname: PointMm;
//   firstname: PointMm;
//   middlename: PointMm;
//   gender: PointMm;
//   residentialAddress: PointMm;
//   bvn: PointMm;
//   photo: PointMm;
//   photoSize: SizeMm;
//   dateOfBirth: PointMm;
//   phoneNumber1: PointMm;
//   issuedDate: PointMm;
//   verification: PointMm;
// };

// const MM_TO_PX = 3.7795275591;
// const mm = (val: number): string => `${(val * MM_TO_PX).toFixed(2)}px`;

// const TEMPLATES: Record<BvnSlipVariant, BvnTemplateConfig> = {
//   slip: {
//     moduleId: require('../assets/images/bvn_slip.jpg'),
//     mimeType: 'image/jpeg',
//     bg: [0, 0, 210, 290],
//     surname: [60, 114],
//     firstname: [60, 93],
//     middlename: [60, 103],
//     gender: [60, 124],
//     residentialAddress: [1000, 1000],
//     bvn: [72, 71.6],
//     photo: [15, 155],
//     photoSize: [70, 90],
//     dateOfBirth: [60, 134],
//     phoneNumber1: [60, 145],
//     issuedDate: [120, 23.5],
//     verification: [55, 23.5],
//   },
//   card: {
//     moduleId: require('../assets/images/bvn_card.png'),
//     mimeType: 'image/png',
//     bg: [20, 20, 160, 120],
//     surname: [100, 77.5],
//     firstname: [100, 84.5],
//     middlename: [100, 79],
//     gender: [113, 92],
//     residentialAddress: [1000, 1000],
//     bvn: [69.5, 121],
//     photo: [35, 60],
//     photoSize: [28, 36],
//     dateOfBirth: [76, 92],
//     phoneNumber1: [1000, 1000],
//     issuedDate: [145, 101.5],
//     verification: [1000, 1000],
//   },
// };

// const normalizeVariant = (rawSlipType?: string): BvnSlipVariant => {
//   const cleaned = String(rawSlipType ?? '')
//     .toLowerCase()
//     .trim();
//   if (cleaned === 'card' || cleaned.includes('card')) {
//     return 'card';
//   }
//   return 'slip';
// };

// const extractBvnRecord = (profileData: any): Record<string, any> => {
//   if (!profileData || typeof profileData !== 'object') return {};
//   if (profileData.profile?.data?.data && typeof profileData.profile.data.data === 'object') {
//     return profileData.profile.data.data;
//   }
//   if (profileData.profile?.data && typeof profileData.profile.data === 'object') {
//     return profileData.profile.data;
//   }
//   if (profileData.data?.data && typeof profileData.data.data === 'object') {
//     return profileData.data.data;
//   }
//   if (profileData.data && typeof profileData.data === 'object') {
//     return profileData.data;
//   }
//   if (profileData.profile && typeof profileData.profile === 'object') {
//     return profileData.profile;
//   }
//   return profileData;
// };

// const toPhotoDataUri = (photo?: unknown): string => {
//   if (!photo) return '';
//   const cleaned = String(photo).replace(/\s+/g, '').trim();
//   if (!cleaned) return '';
//   if (
//     cleaned.startsWith('data:image') ||
//     cleaned.startsWith('http://') ||
//     cleaned.startsWith('https://') ||
//     cleaned.startsWith('file://')
//   ) {
//     return String(photo).trim();
//   }
//   return `data:image/jpeg;base64,${cleaned}`;
// };

// const resolveTemplateDataUri = async (
//   config: BvnTemplateConfig
// ): Promise<string> => {
//   const asset = Asset.fromModule(config.moduleId);
//   await asset.downloadAsync();
//   const localUri = asset.localUri || asset.uri;

//   if (Platform.OS !== 'web' && localUri) {
//     try {
//       const base64 = await FileSystem.readAsStringAsync(localUri, {
//         encoding: FileSystem.EncodingType.Base64,
//       });
//       if (base64) {
//         return `data:${config.mimeType};base64,${base64}`;
//       }
//     } catch {
//       // Fallback to URI if direct file read is not available
//     }
//   }

//   return localUri;
// };

// const escapeHtml = (value: unknown): string =>
//   String(value ?? '')
//     .replace(/&/g, '&amp;')
//     .replace(/</g, '&lt;')
//     .replace(/>/g, '&gt;')
//     .replace(/"/g, '&quot;');

// const formatSpacedBvn = (rawBvn: string): string => {
//   const clean = rawBvn.replace(/\s+/g, '');
//   const part1 = clean.slice(0, 4);
//   const part2 = clean.slice(4, 7);
//   const part3 = clean.slice(7, 11);
//   return [part1, part2, part3]
//     .filter(Boolean)
//     .map((part) => part.split('').join(' '))
//     .join('&nbsp;&nbsp;&nbsp;');
// };

// const buildBvnSlipHtml = (
//   type: BvnSlipVariant,
//   config: BvnTemplateConfig,
//   data: Record<string, any>,
//   templateSrc: string
// ): string => {
//   const [bgX, bgY, bgW, bgH] = config.bg;
//   const [photoX, photoY] = config.photo;
//   const [photoW, photoH] = config.photoSize;

//   const rawPhoto = data.base64Image || data.photo || data.photograph || data.image;
//   const photoUri = toPhotoDataUri(rawPhoto);
//   const photoHtml = photoUri
//     ? `<img src="${escapeHtml(photoUri)}" style="position:absolute;left:${mm(photoX)};top:${mm(photoY)};width:${mm(photoW)};height:${mm(photoH)};object-fit:cover;" alt="BVN Photo" />`
//     : '';

//   const surname = escapeHtml(data.lastName ?? '');
//   const firstName = String(data.firstName ?? '').trim();
//   const middleName = String(data.middleName ?? '').trim();
//   const combinedNames = escapeHtml(
//     [firstName, middleName].filter(Boolean).join(' ')
//   );
//   const gender = escapeHtml(String(data.gender ?? '').toUpperCase());
//   const addressText = escapeHtml(
//     data.residentialAddress || data.residence_address || ''
//   );
//   const dob = escapeHtml(data.dateOfBirth ?? '');
//   const phone = escapeHtml(data.phoneNumber1 || data.phone || data.mobile || '');
//   const rawBvn = String(data.bvn ?? '').trim();
//   const safeBvn = escapeHtml(rawBvn);

//   const isValidCoord = (pt?: PointMm) =>
//     Array.isArray(pt) && pt[0] !== 1000 && pt[1] !== 1000;

//   const nameBlocks =
//     type === 'card'
//       ? `
//         ${
//           isValidCoord(config.surname) && data.lastName
//             ? `<div style="position:absolute;left:${mm(config.surname[0])};top:${mm(config.surname[1])};transform:translateX(-50%);font-size:13px;font-weight:700;color:#0f172a;white-space:nowrap;">${surname}</div>`
//             : ''
//         }
//         ${
//           isValidCoord(config.firstname) && combinedNames
//             ? `<div style="position:absolute;left:${mm(config.firstname[0])};top:${mm(config.firstname[1])};transform:translateX(-50%);font-size:13px;font-weight:700;color:#0f172a;white-space:nowrap;">${combinedNames}</div>`
//             : ''
//         }
//       `
//       : `
//         ${
//           isValidCoord(config.surname) && data.lastName
//             ? `<div style="position:absolute;left:${mm(config.surname[0])};top:${mm(config.surname[1])};font-size:13px;font-weight:700;color:#0f172a;">${surname}</div>`
//             : ''
//         }
//         ${
//           isValidCoord(config.firstname) && data.firstName
//             ? `<div style="position:absolute;left:${mm(config.firstname[0])};top:${mm(config.firstname[1])};font-size:13px;font-weight:700;color:#0f172a;">${escapeHtml(data.firstName)}</div>`
//             : ''
//         }
//         ${
//           isValidCoord(config.middlename) && data.middleName
//             ? `<div style="position:absolute;left:${mm(config.middlename[0])};top:${mm(config.middlename[1])};font-size:13px;font-weight:700;color:#0f172a;">${escapeHtml(data.middleName)}</div>`
//             : ''
//         }
//       `;

//   const bvnBlock = isValidCoord(config.bvn)
//     ? type === 'card'
//       ? `<div style="position:absolute;left:${mm(config.bvn[0])};top:${mm(config.bvn[1])};font-size:24px;font-weight:800;color:#000000;white-space:nowrap;">${formatSpacedBvn(rawBvn)}</div>`
//       : `<div style="position:absolute;left:${mm(config.bvn[0])};top:${mm(config.bvn[1])};font-size:13px;font-weight:700;color:#0f172a;white-space:nowrap;">${safeBvn}</div>`
//     : '';

//   const issuedDateText =
//     type === 'card'
//       ? escapeHtml(new Date().toLocaleDateString())
//       : escapeHtml(new Date().toLocaleString());

//   const issuedDateBlock = isValidCoord(config.issuedDate)
//     ? `<div style="position:absolute;left:${mm(config.issuedDate[0])};top:${mm(config.issuedDate[1])};font-size:${type === 'card' ? '11px' : '12px'};font-weight:700;color:#0f172a;white-space:nowrap;">${issuedDateText}</div>`
//     : '';

//   const verificationBlock = isValidCoord(config.verification)
//     ? `<div style="position:absolute;left:${mm(config.verification[0])};top:${mm(config.verification[1])};font-size:12px;font-weight:400;color:#0f172a;white-space:nowrap;">Verification</div>`
//     : '';

//   return `
//     <!DOCTYPE html>
//     <html>
//       <head>
//         <meta charset="utf-8" />
//         <style>
//           @page { size: A4 portrait; margin: 0; }
//           body {
//             margin: 0;
//             padding: 0;
//             width: ${mm(210)};
//             height: ${mm(297)};
//             position: relative;
//             font-family: Arial, Helvetica, sans-serif;
//             background: #ffffff;
//           }
//           .canvas {
//             position: relative;
//             width: ${mm(210)};
//             height: ${mm(297)};
//             overflow: hidden;
//           }
//         </style>
//       </head>
//       <body>
//         <div class="canvas">
//           <img
//             src="${escapeHtml(templateSrc)}"
//             style="position:absolute;left:${mm(bgX)};top:${mm(bgY)};width:${mm(bgW)};height:${mm(bgH)};object-fit:fill;"
//             alt="BVN Template"
//           />
//           ${photoHtml}
//           ${nameBlocks}
//           ${
//             isValidCoord(config.gender) && data.gender
//               ? `<div style="position:absolute;left:${mm(config.gender[0])};top:${mm(config.gender[1])};font-size:13px;font-weight:700;color:#0f172a;">${gender}</div>`
//               : ''
//           }
//           ${
//             isValidCoord(config.residentialAddress) && addressText
//               ? `<div style="position:absolute;left:${mm(config.residentialAddress[0])};top:${mm(config.residentialAddress[1])};width:${mm(35)};font-size:12px;font-weight:700;color:#0f172a;line-height:1.25;">${addressText}</div>`
//               : ''
//           }
//           ${
//             isValidCoord(config.dateOfBirth) && data.dateOfBirth
//               ? `<div style="position:absolute;left:${mm(config.dateOfBirth[0])};top:${mm(config.dateOfBirth[1])};font-size:13px;font-weight:700;color:#0f172a;">${dob}</div>`
//               : ''
//           }
//           ${
//             isValidCoord(config.phoneNumber1) && phone
//               ? `<div style="position:absolute;left:${mm(config.phoneNumber1[0])};top:${mm(config.phoneNumber1[1])};font-size:13px;font-weight:700;color:#0f172a;">${phone}</div>`
//               : ''
//           }
//           ${bvnBlock}
//           ${issuedDateBlock}
//           ${verificationBlock}
//         </div>
//       </body>
//     </html>
//   `;
// };

// export const generateSlip = async (
//   profileData: any,
//   type?: string
// ): Promise<void> => {
//   const variant = normalizeVariant(type);
//   const config = TEMPLATES[variant] || TEMPLATES.slip;
//   const data = extractBvnRecord(profileData);
//   const templateSrc = await resolveTemplateDataUri(config);
//   const html = buildBvnSlipHtml(variant, config, data, templateSrc);

//   if (Platform.OS === 'web') {
//     await Print.printAsync({ html });
//     return;
//   }

//   const { uri } = await Print.printToFileAsync({ html });
//   const canShare = await Sharing.isAvailableAsync();

//   if (canShare) {
//     await Sharing.shareAsync(uri, {
//       mimeType: 'application/pdf',
//       dialogTitle: `Download BVN_${variant}.pdf`,
//       UTI: 'com.adobe.pdf',
//     });
//   } else {
//     await Print.printAsync({ uri });
//   }
// };

// export const downloadSlip2 = async (
//   slipType?: string,
//   profile?: any
// ): Promise<void> => {
//   await generateSlip(profile, slipType || 'slip');
// };






// import { Platform } from 'react-native';
// import * as Print from 'expo-print';
// import * as Sharing from 'expo-sharing';
// // If you are on Expo SDK 54+, change this to: 'expo-file-system/legacy'
// import * as FileSystem from 'expo-file-system';
// import { Asset } from 'expo-asset';

// export type BvnSlipVariant = 'slip' | 'card';

// type RectMm = [number, number, number, number]; // [x, y, width, height] in mm
// type PointMm = [number, number]; // [x, y] in mm
// type SizeMm = [number, number]; // [width, height] in mm

// type BvnTemplateConfig = {
//   moduleId: number;
//   mimeType: 'image/jpeg' | 'image/png';
//   bg: RectMm;
//   surname: PointMm;
//   firstname: PointMm;
//   middlename: PointMm;
//   gender: PointMm;
//   residentialAddress: PointMm;
//   bvn: PointMm;
//   photo: PointMm;
//   photoSize: SizeMm;
//   dateOfBirth: PointMm;
//   phoneNumber1: PointMm;
//   issuedDate: PointMm;
//   verification: PointMm;
// };

// const MM_TO_PX = 3.7795275591;
// const mm = (val: number): string => `${(val * MM_TO_PX).toFixed(2)}px`;

// // A4 in CSS pixels (96dpi). Used for the native PDF page size.
// const A4_WIDTH_PX = 794;
// const A4_HEIGHT_PX = 1122;

// const TEMPLATES: Record<BvnSlipVariant, BvnTemplateConfig> = {
//   slip: {
//     moduleId: require('../assets/images/bvn_slip.jpg'),
//     mimeType: 'image/jpeg',
//     bg: [0, 0, 210, 290],
//     surname: [60, 114],
//     firstname: [60, 93],
//     middlename: [60, 103],
//     gender: [60, 124],
//     residentialAddress: [1000, 1000],
//     bvn: [72, 71.6],
//     photo: [15, 155],
//     photoSize: [70, 90],
//     dateOfBirth: [60, 134],
//     phoneNumber1: [60, 145],
//     issuedDate: [120, 23.5],
//     verification: [55, 23.5],
//   },
//   card: {
//     moduleId: require('../assets/images/bvn_card.png'),
//     mimeType: 'image/png',
//     bg: [20, 20, 160, 120],
//     surname: [100, 77.5],
//     firstname: [100, 84.5],
//     middlename: [100, 79],
//     gender: [113, 92],
//     residentialAddress: [1000, 1000],
//     bvn: [69.5, 121],
//     photo: [35, 60],
//     photoSize: [28, 36],
//     dateOfBirth: [76, 92],
//     phoneNumber1: [1000, 1000],
//     issuedDate: [145, 101.5],
//     verification: [1000, 1000],
//   },
// };

// const normalizeVariant = (rawSlipType?: string): BvnSlipVariant => {
//   const cleaned = String(rawSlipType ?? '')
//     .toLowerCase()
//     .trim();
//   if (cleaned === 'card' || cleaned.includes('card')) {
//     return 'card';
//   }
//   return 'slip';
// };

// const extractBvnRecord = (profileData: any): Record<string, any> => {
//   if (!profileData || typeof profileData !== 'object') return {};
//   if (profileData.profile?.data?.data && typeof profileData.profile.data.data === 'object') {
//     return profileData.profile.data.data;
//   }
//   if (profileData.profile?.data && typeof profileData.profile.data === 'object') {
//     return profileData.profile.data;
//   }
//   if (profileData.data?.data && typeof profileData.data.data === 'object') {
//     return profileData.data.data;
//   }
//   if (profileData.data && typeof profileData.data === 'object') {
//     return profileData.data;
//   }
//   if (profileData.profile && typeof profileData.profile === 'object') {
//     return profileData.profile;
//   }
//   return profileData;
// };

// const toPhotoDataUri = (photo?: unknown): string => {
//   if (!photo) return '';
//   const cleaned = String(photo).replace(/\s+/g, '').trim();
//   if (!cleaned) return '';
//   if (
//     cleaned.startsWith('data:image') ||
//     cleaned.startsWith('http://') ||
//     cleaned.startsWith('https://') ||
//     cleaned.startsWith('file://')
//   ) {
//     return String(photo).trim();
//   }
//   return `data:image/jpeg;base64,${cleaned}`;
// };

// /* ------------------------------------------------------------------ */
// /*  Template loading (always embedded as a data URI)                   */
// /* ------------------------------------------------------------------ */

// const blobToDataUri = (blob: Blob): Promise<string> =>
//   new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onloadend = () => resolve(String(reader.result));
//     reader.onerror = reject;
//     reader.readAsDataURL(blob);
//   });

// const resolveTemplateDataUri = async (
//   config: BvnTemplateConfig
// ): Promise<string> => {
//   const asset = Asset.fromModule(config.moduleId);
//   await asset.downloadAsync();
//   const localUri = asset.localUri || asset.uri;

//   // Web: fetch the image and convert to a data URI so it prints inside the iframe
//   if (Platform.OS === 'web') {
//     try {
//       const res = await fetch(localUri);
//       return await blobToDataUri(await res.blob());
//     } catch {
//       return localUri;
//     }
//   }

//   // Native: embed as base64 so the PDF engine always renders it
//   try {
//     const base64 = await FileSystem.readAsStringAsync(localUri, {
//       encoding: 'base64' as any, // FileSystem.EncodingType.Base64 on older SDKs
//     });
//     if (base64) {
//       return `data:${config.mimeType};base64,${base64}`;
//     }
//   } catch {
//     // fall through to the plain URI
//   }

//   return localUri;
// };

// const escapeHtml = (value: unknown): string =>
//   String(value ?? '')
//     .replace(/&/g, '&amp;')
//     .replace(/</g, '&lt;')
//     .replace(/>/g, '&gt;')
//     .replace(/"/g, '&quot;');

// const formatSpacedBvn = (rawBvn: string): string => {
//   const clean = rawBvn.replace(/\s+/g, '');
//   const part1 = clean.slice(0, 4);
//   const part2 = clean.slice(4, 7);
//   const part3 = clean.slice(7, 11);
//   return [part1, part2, part3]
//     .filter(Boolean)
//     .map((part) => part.split('').join(' '))
//     .join('&nbsp;&nbsp;&nbsp;');
// };

// /* ------------------------------------------------------------------ */
// /*  HTML builder                                                       */
// /* ------------------------------------------------------------------ */

// const buildBvnSlipHtml = (
//   type: BvnSlipVariant,
//   config: BvnTemplateConfig,
//   data: Record<string, any>,
//   templateSrc: string
// ): string => {
//   const [bgX, bgY, bgW, bgH] = config.bg;
//   const [photoX, photoY] = config.photo;
//   const [photoW, photoH] = config.photoSize;

//   const rawPhoto = data.base64Image || data.photo || data.photograph || data.image;
//   const photoUri = toPhotoDataUri(rawPhoto);
//   const photoHtml = photoUri
//     ? `<img src="${escapeHtml(photoUri)}" style="position:absolute;left:${mm(photoX)};top:${mm(photoY)};width:${mm(photoW)};height:${mm(photoH)};object-fit:cover;" alt="BVN Photo" />`
//     : '';

//   const surname = escapeHtml(data.lastName ?? '');
//   const firstName = String(data.firstName ?? '').trim();
//   const middleName = String(data.middleName ?? '').trim();
//   const combinedNames = escapeHtml(
//     [firstName, middleName].filter(Boolean).join(' ')
//   );
//   const gender = escapeHtml(String(data.gender ?? '').toUpperCase());
//   const addressText = escapeHtml(
//     data.residentialAddress || data.residence_address || ''
//   );
//   const dob = escapeHtml(data.dateOfBirth ?? '');
//   const phone = escapeHtml(data.phoneNumber1 || data.phone || data.mobile || '');
//   const rawBvn = String(data.bvn ?? '').trim();
//   const safeBvn = escapeHtml(rawBvn);

//   const isValidCoord = (pt?: PointMm) =>
//     Array.isArray(pt) && pt[0] !== 1000 && pt[1] !== 1000;

//   const nameBlocks =
//     type === 'card'
//       ? `
//         ${
//           isValidCoord(config.surname) && data.lastName
//             ? `<div style="position:absolute;left:${mm(config.surname[0])};top:${mm(config.surname[1])};transform:translateX(-50%);font-size:13px;font-weight:700;color:#0f172a;white-space:nowrap;">${surname}</div>`
//             : ''
//         }
//         ${
//           isValidCoord(config.firstname) && combinedNames
//             ? `<div style="position:absolute;left:${mm(config.firstname[0])};top:${mm(config.firstname[1])};transform:translateX(-50%);font-size:13px;font-weight:700;color:#0f172a;white-space:nowrap;">${combinedNames}</div>`
//             : ''
//         }
//       `
//       : `
//         ${
//           isValidCoord(config.surname) && data.lastName
//             ? `<div style="position:absolute;left:${mm(config.surname[0])};top:${mm(config.surname[1])};font-size:13px;font-weight:700;color:#0f172a;">${surname}</div>`
//             : ''
//         }
//         ${
//           isValidCoord(config.firstname) && data.firstName
//             ? `<div style="position:absolute;left:${mm(config.firstname[0])};top:${mm(config.firstname[1])};font-size:13px;font-weight:700;color:#0f172a;">${escapeHtml(data.firstName)}</div>`
//             : ''
//         }
//         ${
//           isValidCoord(config.middlename) && data.middleName
//             ? `<div style="position:absolute;left:${mm(config.middlename[0])};top:${mm(config.middlename[1])};font-size:13px;font-weight:700;color:#0f172a;">${escapeHtml(data.middleName)}</div>`
//             : ''
//         }
//       `;

//   const bvnBlock = isValidCoord(config.bvn)
//     ? type === 'card'
//       ? `<div style="position:absolute;left:${mm(config.bvn[0])};top:${mm(config.bvn[1])};font-size:24px;font-weight:800;color:#000000;white-space:nowrap;">${formatSpacedBvn(rawBvn)}</div>`
//       : `<div style="position:absolute;left:${mm(config.bvn[0])};top:${mm(config.bvn[1])};font-size:13px;font-weight:700;color:#0f172a;white-space:nowrap;">${safeBvn}</div>`
//     : '';

//   const issuedDateText =
//     type === 'card'
//       ? escapeHtml(new Date().toLocaleDateString())
//       : escapeHtml(new Date().toLocaleString());

//   const issuedDateBlock = isValidCoord(config.issuedDate)
//     ? `<div style="position:absolute;left:${mm(config.issuedDate[0])};top:${mm(config.issuedDate[1])};font-size:${type === 'card' ? '11px' : '12px'};font-weight:700;color:#0f172a;white-space:nowrap;">${issuedDateText}</div>`
//     : '';

//   const verificationBlock = isValidCoord(config.verification)
//     ? `<div style="position:absolute;left:${mm(config.verification[0])};top:${mm(config.verification[1])};font-size:12px;font-weight:400;color:#0f172a;white-space:nowrap;">Verification</div>`
//     : '';

//   return `
//     <!DOCTYPE html>
//     <html>
//       <head>
//         <meta charset="utf-8" />
//         <style>
//           @page { size: A4 portrait; margin: 0; }
//           html, body {
//             margin: 0;
//             padding: 0;
//             width: ${A4_WIDTH_PX}px;
//             height: ${A4_HEIGHT_PX}px;
//             overflow: hidden;
//             background: #ffffff;
//             font-family: Arial, Helvetica, sans-serif;
//           }
//           * {
//             -webkit-print-color-adjust: exact;
//             print-color-adjust: exact;
//             box-sizing: border-box;
//           }
//           .canvas {
//             position: relative;
//             width: ${A4_WIDTH_PX}px;
//             height: ${A4_HEIGHT_PX}px;
//             overflow: hidden;
//           }
//         </style>
//       </head>
//       <body>
//         <div class="canvas">
//           <img
//             src="${templateSrc}"
//             style="position:absolute;left:${mm(bgX)};top:${mm(bgY)};width:${mm(bgW)};height:${mm(bgH)};object-fit:fill;"
//             alt="BVN Template"
//           />
//           ${photoHtml}
//           ${nameBlocks}
//           ${
//             isValidCoord(config.gender) && data.gender
//               ? `<div style="position:absolute;left:${mm(config.gender[0])};top:${mm(config.gender[1])};font-size:13px;font-weight:700;color:#0f172a;">${gender}</div>`
//               : ''
//           }
//           ${
//             isValidCoord(config.residentialAddress) && addressText
//               ? `<div style="position:absolute;left:${mm(config.residentialAddress[0])};top:${mm(config.residentialAddress[1])};width:${mm(35)};font-size:12px;font-weight:700;color:#0f172a;line-height:1.25;">${addressText}</div>`
//               : ''
//           }
//           ${
//             isValidCoord(config.dateOfBirth) && data.dateOfBirth
//               ? `<div style="position:absolute;left:${mm(config.dateOfBirth[0])};top:${mm(config.dateOfBirth[1])};font-size:13px;font-weight:700;color:#0f172a;">${dob}</div>`
//               : ''
//           }
//           ${
//             isValidCoord(config.phoneNumber1) && phone
//               ? `<div style="position:absolute;left:${mm(config.phoneNumber1[0])};top:${mm(config.phoneNumber1[1])};font-size:13px;font-weight:700;color:#0f172a;">${phone}</div>`
//               : ''
//           }
//           ${bvnBlock}
//           ${issuedDateBlock}
//           ${verificationBlock}
//         </div>
//       </body>
//     </html>
//   `;
// };

// /* ------------------------------------------------------------------ */
// /*  Web printing (prints ONLY the slip, not the current page)          */
// /* ------------------------------------------------------------------ */

// const printHtmlOnWeb = async (html: string, title: string): Promise<void> => {
//   const iframe = document.createElement('iframe');
//   iframe.style.cssText =
//     'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;';
//   document.body.appendChild(iframe);

//   const win = iframe.contentWindow;
//   const doc = win?.document;
//   if (!win || !doc) {
//     iframe.remove();
//     throw new Error('Unable to open print preview.');
//   }

//   doc.open();
//   doc.write(html);
//   doc.close();
//   doc.title = title;

//   // Wait for the template + photo to finish loading before printing
//   await Promise.all(
//     Array.from(doc.images).map((img) =>
//       img.complete
//         ? Promise.resolve()
//         : new Promise<void>((resolve) => {
//             img.onload = () => resolve();
//             img.onerror = () => resolve();
//           })
//     )
//   );

//   win.focus();
//   win.print();
//   setTimeout(() => iframe.remove(), 2000);
// };

// /* ------------------------------------------------------------------ */
// /*  Public API                                                         */
// /* ------------------------------------------------------------------ */

// export const generateSlip = async (
//   profileData: any,
//   type?: string
// ): Promise<void> => {
//   const variant = normalizeVariant(type);
//   const config = TEMPLATES[variant] || TEMPLATES.slip;
//   const data = extractBvnRecord(profileData);
//   const templateSrc = await resolveTemplateDataUri(config);
//   const html = buildBvnSlipHtml(variant, config, data, templateSrc);

//   // Web: print the slip HTML from a hidden iframe -> choose "Save as PDF"
//   if (Platform.OS === 'web') {
//     await printHtmlOnWeb(html, `BVN_${variant}_${data.bvn ?? ''}`);
//     return;
//   }

//   // Android / iOS: render a real A4 PDF and open the share sheet
//   const { uri } = await Print.printToFileAsync({
//     html,
//     width: A4_WIDTH_PX,
//     height: A4_HEIGHT_PX,
//   });

//   if (await Sharing.isAvailableAsync()) {
//     await Sharing.shareAsync(uri, {
//       mimeType: 'application/pdf',
//       dialogTitle: `Download BVN_${variant}.pdf`,
//       UTI: 'com.adobe.pdf',
//     });
//   } else {
//     await Print.printAsync({ uri });
//   }
// };

// export const downloadSlip2 = async (
//   slipType?: string,
//   profile?: any
// ): Promise<void> => {
//   await generateSlip(profile, slipType || 'slip');
// };








// import { Alert, Platform } from 'react-native';
// import * as Print from 'expo-print';
// // If you are on Expo SDK 54+, change this to: 'expo-file-system/legacy'
// import * as FileSystem from 'expo-file-system/legacy';
// import { Asset } from 'expo-asset';

// export type BvnSlipVariant = 'slip' | 'card';

// type RectMm = [number, number, number, number]; // [x, y, width, height] in mm
// type PointMm = [number, number]; // [x, y] in mm
// type SizeMm = [number, number]; // [width, height] in mm

// type BvnTemplateConfig = {
//   moduleId: number;
//   mimeType: 'image/jpeg' | 'image/png';
//   bg: RectMm;
//   surname: PointMm;
//   firstname: PointMm;
//   middlename: PointMm;
//   gender: PointMm;
//   residentialAddress: PointMm;
//   bvn: PointMm;
//   photo: PointMm;
//   photoSize: SizeMm;
//   dateOfBirth: PointMm;
//   phoneNumber1: PointMm;
//   issuedDate: PointMm;
//   verification: PointMm;
// };

// const MM_TO_PX = 3.7795275591;
// const mm = (val: number): string => `${(val * MM_TO_PX).toFixed(2)}px`;

// // A4 in CSS pixels (96dpi). Used for the native PDF page size.
// const A4_WIDTH_PX = 794;
// const A4_HEIGHT_PX = 1122;

// const TEMPLATES: Record<BvnSlipVariant, BvnTemplateConfig> = {
//   slip: {
//     moduleId: require('../assets/images/bvn_slip.jpg'),
//     mimeType: 'image/jpeg',
//     bg: [0, 0, 210, 290],
//     surname: [60, 114],
//     firstname: [60, 93],
//     middlename: [60, 103],
//     gender: [60, 124],
//     residentialAddress: [1000, 1000],
//     bvn: [72, 71.6],
//     photo: [15, 155],
//     photoSize: [70, 90],
//     dateOfBirth: [60, 134],
//     phoneNumber1: [60, 145],
//     issuedDate: [120, 23.5],
//     verification: [55, 23.5],
//   },
//   card: {
//     moduleId: require('../assets/images/bvn_card.png'),
//     mimeType: 'image/png',
//     bg: [20, 20, 160, 120],
//     surname: [100, 77.5],
//     firstname: [100, 84.5],
//     middlename: [100, 79],
//     gender: [113, 92],
//     residentialAddress: [1000, 1000],
//     bvn: [69.5, 121],
//     photo: [35, 60],
//     photoSize: [28, 36],
//     dateOfBirth: [76, 92],
//     phoneNumber1: [1000, 1000],
//     issuedDate: [145, 101.5],
//     verification: [1000, 1000],
//   },
// };

// const normalizeVariant = (rawSlipType?: string): BvnSlipVariant => {
//   const cleaned = String(rawSlipType ?? '')
//     .toLowerCase()
//     .trim();
//   if (cleaned === 'card' || cleaned.includes('card')) {
//     return 'card';
//   }
//   return 'slip';
// };

// const extractBvnRecord = (profileData: any): Record<string, any> => {
//   if (!profileData || typeof profileData !== 'object') return {};
//   if (profileData.profile?.data?.data && typeof profileData.profile.data.data === 'object') {
//     return profileData.profile.data.data;
//   }
//   if (profileData.profile?.data && typeof profileData.profile.data === 'object') {
//     return profileData.profile.data;
//   }
//   if (profileData.data?.data && typeof profileData.data.data === 'object') {
//     return profileData.data.data;
//   }
//   if (profileData.data && typeof profileData.data === 'object') {
//     return profileData.data;
//   }
//   if (profileData.profile && typeof profileData.profile === 'object') {
//     return profileData.profile;
//   }
//   return profileData;
// };

// const toPhotoDataUri = (photo?: unknown): string => {
//   if (!photo) return '';
//   const cleaned = String(photo).replace(/\s+/g, '').trim();
//   if (!cleaned) return '';
//   if (
//     cleaned.startsWith('data:image') ||
//     cleaned.startsWith('http://') ||
//     cleaned.startsWith('https://') ||
//     cleaned.startsWith('file://')
//   ) {
//     return String(photo).trim();
//   }
//   return `data:image/jpeg;base64,${cleaned}`;
// };

// /* ------------------------------------------------------------------ */
// /*  Template loading (always embedded as a data URI)                   */
// /* ------------------------------------------------------------------ */

// const blobToDataUri = (blob: Blob): Promise<string> =>
//   new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onloadend = () => resolve(String(reader.result));
//     reader.onerror = reject;
//     reader.readAsDataURL(blob);
//   });

// const resolveTemplateDataUri = async (
//   config: BvnTemplateConfig
// ): Promise<string> => {
//   const asset = Asset.fromModule(config.moduleId);
//   await asset.downloadAsync();
//   const localUri = asset.localUri || asset.uri;

//   if (Platform.OS === 'web') {
//     try {
//       const res = await fetch(localUri);
//       return await blobToDataUri(await res.blob());
//     } catch {
//       return localUri;
//     }
//   }

//   try {
//     const base64 = await FileSystem.readAsStringAsync(localUri, {
//       encoding: 'base64' as any,
//     });
//     if (base64) {
//       return `data:${config.mimeType};base64,${base64}`;
//     }
//   } catch {
//     // fall through to the plain URI
//   }

//   return localUri;
// };

// const escapeHtml = (value: unknown): string =>
//   String(value ?? '')
//     .replace(/&/g, '&amp;')
//     .replace(/</g, '&lt;')
//     .replace(/>/g, '&gt;')
//     .replace(/"/g, '&quot;');

// const formatSpacedBvn = (rawBvn: string): string => {
//   const clean = rawBvn.replace(/\s+/g, '');
//   const part1 = clean.slice(0, 4);
//   const part2 = clean.slice(4, 7);
//   const part3 = clean.slice(7, 11);
//   return [part1, part2, part3]
//     .filter(Boolean)
//     .map((part) => part.split('').join(' '))
//     .join('&nbsp;&nbsp;&nbsp;');
// };

// /* ------------------------------------------------------------------ */
// /*  HTML builder                                                       */
// /* ------------------------------------------------------------------ */

// const buildBvnSlipHtml = (
//   type: BvnSlipVariant,
//   config: BvnTemplateConfig,
//   data: Record<string, any>,
//   templateSrc: string
// ): string => {
//   const [bgX, bgY, bgW, bgH] = config.bg;
//   const [photoX, photoY] = config.photo;
//   const [photoW, photoH] = config.photoSize;

//   const rawPhoto = data.base64Image || data.photo || data.photograph || data.image;
//   const photoUri = toPhotoDataUri(rawPhoto);
//   const photoHtml = photoUri
//     ? `<img src="${escapeHtml(photoUri)}" style="position:absolute;left:${mm(photoX)};top:${mm(photoY)};width:${mm(photoW)};height:${mm(photoH)};object-fit:cover;" alt="BVN Photo" />`
//     : '';

//   const surname = escapeHtml(data.lastName ?? '');
//   const firstName = String(data.firstName ?? '').trim();
//   const middleName = String(data.middleName ?? '').trim();
//   const combinedNames = escapeHtml(
//     [firstName, middleName].filter(Boolean).join(' ')
//   );
//   const gender = escapeHtml(String(data.gender ?? '').toUpperCase());
//   const addressText = escapeHtml(
//     data.residentialAddress || data.residence_address || ''
//   );
//   const dob = escapeHtml(data.dateOfBirth ?? '');
//   const phone = escapeHtml(data.phoneNumber1 || data.phone || data.mobile || '');
//   const rawBvn = String(data.bvn ?? '').trim();
//   const safeBvn = escapeHtml(rawBvn);

//   const isValidCoord = (pt?: PointMm) =>
//     Array.isArray(pt) && pt[0] !== 1000 && pt[1] !== 1000;

//   const nameBlocks =
//     type === 'card'
//       ? `
//         ${
//           isValidCoord(config.surname) && data.lastName
//             ? `<div style="position:absolute;left:${mm(config.surname[0])};top:${mm(config.surname[1])};transform:translateX(-50%);font-size:13px;font-weight:700;color:#0f172a;white-space:nowrap;">${surname}</div>`
//             : ''
//         }
//         ${
//           isValidCoord(config.firstname) && combinedNames
//             ? `<div style="position:absolute;left:${mm(config.firstname[0])};top:${mm(config.firstname[1])};transform:translateX(-50%);font-size:13px;font-weight:700;color:#0f172a;white-space:nowrap;">${combinedNames}</div>`
//             : ''
//         }
//       `
//       : `
//         ${
//           isValidCoord(config.surname) && data.lastName
//             ? `<div style="position:absolute;left:${mm(config.surname[0])};top:${mm(config.surname[1])};font-size:13px;font-weight:700;color:#0f172a;">${surname}</div>`
//             : ''
//         }
//         ${
//           isValidCoord(config.firstname) && data.firstName
//             ? `<div style="position:absolute;left:${mm(config.firstname[0])};top:${mm(config.firstname[1])};font-size:13px;font-weight:700;color:#0f172a;">${escapeHtml(data.firstName)}</div>`
//             : ''
//         }
//         ${
//           isValidCoord(config.middlename) && data.middleName
//             ? `<div style="position:absolute;left:${mm(config.middlename[0])};top:${mm(config.middlename[1])};font-size:13px;font-weight:700;color:#0f172a;">${escapeHtml(data.middleName)}</div>`
//             : ''
//         }
//       `;

//   const bvnBlock = isValidCoord(config.bvn)
//     ? type === 'card'
//       ? `<div style="position:absolute;left:${mm(config.bvn[0])};top:${mm(config.bvn[1])};font-size:24px;font-weight:800;color:#000000;white-space:nowrap;">${formatSpacedBvn(rawBvn)}</div>`
//       : `<div style="position:absolute;left:${mm(config.bvn[0])};top:${mm(config.bvn[1])};font-size:13px;font-weight:700;color:#0f172a;white-space:nowrap;">${safeBvn}</div>`
//     : '';

//   const issuedDateText =
//     type === 'card'
//       ? escapeHtml(new Date().toLocaleDateString())
//       : escapeHtml(new Date().toLocaleString());

//   const issuedDateBlock = isValidCoord(config.issuedDate)
//     ? `<div style="position:absolute;left:${mm(config.issuedDate[0])};top:${mm(config.issuedDate[1])};font-size:${type === 'card' ? '11px' : '12px'};font-weight:700;color:#0f172a;white-space:nowrap;">${issuedDateText}</div>`
//     : '';

//   const verificationBlock = isValidCoord(config.verification)
//     ? `<div style="position:absolute;left:${mm(config.verification[0])};top:${mm(config.verification[1])};font-size:12px;font-weight:400;color:#0f172a;white-space:nowrap;">Verification</div>`
//     : '';

//   return `
//     <!DOCTYPE html>
//     <html>
//       <head>
//         <meta charset="utf-8" />
//         <style>
//           @page { size: A4 portrait; margin: 0; }
//           html, body {
//             margin: 0;
//             padding: 0;
//             width: ${A4_WIDTH_PX}px;
//             height: ${A4_HEIGHT_PX}px;
//             overflow: hidden;
//             background: #ffffff;
//             font-family: Arial, Helvetica, sans-serif;
//           }
//           * {
//             -webkit-print-color-adjust: exact;
//             print-color-adjust: exact;
//             box-sizing: border-box;
//           }
//           .canvas {
//             position: relative;
//             width: ${A4_WIDTH_PX}px;
//             height: ${A4_HEIGHT_PX}px;
//             overflow: hidden;
//           }
//         </style>
//       </head>
//       <body>
//         <div class="canvas">
//           <img
//             src="${templateSrc}"
//             style="position:absolute;left:${mm(bgX)};top:${mm(bgY)};width:${mm(bgW)};height:${mm(bgH)};object-fit:fill;"
//             alt="BVN Template"
//           />
//           ${photoHtml}
//           ${nameBlocks}
//           ${
//             isValidCoord(config.gender) && data.gender
//               ? `<div style="position:absolute;left:${mm(config.gender[0])};top:${mm(config.gender[1])};font-size:13px;font-weight:700;color:#0f172a;">${gender}</div>`
//               : ''
//           }
//           ${
//             isValidCoord(config.residentialAddress) && addressText
//               ? `<div style="position:absolute;left:${mm(config.residentialAddress[0])};top:${mm(config.residentialAddress[1])};width:${mm(35)};font-size:12px;font-weight:700;color:#0f172a;line-height:1.25;">${addressText}</div>`
//               : ''
//           }
//           ${
//             isValidCoord(config.dateOfBirth) && data.dateOfBirth
//               ? `<div style="position:absolute;left:${mm(config.dateOfBirth[0])};top:${mm(config.dateOfBirth[1])};font-size:13px;font-weight:700;color:#0f172a;">${dob}</div>`
//               : ''
//           }
//           ${
//             isValidCoord(config.phoneNumber1) && phone
//               ? `<div style="position:absolute;left:${mm(config.phoneNumber1[0])};top:${mm(config.phoneNumber1[1])};font-size:13px;font-weight:700;color:#0f172a;">${phone}</div>`
//               : ''
//           }
//           ${bvnBlock}
//           ${issuedDateBlock}
//           ${verificationBlock}
//         </div>
//       </body>
//     </html>
//   `;
// };

// /* ------------------------------------------------------------------ */
// /*  Web download helper                                                */
// /* ------------------------------------------------------------------ */

// const triggerWebHtmlDownload = async (html: string, fileName: string): Promise<void> => {
//   const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
//   const url = URL.createObjectURL(blob);
//   const link = document.createElement('a');
//   link.href = url;
//   link.download = fileName.replace(/\.pdf$/i, '.html');
//   document.body.appendChild(link);
//   link.click();
//   link.remove();
//   setTimeout(() => URL.revokeObjectURL(url), 1500);
// };

// /* ------------------------------------------------------------------ */
// /*  Public API                                                         */
// /* ------------------------------------------------------------------ */

// export const generateSlip = async (
//   profileData: any,
//   type?: string
// ): Promise<void> => {
//   const variant = normalizeVariant(type);
//   const config = TEMPLATES[variant] || TEMPLATES.slip;
//   const data = extractBvnRecord(profileData);
//   const templateSrc = await resolveTemplateDataUri(config);
//   const html = buildBvnSlipHtml(variant, config, data, templateSrc);

//   const safeBvnName = String(data.bvn || 'slip').replace(/[^a-zA-Z0-9_-]/g, '');
//   const fileName = `BVN_${variant}_${safeBvnName}_${Date.now()}.pdf`;

//   if (Platform.OS === 'web') {
//     await triggerWebHtmlDownload(html, fileName);
//     return;
//   }

//   const { uri } = await Print.printToFileAsync({
//     html,
//     width: A4_WIDTH_PX,
//     height: A4_HEIGHT_PX,
//   });

//   const sourceUri = uri.startsWith('file://') ? uri : `file://${uri}`;
//   const baseDir =
//     (FileSystem as any).documentDirectory || (FileSystem as any).cacheDirectory || '';
//   const savedFileUri = `${baseDir}${fileName}`;

//   if (baseDir) {
//     await FileSystem.copyAsync({ from: sourceUri, to: savedFileUri });
//   }

//   if (Platform.OS === 'android' && (FileSystem as any).StorageAccessFramework) {
//     const saf = (FileSystem as any).StorageAccessFramework;
//     const permissions = await saf.requestDirectoryPermissionsAsync();

//     if (permissions.granted) {
//       const base64Pdf = await FileSystem.readAsStringAsync(savedFileUri || sourceUri, {
//         encoding: 'base64' as any,
//       });
//       const publicFileUri = await saf.createFileAsync(
//         permissions.directoryUri,
//         fileName,
//         'application/pdf'
//       );
//       await FileSystem.writeAsStringAsync(publicFileUri, base64Pdf, {
//         encoding: 'base64' as any,
//       });
//       Alert.alert('Downloaded', `Saved ${fileName} to your selected folder.`);
//       return;
//     }
//   }

//   Alert.alert('Downloaded', `Saved ${fileName} to app storage.`);
// };

// export const downloadSlip2 = async (
//   slipType?: string,
//   profile?: any
// ): Promise<void> => {
//   await generateSlip(profile, slipType || 'slip');
// };






import { Platform } from 'react-native';
import * as Print from 'expo-print';
import { savePdfToDevice } from './savePdfToDevice';
// Expo SDK 54+: 'expo-file-system/legacy'. On SDK 53 or older, use 'expo-file-system'.
import * as FileSystem from 'expo-file-system/legacy';
import { Asset } from 'expo-asset';

export type BvnSlipVariant = 'slip' | 'card';

type RectMm = [number, number, number, number]; // [x, y, width, height] in mm
type PointMm = [number, number]; // [x, y] in mm
type SizeMm = [number, number]; // [width, height] in mm

type BvnTemplateConfig = {
  moduleId: number;
  mimeType: 'image/jpeg' | 'image/png';
  bg: RectMm;
  surname: PointMm;
  firstname: PointMm;
  middlename: PointMm;
  gender: PointMm;
  residentialAddress: PointMm;
  bvn: PointMm;
  photo: PointMm;
  photoSize: SizeMm;
  dateOfBirth: PointMm;
  phoneNumber1: PointMm;
  issuedDate: PointMm;
  verification: PointMm;
};

const MM_TO_PX = 3.7795275591;
const mm = (val: number): string => `${(val * MM_TO_PX).toFixed(2)}px`;

// A4 in CSS pixels (96dpi). Used for the native PDF page size.
const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1122;

const TEMPLATES: Record<BvnSlipVariant, BvnTemplateConfig> = {
  slip: {
    moduleId: require('../assets/images/bvn_slip.jpg'),
    mimeType: 'image/jpeg',
    bg: [0, 0, 210, 290],
    surname: [60, 112],
    firstname: [60, 91],
    middlename: [60, 101],
    gender: [60, 122],
    residentialAddress: [1000, 1000],
    bvn: [72, 68],
    photo: [15, 155],
    photoSize: [70, 90],
    dateOfBirth: [60, 131],
    phoneNumber1: [60, 143],
    issuedDate: [120, 20.5],
    verification: [55, 20.5],
  },
  card: {
    moduleId: require('../assets/images/bvn_card.png'),
    mimeType: 'image/png',
    bg: [20, 20, 160, 120],
    surname: [100, 74.9],
    firstname: [100, 81.65],
    middlename: [100, 79],
    gender: [113, 88.5],
    residentialAddress: [1000, 1000],
    bvn: [67, 115],
    photo: [35, 60],
    photoSize: [28, 36],
    dateOfBirth: [76, 88.5],
    phoneNumber1: [1000, 1000],
    issuedDate: [145, 99],
    verification: [1000, 1000],
  },
};

const normalizeVariant = (rawSlipType?: string): BvnSlipVariant => {
  const cleaned = String(rawSlipType ?? '')
    .toLowerCase()
    .trim();
  if (cleaned === 'card' || cleaned.includes('card')) {
    return 'card';
  }
  return 'slip';
};

const extractBvnRecord = (profileData: any): Record<string, any> => {
  if (!profileData || typeof profileData !== 'object') return {};
  if (profileData.profile?.data?.data && typeof profileData.profile.data.data === 'object') {
    return profileData.profile.data.data;
  }
  if (profileData.profile?.data && typeof profileData.profile.data === 'object') {
    return profileData.profile.data;
  }
  if (profileData.data?.data && typeof profileData.data.data === 'object') {
    return profileData.data.data;
  }
  if (profileData.data && typeof profileData.data === 'object') {
    return profileData.data;
  }
  if (profileData.profile && typeof profileData.profile === 'object') {
    return profileData.profile;
  }
  return profileData;
};

const toPhotoDataUri = (photo?: unknown): string => {
  if (!photo) return '';
  const cleaned = String(photo).replace(/\s+/g, '').trim();
  if (!cleaned) return '';
  if (
    cleaned.startsWith('data:image') ||
    cleaned.startsWith('http://') ||
    cleaned.startsWith('https://') ||
    cleaned.startsWith('file://')
  ) {
    return String(photo).trim();
  }
  return `data:image/jpeg;base64,${cleaned}`;
};

/* ------------------------------------------------------------------ */
/*  Template loading (always embedded as a data URI)                   */
/* ------------------------------------------------------------------ */

const blobToDataUri = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

const resolveTemplateDataUri = async (
  config: BvnTemplateConfig
): Promise<string> => {
  const asset = Asset.fromModule(config.moduleId);
  await asset.downloadAsync();
  const localUri = asset.localUri || asset.uri;

  // Web: fetch the image and convert to a data URI so it prints inside the iframe
  if (Platform.OS === 'web') {
    try {
      const res = await fetch(localUri);
      return await blobToDataUri(await res.blob());
    } catch {
      return localUri;
    }
  }

  // Native: embed as base64 so the PDF engine always renders it
  try {
    const base64 = await FileSystem.readAsStringAsync(localUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    if (base64) {
      return `data:${config.mimeType};base64,${base64}`;
    }
  } catch {
    // fall through to the plain URI
  }

  return localUri;
};

const escapeHtml = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const formatSpacedBvn = (rawBvn: string): string => {
  const clean = rawBvn.replace(/\s+/g, '');
  const part1 = clean.slice(0, 4);
  const part2 = clean.slice(4, 7);
  const part3 = clean.slice(7, 11);
  return [part1, part2, part3]
    .filter(Boolean)
    .map((part) => part.split('').join(' '))
    .join('&nbsp;&nbsp;&nbsp;');
};

/* ------------------------------------------------------------------ */
/*  HTML builder                                                       */
/* ------------------------------------------------------------------ */

const buildBvnSlipHtml = (
  type: BvnSlipVariant,
  config: BvnTemplateConfig,
  data: Record<string, any>,
  templateSrc: string
): string => {
  const [bgX, bgY, bgW, bgH] = config.bg;
  const [photoX, photoY] = config.photo;
  const [photoW, photoH] = config.photoSize;

  const rawPhoto = data.base64Image || data.photo || data.photograph || data.image;
  const photoUri = toPhotoDataUri(rawPhoto);
  const photoHtml = photoUri
    ? `<img src="${escapeHtml(photoUri)}" style="position:absolute;left:${mm(photoX)};top:${mm(photoY)};width:${mm(photoW)};height:${mm(photoH)};object-fit:cover;" alt="BVN Photo" />`
    : '';

  const surname = escapeHtml(data.lastName ?? '');
  const firstName = String(data.firstName ?? '').trim();
  const middleName = String(data.middleName ?? '').trim();
  const combinedNames = escapeHtml(
    [firstName, middleName].filter(Boolean).join(' ')
  );
  const gender = escapeHtml(String(data.gender ?? '').toUpperCase());
  const addressText = escapeHtml(
    data.residentialAddress || data.residence_address || ''
  );
  const dob = escapeHtml(data.dateOfBirth ?? '');
  const phone = escapeHtml(data.phoneNumber1 || data.phone || data.mobile || '');
  const rawBvn = String(data.bvn ?? '').trim();
  const safeBvn = escapeHtml(rawBvn);

  const isValidCoord = (pt?: PointMm) =>
    Array.isArray(pt) && pt[0] !== 1000 && pt[1] !== 1000;

  const nameBlocks =
    type === 'card'
      ? `
        ${
          isValidCoord(config.surname) && data.lastName
            ? `<div style="position:absolute;left:${mm(config.surname[0])};top:${mm(config.surname[1])};transform:translateX(-50%);font-size:13px;font-weight:700;color:#0f172a;white-space:nowrap;">${surname}</div>`
            : ''
        }
        ${
          isValidCoord(config.firstname) && combinedNames
            ? `<div style="position:absolute;left:${mm(config.firstname[0])};top:${mm(config.firstname[1])};transform:translateX(-50%);font-size:13px;font-weight:700;color:#0f172a;white-space:nowrap;">${combinedNames}</div>`
            : ''
        }
      `
      : `
        ${
          isValidCoord(config.surname) && data.lastName
            ? `<div style="position:absolute;left:${mm(config.surname[0])};top:${mm(config.surname[1])};font-size:13px;font-weight:700;color:#0f172a;">${surname}</div>`
            : ''
        }
        ${
          isValidCoord(config.firstname) && data.firstName
            ? `<div style="position:absolute;left:${mm(config.firstname[0])};top:${mm(config.firstname[1])};font-size:13px;font-weight:700;color:#0f172a;">${escapeHtml(data.firstName)}</div>`
            : ''
        }
        ${
          isValidCoord(config.middlename) && data.middleName
            ? `<div style="position:absolute;left:${mm(config.middlename[0])};top:${mm(config.middlename[1])};font-size:13px;font-weight:700;color:#0f172a;">${escapeHtml(data.middleName)}</div>`
            : ''
        }
      `;

  const bvnBlock = isValidCoord(config.bvn)
    ? type === 'card'
      ? `<div style="position:absolute;left:${mm(config.bvn[0])};top:${mm(config.bvn[1])};font-size:24px;font-weight:800;color:#000000;white-space:nowrap;">${formatSpacedBvn(rawBvn)}</div>`
      : `<div style="position:absolute;left:${mm(config.bvn[0])};top:${mm(config.bvn[1])};font-size:13px;font-weight:700;color:#0f172a;white-space:nowrap;">${safeBvn}</div>`
    : '';

  const issuedDateText =
    type === 'card'
      ? escapeHtml(new Date().toLocaleDateString())
      : escapeHtml(new Date().toLocaleString());

  const issuedDateBlock = isValidCoord(config.issuedDate)
    ? `<div style="position:absolute;left:${mm(config.issuedDate[0])};top:${mm(config.issuedDate[1])};font-size:${type === 'card' ? '11px' : '12px'};font-weight:700;color:#0f172a;white-space:nowrap;">${issuedDateText}</div>`
    : '';

  const verificationBlock = isValidCoord(config.verification)
    ? `<div style="position:absolute;left:${mm(config.verification[0])};top:${mm(config.verification[1])};font-size:12px;font-weight:400;color:#0f172a;white-space:nowrap;">Verification</div>`
    : '';

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          @page { size: A4 portrait; margin: 0; }
          html, body {
            margin: 0;
            padding: 0;
            width: ${A4_WIDTH_PX}px;
            height: ${A4_HEIGHT_PX}px;
            overflow: hidden;
            background: #ffffff;
            font-family: Arial, Helvetica, sans-serif;
          }
          * {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            box-sizing: border-box;
          }
          .canvas {
            position: relative;
            width: ${A4_WIDTH_PX}px;
            height: ${A4_HEIGHT_PX}px;
            overflow: hidden;
          }
        </style>
      </head>
      <body>
        <div class="canvas">
          <img
            src="${templateSrc}"
            style="position:absolute;left:${mm(bgX)};top:${mm(bgY)};width:${mm(bgW)};height:${mm(bgH)};object-fit:fill;"
            alt="BVN Template"
          />
          ${photoHtml}
          ${nameBlocks}
          ${
            isValidCoord(config.gender) && data.gender
              ? `<div style="position:absolute;left:${mm(config.gender[0])};top:${mm(config.gender[1])};font-size:13px;font-weight:700;color:#0f172a;">${gender}</div>`
              : ''
          }
          ${
            isValidCoord(config.residentialAddress) && addressText
              ? `<div style="position:absolute;left:${mm(config.residentialAddress[0])};top:${mm(config.residentialAddress[1])};width:${mm(35)};font-size:12px;font-weight:700;color:#0f172a;line-height:1.25;">${addressText}</div>`
              : ''
          }
          ${
            isValidCoord(config.dateOfBirth) && data.dateOfBirth
              ? `<div style="position:absolute;left:${mm(config.dateOfBirth[0])};top:${mm(config.dateOfBirth[1])};font-size:13px;font-weight:700;color:#0f172a;">${dob}</div>`
              : ''
          }
          ${
            isValidCoord(config.phoneNumber1) && phone
              ? `<div style="position:absolute;left:${mm(config.phoneNumber1[0])};top:${mm(config.phoneNumber1[1])};font-size:13px;font-weight:700;color:#0f172a;">${phone}</div>`
              : ''
          }
          ${bvnBlock}
          ${issuedDateBlock}
          ${verificationBlock}
        </div>
      </body>
    </html>
  `;
};

/* ------------------------------------------------------------------ */
/*  Web printing (prints ONLY the slip, not the current page)          */
/* ------------------------------------------------------------------ */

const printHtmlOnWeb = async (html: string, title: string): Promise<void> => {
  const iframe = document.createElement('iframe');
  iframe.style.cssText =
    'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;';
  document.body.appendChild(iframe);

  const win = iframe.contentWindow;
  const doc = win?.document;
  if (!win || !doc) {
    iframe.remove();
    throw new Error('Unable to open print preview.');
  }

  doc.open();
  doc.write(html);
  doc.close();
  doc.title = title;

  // Wait for the template + photo to finish loading before printing
  await Promise.all(
    Array.from(doc.images).map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            img.onload = () => resolve();
            img.onerror = () => resolve();
          })
    )
  );

  win.focus();
  win.print();
  setTimeout(() => iframe.remove(), 2000);
};

/* ------------------------------------------------------------------ */
/*  Public API                                                         */
/* ------------------------------------------------------------------ */

export const generateSlip = async (
  profileData: any,
  type?: string
): Promise<string | null> => {
  const variant = normalizeVariant(type);
  const config = TEMPLATES[variant] || TEMPLATES.slip;
  const data = extractBvnRecord(profileData);
  const templateSrc = await resolveTemplateDataUri(config);
  const html = buildBvnSlipHtml(variant, config, data, templateSrc);

  // Web: print the slip HTML from a hidden iframe -> choose "Save as PDF"
  if (Platform.OS === 'web') {
    await printHtmlOnWeb(html, `BVN_${variant}_${data.bvn ?? ''}`);
    return null;
  }

  // Android / iOS: render a real A4 PDF and save it to the phone
  const { uri, base64 } = await Print.printToFileAsync({
    base64: true,
    html,
    width: A4_WIDTH_PX,
    height: A4_HEIGHT_PX,
  });

  return savePdfToDevice(uri, `BVN_${variant}_${data.bvn ?? Date.now()}`, base64);
};

export const downloadSlip2 = async (
  slipType?: string,
  profile?: any
): Promise<string | null> => {
  return generateSlip(profile, slipType || 'slip');
};