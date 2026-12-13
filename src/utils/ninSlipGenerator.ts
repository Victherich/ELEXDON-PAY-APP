// // import { Platform } from 'react-native';
// // import * as Print from 'expo-print';
// // import * as Sharing from 'expo-sharing';
// // import { Asset } from 'expo-asset';

// // export type SlipType = 'nin_regular' | 'nin_standard' | 'nin_premium';

// // export type NinRecordData = {
// //   firstname?: string;
// //   middlename?: string;
// //   surname?: string;
// //   nin?: string;
// //   gender?: string;
// //   birthdate?: string;
// //   telephoneno?: string;
// //   residence_address?: string;
// //   residence_AdressLine1?: string;
// //   residence_town?: string;
// //   residence_state?: string;
// //   photo?: string;
// // };

// // export type StoredNinVerification = {
// //   success?: boolean;
// //   slip?: SlipType | string;
// //   profile?: {
// //     data?: NinRecordData;
// //   } & NinRecordData;
// // };



// // const TEMPLATE_MODULES: Record<SlipType, number> = {
// //   nin_regular: require('../assets/images/regular_nin_sample.png'),
// //   nin_standard: require('../assets/images/standard_nin_sample.png'),
// //   nin_premium: require('../assets/images/premium_nin_sample.png'),
// // };

// // const normalizeSlipType = (rawType?: string): SlipType => {
// //   if (rawType === 'nin_standard' || rawType === 'nin_premium') {
// //     return rawType;
// //   }
// //   return 'nin_regular';
// // };

// // const extractNinData = (payload: StoredNinVerification): NinRecordData => {
// //   const nested = payload?.profile?.data;
// //   if (nested && typeof nested === 'object') {
// //     return nested;
// //   }
// //   if (payload?.profile && typeof payload.profile === 'object') {
// //     return payload.profile as NinRecordData;
// //   }
// //   return {};
// // };

// // const toDataUriPhoto = (photo?: string): string => {
// //   if (!photo) return '';
// //   const trimmed = String(photo).trim();
// //   if (!trimmed) return '';
// //   return trimmed.startsWith('data:image')
// //     ? trimmed
// //     : `data:image/jpeg;base64,${trimmed}`;
// // };

// // const resolveTemplateUri = async (slipType: SlipType): Promise<string> => {
// //   const asset = Asset.fromModule(TEMPLATE_MODULES[slipType]);
// //   await asset.downloadAsync();
// //   return asset.localUri || asset.uri;
// // };

// // const formatSpacedNin = (rawNin: string): string => {
// //   const clean = rawNin.replace(/\s+/g, '');
// //   const part1 = clean.slice(0, 4);
// //   const part2 = clean.slice(4, 7);
// //   const part3 = clean.slice(7, 11);
// //   return [part1, part2, part3].filter(Boolean).join('   ');
// // };

// // const formatIssueDate = (): string => {
// //   const today = new Date();
// //   const day = String(today.getDate()).padStart(2, '0');
// //   const month = String(today.getMonth() + 1).padStart(2, '0');
// //   const year = today.getFullYear();
// //   return `${day}-${month}-${year}`;
// // };

// // const escapeHtml = (value: unknown): string =>
// //   String(value ?? '')
// //     .replace(/&/g, '&amp;')
// //     .replace(/</g, '&lt;')
// //     .replace(/>/g, '&gt;')
// //     .replace(/"/g, '&quot;');

// // const buildSlipHtml = (
// //   slipType: SlipType,
// //   record: NinRecordData,
// //   templateUri: string
// // ): string => {
// //   const surname = escapeHtml((record.surname ?? '').toUpperCase());
// //   const firstname = escapeHtml((record.firstname ?? '').toUpperCase());
// //   const middlename = escapeHtml((record.middlename ?? '').toUpperCase());
// //   const gender = escapeHtml((record.gender ?? '').toUpperCase());
// //   const birthdate = escapeHtml(record.birthdate ?? '');
// //   const rawNin = String(record.nin ?? '').trim();
// //   const safeNin = escapeHtml(rawNin);
// //   const spacedNin = escapeHtml(formatSpacedNin(rawNin));
// //   const address = escapeHtml(
// //     record.residence_address || record.residence_AdressLine1 || ''
// //   );
// //   const photoUri = toDataUriPhoto(record.photo);
// //   const issueDate = escapeHtml(formatIssueDate());
// //   const safeTemplateUri = escapeHtml(templateUri);

// //   const photoHtml = photoUri
// //     ? `<img src="${photoUri}" class="portrait" alt="NIN Portrait" />`
// //     : `<div class="portrait-placeholder">NO PHOTO</div>`;

// //   if (slipType === 'nin_regular') {
// //     return `
// //       <!DOCTYPE html>
// //       <html>
// //         <head>
// //           <meta charset="utf-8" />
// //           <style>
// //             body { font-family: Arial, sans-serif; margin: 24px; color: #0f172a; }
// //             .slip-wrapper {
// //               position: relative;
// //               width: 793px;
// //               height: 374px;
// //               border: 1px solid #cbd5e1;
// //               overflow: hidden;
// //               background: #ffffff;
// //             }
// //             .bg-img {
// //               position: absolute;
// //               inset: 0;
// //               width: 100%;
// //               height: 100%;
// //               object-fit: fill;
// //             }
// //             .field {
// //               position: absolute;
// //               font-size: 13px;
// //               font-weight: 700;
// //               color: #0f172a;
// //             }
// //             .surname { left: 389px; top: 117px; }
// //             .firstname { left: 389px; top: 155px; }
// //             .middlename { left: 389px; top: 193px; }
// //             .gender { left: 389px; top: 230px; }
// //             .address { left: 491px; top: 132px; width: 140px; font-size: 11px; line-height: 1.3; }
// //             .nin { left: 143px; top: 155px; font-size: 14px; letter-spacing: 1px; }
// //             .portrait {
// //               position: absolute;
// //               left: 638px;
// //               top: 104px;
// //               width: 113px;
// //               height: 143px;
// //               object-fit: cover;
// //             }
// //             .portrait-placeholder {
// //               position: absolute;
// //               left: 638px;
// //               top: 104px;
// //               width: 113px;
// //               height: 143px;
// //               display: flex;
// //               align-items: center;
// //               justify-content: center;
// //               background: #f1f5f9;
// //               font-size: 10px;
// //             }
// //           </style>
// //         </head>
// //         <body>
// //           <div class="slip-wrapper">
// //             <img src="${safeTemplateUri}" class="bg-img" alt="Regular Template" />
// //             ${photoHtml}
// //             <div class="field surname">${surname}</div>
// //             <div class="field firstname">${firstname}</div>
// //             <div class="field middlename">${middlename}</div>
// //             <div class="field gender">${gender}</div>
// //             <div class="field address">${address}</div>
// //             <div class="field nin">${safeNin}</div>
// //           </div>
// //         </body>
// //       </html>
// //     `;
// //   }

// //   return `
// //     <!DOCTYPE html>
// //     <html>
// //       <head>
// //         <meta charset="utf-8" />
// //         <style>
// //           body { font-family: Arial, sans-serif; margin: 24px; color: #0f172a; }
// //           .card-shell {
// //             position: relative;
// //             width: 382px;
// //             height: 453px;
// //             border: 1px solid #cbd5e1;
// //             overflow: hidden;
// //             background: #ffffff;
// //             margin: 0 auto;
// //           }
// //           .bg-img {
// //             position: absolute;
// //             inset: 0;
// //             width: 100%;
// //             height: 100%;
// //             object-fit: fill;
// //           }
// //           .portrait {
// //             position: absolute;
// //             left: 6px;
// //             top: 85px;
// //             width: 91px;
// //             height: 113px;
// //             object-fit: cover;
// //           }
// //           .portrait-placeholder {
// //             position: absolute;
// //             left: 6px;
// //             top: 85px;
// //             width: 91px;
// //             height: 113px;
// //             display: flex;
// //             align-items: center;
// //             justify-content: center;
// //             background: #f1f5f9;
// //             font-size: 10px;
// //           }
// //           .field {
// //             position: absolute;
// //             font-size: 12px;
// //             font-weight: 700;
// //             color: #0f172a;
// //           }
// //           .surname { left: 105px; top: 152px; }
// //           .name-row {
// //             position: absolute;
// //             left: 105px;
// //             top: 174px;
// //             display: flex;
// //             gap: 8px;
// //             font-size: 12px;
// //             font-weight: 700;
// //             color: #0f172a;
// //           }
// //           .birthdate { left: 105px; top: 196px; }
// //           .gender { left: 174px; top: 196px; }
// //           .issue-date { left: 215px; top: 208px; font-size: 10px; }
// //           .nin-spaced {
// //             position: absolute;
// //             left: 76px;
// //             top: 256px;
// //             font-size: 24px;
// //             font-weight: 800;
// //             letter-spacing: 3px;
// //             color: #000000;
// //           }
// //           .wm {
// //             position: absolute;
// //             font-size: 12px;
// //             font-weight: 700;
// //             color: rgba(150, 150, 150, 0.45);
// //           }
// //           .wm-1 { left: 32px; top: 215px; transform: rotate(-30deg); }
// //           .wm-2 { left: 18px; top: 270px; transform: rotate(-35deg); }
// //           .wm-3 { left: 210px; top: 215px; transform: rotate(45deg); }
// //           .wm-4 { left: 225px; top: 135px; transform: rotate(180deg); font-size: 9px; }
// //         </style>
// //       </head>
// //       <body>
// //         <div class="card-shell">
// //           <img src="${safeTemplateUri}" class="bg-img" alt="NIN Slip Template" />
// //           ${photoHtml}
// //           <div class="field surname">${surname}</div>
// //           <div class="name-row">
// //             <span>${firstname}</span>
// //             <span>${middlename}</span>
// //           </div>
// //           <div class="field birthdate">${birthdate}</div>
// //           ${slipType === 'nin_premium' ? `<div class="field gender">${gender}</div>` : ''}
// //           ${slipType === 'nin_premium' ? `<div class="field issue-date">Issued: ${issueDate}</div>` : ''}
// //           <div class="wm wm-1">${safeNin}</div>
// //           <div class="wm wm-2">${safeNin}</div>
// //           <div class="wm wm-3">${safeNin}</div>
// //           <div class="wm wm-4">${safeNin}</div>
// //           <div class="nin-spaced">${spacedNin}</div>
// //         </div>
// //       </body>
// //     </html>
// //   `;
// // };

// // export const downloadSlipNative = async (
// //   rawSlipType: string | undefined,
// //   payload: StoredNinVerification
// // ): Promise<void> => {
// //   const slipType = normalizeSlipType(rawSlipType);
// //   const record = extractNinData(payload);
// //   const templateUri = await resolveTemplateUri(slipType);
// //   const html = buildSlipHtml(slipType, record, templateUri);

// //   if (Platform.OS === 'web') {
// //     await Print.printAsync({ html });
// //     return;
// //   }

// //   const { uri } = await Print.printToFileAsync({ html });
// //   const canShare = await Sharing.isAvailableAsync();
// //   if (canShare) {
// //     await Sharing.shareAsync(uri, {
// //       mimeType: 'application/pdf',
// //       dialogTitle: `Download NIN_${slipType}.pdf`,
// //       UTI: 'com.adobe.pdf',
// //     });
// //   } else {
// //     await Print.printAsync({ uri });
// //   }
// // };




// import { Platform } from 'react-native';
// import * as Print from 'expo-print';
// import * as Sharing from 'expo-sharing';
// import * as FileSystem from 'expo-file-system';
// import { Asset } from 'expo-asset';

// export type SlipType = 'nin_regular' | 'nin_standard' | 'nin_premium';

// export type NinRecordData = {
//   firstname?: string;
//   middlename?: string;
//   surname?: string;
//   nin?: string;
//   gender?: string;
//   birthdate?: string;
//   telephoneno?: string;
//   residence_address?: string;
//   residence_AdressLine1?: string;
//   residence_town?: string;
//   residence_state?: string;
//   photo?: string;
// };

// export type StoredNinVerification = {
//   success?: boolean;
//   slip?: SlipType | string;
//   profile?: {
//     data?: NinRecordData;
//   } & NinRecordData;
// };

// const TEMPLATE_MODULES: Record<SlipType, number> = {
//   nin_regular: require('../assets/images/regular_nin_sample.png'),
//   nin_standard: require('../assets/images/standard_nin_sample.png'),
//   nin_premium: require('../assets/images/premium_nin_sample.png'),
// };

// const normalizeSlipType = (rawType?: string): SlipType => {
//   const cleaned = String(rawType ?? '')
//     .toLowerCase()
//     .trim();
//   if (cleaned.includes('premium')) return 'nin_premium';
//   if (cleaned.includes('standard')) return 'nin_standard';
//   return 'nin_regular';
// };

// const extractNinData = (payload: StoredNinVerification): NinRecordData => {
//   const prof: any = payload?.profile;
//   if (prof?.data?.data && typeof prof.data.data === 'object') {
//     return prof.data.data as NinRecordData;
//   }
//   if (prof?.data && typeof prof.data === 'object') {
//     return prof.data as NinRecordData;
//   }
//   if (prof && typeof prof === 'object') {
//     return prof as NinRecordData;
//   }
//   return {};
// };

// const toDataUriPhoto = (photo?: string): string => {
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

// const resolveTemplateSrc = async (slipType: SlipType): Promise<string> => {
//   const asset = Asset.fromModule(TEMPLATE_MODULES[slipType]);
//   await asset.downloadAsync();
//   const localUri = asset.localUri || asset.uri;

//   if (Platform.OS !== 'web' && localUri) {
//     try {
//       const base64 = await FileSystem.readAsStringAsync(localUri, {
//         encoding: FileSystem.EncodingType.Base64,
//       });
//       if (base64) {
//         return `data:image/png;base64,${base64}`;
//       }
//     } catch {
//       // Fall back to direct URI below
//     }
//   }

//   return localUri;
// };

// const formatSpacedNin = (rawNin: string): string => {
//   const clean = rawNin.replace(/\s+/g, '');
//   const part1 = clean.slice(0, 4);
//   const part2 = clean.slice(4, 7);
//   const part3 = clean.slice(7, 11);
//   return [part1, part2, part3].filter(Boolean).join('   ');
// };

// const formatIssueDate = (): string => {
//   const today = new Date();
//   const day = String(today.getDate()).padStart(2, '0');
//   const month = String(today.getMonth() + 1).padStart(2, '0');
//   const year = today.getFullYear();
//   return `${day}-${month}-${year}`;
// };

// const escapeHtml = (value: unknown): string =>
//   String(value ?? '')
//     .replace(/&/g, '&amp;')
//     .replace(/</g, '&lt;')
//     .replace(/>/g, '&gt;')
//     .replace(/"/g, '&quot;');

// const buildSlipHtml = (
//   slipType: SlipType,
//   record: NinRecordData,
//   templateSrc: string
// ): string => {
//   const surname = escapeHtml((record.surname ?? '').toUpperCase());
//   const firstname = escapeHtml((record.firstname ?? '').toUpperCase());
//   const middlename = escapeHtml((record.middlename ?? '').toUpperCase());
//   const gender = escapeHtml((record.gender ?? '').toUpperCase());
//   const birthdate = escapeHtml(record.birthdate ?? '');
//   const rawNin = String(record.nin ?? '').trim();
//   const safeNin = escapeHtml(rawNin);
//   const spacedNin = escapeHtml(formatSpacedNin(rawNin));
//   const address = escapeHtml(
//     record.residence_address || record.residence_AdressLine1 || ''
//   );
//   const photoUri = toDataUriPhoto(record.photo);
//   const issueDate = escapeHtml(formatIssueDate());
//   const safeTemplateSrc = escapeHtml(templateSrc);

//   const photoHtml = photoUri
//     ? `<img src="${photoUri}" class="portrait" alt="NIN Portrait" />`
//     : `<div class="portrait-placeholder">NO PHOTO</div>`;

//   if (slipType === 'nin_regular') {
//     return `
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <meta charset="utf-8" />
//           <style>
//             body { font-family: Arial, sans-serif; margin: 24px; color: #0f172a; }
//             .slip-wrapper {
//               position: relative;
//               width: 793px;
//               height: 374px;
//               border: 1px solid #cbd5e1;
//               overflow: hidden;
//               background: #ffffff;
//             }
//             .bg-img {
//               position: absolute;
//               inset: 0;
//               width: 100%;
//               height: 100%;
//               object-fit: fill;
//             }
//             .field {
//               position: absolute;
//               font-size: 13px;
//               font-weight: 700;
//               color: #0f172a;
//             }
//             .surname { left: 389px; top: 117px; }
//             .firstname { left: 389px; top: 155px; }
//             .middlename { left: 389px; top: 193px; }
//             .gender { left: 389px; top: 230px; }
//             .address { left: 491px; top: 132px; width: 140px; font-size: 11px; line-height: 1.3; }
//             .nin { left: 143px; top: 155px; font-size: 14px; letter-spacing: 1px; }
//             .portrait {
//               position: absolute;
//               left: 638px;
//               top: 104px;
//               width: 113px;
//               height: 143px;
//               object-fit: cover;
//             }
//             .portrait-placeholder {
//               position: absolute;
//               left: 638px;
//               top: 104px;
//               width: 113px;
//               height: 143px;
//               display: flex;
//               align-items: center;
//               justify-content: center;
//               background: #f1f5f9;
//               font-size: 10px;
//             }
//           </style>
//         </head>
//         <body>
//           <div class="slip-wrapper">
//             <img src="${safeTemplateSrc}" class="bg-img" alt="Regular Template" />
//             ${photoHtml}
//             <div class="field surname">${surname}</div>
//             <div class="field firstname">${firstname}</div>
//             <div class="field middlename">${middlename}</div>
//             <div class="field gender">${gender}</div>
//             <div class="field address">${address}</div>
//             <div class="field nin">${safeNin}</div>
//           </div>
//         </body>
//       </html>
//     `;
//   }

//   return `
//     <!DOCTYPE html>
//     <html>
//       <head>
//         <meta charset="utf-8" />
//         <style>
//           body { font-family: Arial, sans-serif; margin: 24px; color: #0f172a; }
//           .card-shell {
//             position: relative;
//             width: 382px;
//             height: 453px;
//             border: 1px solid #cbd5e1;
//             overflow: hidden;
//             background: #ffffff;
//             margin: 0 auto;
//           }
//           .bg-img {
//             position: absolute;
//             inset: 0;
//             width: 100%;
//             height: 100%;
//             object-fit: fill;
//           }
//           .portrait {
//             position: absolute;
//             left: 6px;
//             top: 85px;
//             width: 91px;
//             height: 113px;
//             object-fit: cover;
//           }
//           .portrait-placeholder {
//             position: absolute;
//             left: 6px;
//             top: 85px;
//             width: 91px;
//             height: 113px;
//             display: flex;
//             align-items: center;
//             justify-content: center;
//             background: #f1f5f9;
//             font-size: 10px;
//           }
//           .field {
//             position: absolute;
//             font-size: 12px;
//             font-weight: 700;
//             color: #0f172a;
//           }
//           .surname { left: 105px; top: 152px; }
//           .name-row {
//             position: absolute;
//             left: 105px;
//             top: 174px;
//             display: flex;
//             gap: 8px;
//             font-size: 12px;
//             font-weight: 700;
//             color: #0f172a;
//           }
//           .birthdate { left: 105px; top: 196px; }
//           .gender { left: 174px; top: 196px; }
//           .issue-date { left: 215px; top: 208px; font-size: 10px; }
//           .nin-spaced {
//             position: absolute;
//             left: 76px;
//             top: 256px;
//             font-size: 24px;
//             font-weight: 800;
//             letter-spacing: 3px;
//             color: #000000;
//           }
//           .wm {
//             position: absolute;
//             font-size: 12px;
//             font-weight: 700;
//             color: rgba(150, 150, 150, 0.45);
//           }
//           .wm-1 { left: 32px; top: 215px; transform: rotate(-30deg); }
//           .wm-2 { left: 18px; top: 270px; transform: rotate(-35deg); }
//           .wm-3 { left: 210px; top: 215px; transform: rotate(45deg); }
//           .wm-4 { left: 225px; top: 135px; transform: rotate(180deg); font-size: 9px; }
//         </style>
//       </head>
//       <body>
//         <div class="card-shell">
//           <img src="${safeTemplateSrc}" class="bg-img" alt="NIN Slip Template" />
//           ${photoHtml}
//           <div class="field surname">${surname}</div>
//           <div class="name-row">
//             <span>${firstname}</span>
//             <span>${middlename}</span>
//           </div>
//           <div class="field birthdate">${birthdate}</div>
//           ${slipType === 'nin_premium' ? `<div class="field gender">${gender}</div>` : ''}
//           ${slipType === 'nin_premium' ? `<div class="field issue-date">Issued: ${issueDate}</div>` : ''}
//           <div class="wm wm-1">${safeNin}</div>
//           <div class="wm wm-2">${safeNin}</div>
//           <div class="wm wm-3">${safeNin}</div>
//           <div class="wm wm-4">${safeNin}</div>
//           <div class="nin-spaced">${spacedNin}</div>
//         </div>
//       </body>
//     </html>
//   `;
// };

// export const downloadSlipNative = async (
//   rawSlipType: string | undefined,
//   payload: StoredNinVerification
// ): Promise<void> => {
//   const slipType = normalizeSlipType(rawSlipType);
//   const record = extractNinData(payload);
//   const templateSrc = await resolveTemplateSrc(slipType);
//   const html = buildSlipHtml(slipType, record, templateSrc);

//   if (Platform.OS === 'web') {
//     await Print.printAsync({ html });
//     return;
//   }

//   const { uri } = await Print.printToFileAsync({ html });
//   const canShare = await Sharing.isAvailableAsync();
//   if (canShare) {
//     await Sharing.shareAsync(uri, {
//       mimeType: 'application/pdf',
//       dialogTitle: `Download NIN_${slipType}.pdf`,
//       UTI: 'com.adobe.pdf',
//     });
//   } else {
//     await Print.printAsync({ uri });
//   }
// };




// import { Platform } from 'react-native';
// import * as Print from 'expo-print';
// import * as Sharing from 'expo-sharing';
// import { Asset } from 'expo-asset';
// // If you are on Expo SDK 54+, change this to: 'expo-file-system/legacy'
// import * as FileSystem from 'expo-file-system';

// export type SlipType = 'nin_regular' | 'nin_standard' | 'nin_premium';

// export type NinRecordData = {
//   firstname?: string;
//   middlename?: string;
//   surname?: string;
//   nin?: string;
//   gender?: string;
//   birthdate?: string;
//   telephoneno?: string;
//   residence_address?: string;
//   residence_AdressLine1?: string;
//   residence_town?: string;
//   residence_state?: string;
//   photo?: string;
// };

// export type StoredNinVerification = {
//   success?: boolean;
//   slip?: SlipType | string;
//   profile?: {
//     data?: NinRecordData;
//   } & NinRecordData;
// };

// const TEMPLATE_MODULES: Record<SlipType, number> = {
//   nin_regular: require('../assets/images/nin_regular.png'),
//   nin_standard: require('../assets/images/nin_standard.png'),
//   nin_premium: require('../assets/images/nin_premium.png'),
// };

// const normalizeSlipType = (rawType?: string): SlipType => {
//   if (rawType === 'nin_standard' || rawType === 'nin_premium') {
//     return rawType;
//   }
//   return 'nin_regular';
// };

// const extractNinData = (payload: StoredNinVerification): NinRecordData => {
//   const nested = payload?.profile?.data as any;
//   if (nested && typeof nested === 'object') {
//     // handle profile.data.data nesting as well
//     if (nested.data && typeof nested.data === 'object') {
//       return nested.data as NinRecordData;
//     }
//     return nested as NinRecordData;
//   }
//   if (payload?.profile && typeof payload.profile === 'object') {
//     return payload.profile as NinRecordData;
//   }
//   return {};
// };

// const toDataUriPhoto = (photo?: string): string => {
//   if (!photo) return '';
//   const trimmed = String(photo).replace(/\s+/g, '').trim();
//   if (!trimmed) return '';
//   return trimmed.startsWith('data:image')
//     ? trimmed
//     : `data:image/jpeg;base64,${trimmed}`;
// };

// /* ------------------------------------------------------------------ */
// /*  Template loading (embedded as base64 so the PDF always shows it)   */
// /* ------------------------------------------------------------------ */

// const blobToDataUri = (blob: Blob): Promise<string> =>
//   new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onloadend = () => resolve(String(reader.result));
//     reader.onerror = reject;
//     reader.readAsDataURL(blob);
//   });

// const resolveTemplateUri = async (slipType: SlipType): Promise<string> => {
//   const asset = Asset.fromModule(TEMPLATE_MODULES[slipType]);
//   await asset.downloadAsync();
//   const uri = asset.localUri || asset.uri;

//   // Web: fetch the image and convert it to a data URI
//   if (Platform.OS === 'web') {
//     const res = await fetch(uri);
//     return blobToDataUri(await res.blob());
//   }

//   // Native: read the file and embed as base64
//   const base64 = await FileSystem.readAsStringAsync(uri, {
//     encoding: 'base64' as any, // FileSystem.EncodingType.Base64 on older SDKs
//   });
//   return `data:image/png;base64,${base64}`;
// };

// /* ------------------------------------------------------------------ */
// /*  Formatting helpers                                                 */
// /* ------------------------------------------------------------------ */

// const formatSpacedNin = (rawNin: string): string => {
//   const clean = rawNin.replace(/\s+/g, '');
//   const part1 = clean.slice(0, 4);
//   const part2 = clean.slice(4, 7);
//   const part3 = clean.slice(7, 11);
//   return [part1, part2, part3].filter(Boolean).join('   ');
// };

// const formatIssueDate = (): string => {
//   const today = new Date();
//   const day = String(today.getDate()).padStart(2, '0');
//   const month = String(today.getMonth() + 1).padStart(2, '0');
//   const year = today.getFullYear();
//   return `${day}-${month}-${year}`;
// };

// const escapeHtml = (value: unknown): string =>
//   String(value ?? '')
//     .replace(/&/g, '&amp;')
//     .replace(/</g, '&lt;')
//     .replace(/>/g, '&gt;')
//     .replace(/"/g, '&quot;');

// /* ------------------------------------------------------------------ */
// /*  HTML builder                                                       */
// /* ------------------------------------------------------------------ */

// const BASE_CSS = `
//   @page { margin: 0; }
//   html, body { margin: 0; padding: 0; }
//   * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
//   body { font-family: Arial, sans-serif; color: #0f172a; }
// `;

// const buildSlipHtml = (
//   slipType: SlipType,
//   record: NinRecordData,
//   templateUri: string
// ): string => {
//   const surname = escapeHtml((record.surname ?? '').toUpperCase());
//   const firstname = escapeHtml((record.firstname ?? '').toUpperCase());
//   const middlename = escapeHtml((record.middlename ?? '').toUpperCase());
//   const gender = escapeHtml((record.gender ?? '').toUpperCase());
//   const birthdate = escapeHtml(record.birthdate ?? '');
//   const rawNin = String(record.nin ?? '').trim();
//   const safeNin = escapeHtml(rawNin);
//   const spacedNin = escapeHtml(formatSpacedNin(rawNin));
//   const address = escapeHtml(
//     record.residence_address || record.residence_AdressLine1 || ''
//   );
//   const photoUri = toDataUriPhoto(record.photo);
//   const issueDate = escapeHtml(formatIssueDate());
//   // data URIs contain no characters that break an attribute, so no escaping needed
//   const safeTemplateUri = templateUri;

//   const photoHtml = photoUri
//     ? `<img src="${photoUri}" class="portrait" alt="NIN Portrait" />`
//     : `<div class="portrait-placeholder">NO PHOTO</div>`;

//   /* ---------------------------- REGULAR ---------------------------- */
//   if (slipType === 'nin_regular') {
//     return `
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <meta charset="utf-8" />
//           <style>
//             ${BASE_CSS}
//             .slip-wrapper {
//               position: relative;
//               width: 793px;
//               height: 374px;
//               overflow: hidden;
//               background: #ffffff;
//             }
//             .bg-img {
//               position: absolute;
//               top: 0; left: 0; right: 0; bottom: 0;
//               width: 100%;
//               height: 100%;
//               object-fit: fill;
//             }
//             .field {
//               position: absolute;
//               font-size: 13px;
//               font-weight: 700;
//               color: #0f172a;
//             }
//             .surname { left: 389px; top: 117px; }
//             .firstname { left: 389px; top: 155px; }
//             .middlename { left: 389px; top: 193px; }
//             .gender { left: 389px; top: 230px; }
//             .address { left: 491px; top: 132px; width: 140px; font-size: 11px; line-height: 1.3; }
//             .nin { left: 143px; top: 155px; font-size: 14px; letter-spacing: 1px; }
//             .portrait {
//               position: absolute;
//               left: 638px;
//               top: 104px;
//               width: 113px;
//               height: 143px;
//               object-fit: cover;
//             }
//             .portrait-placeholder {
//               position: absolute;
//               left: 638px;
//               top: 104px;
//               width: 113px;
//               height: 143px;
//               display: flex;
//               align-items: center;
//               justify-content: center;
//               background: #f1f5f9;
//               font-size: 10px;
//             }
//           </style>
//         </head>
//         <body>
//           <div class="slip-wrapper">
//             <img src="${safeTemplateUri}" class="bg-img" alt="Regular Template" />
//             ${photoHtml}
//             <div class="field surname">${surname}</div>
//             <div class="field firstname">${firstname}</div>
//             <div class="field middlename">${middlename}</div>
//             <div class="field gender">${gender}</div>
//             <div class="field address">${address}</div>
//             <div class="field nin">${safeNin}</div>
//           </div>
//         </body>
//       </html>
//     `;
//   }

//   /* ------------------- STANDARD / PREMIUM (card) ------------------- */
//   return `
//     <!DOCTYPE html>
//     <html>
//       <head>
//         <meta charset="utf-8" />
//         <style>
//           ${BASE_CSS}
//           body { padding-top: 20px; }
//           .card-shell {
//             position: relative;
//             width: 382px;
//             height: 453px;
//             overflow: hidden;
//             background: #ffffff;
//             margin: 0 auto;
//           }
//           .bg-img {
//             position: absolute;
//             top: 0; left: 0; right: 0; bottom: 0;
//             width: 100%;
//             height: 100%;
//             object-fit: fill;
//           }
//           .portrait {
//             position: absolute;
//             left: 6px;
//             top: 85px;
//             width: 91px;
//             height: 113px;
//             object-fit: cover;
//           }
//           .portrait-placeholder {
//             position: absolute;
//             left: 6px;
//             top: 85px;
//             width: 91px;
//             height: 113px;
//             display: flex;
//             align-items: center;
//             justify-content: center;
//             background: #f1f5f9;
//             font-size: 10px;
//           }
//           .field {
//             position: absolute;
//             font-size: 12px;
//             font-weight: 700;
//             color: #0f172a;
//           }
//           .surname { left: 105px; top: 152px; }
//           .name-row {
//             position: absolute;
//             left: 105px;
//             top: 174px;
//             display: flex;
//             gap: 8px;
//             font-size: 12px;
//             font-weight: 700;
//             color: #0f172a;
//           }
//           .birthdate { left: 105px; top: 196px; }
//           .gender { left: 174px; top: 196px; }
//           .issue-date { left: 215px; top: 208px; font-size: 10px; }
//           .nin-spaced {
//             position: absolute;
//             left: 76px;
//             top: 256px;
//             font-size: 24px;
//             font-weight: 800;
//             letter-spacing: 3px;
//             color: #000000;
//           }
//           .wm {
//             position: absolute;
//             font-size: 12px;
//             font-weight: 700;
//             color: rgba(150, 150, 150, 0.45);
//           }
//           .wm-1 { left: 32px; top: 215px; transform: rotate(-30deg); }
//           .wm-2 { left: 18px; top: 270px; transform: rotate(-35deg); }
//           .wm-3 { left: 210px; top: 215px; transform: rotate(45deg); }
//           .wm-4 { left: 225px; top: 135px; transform: rotate(180deg); font-size: 9px; }
//         </style>
//       </head>
//       <body>
//         <div class="card-shell">
//           <img src="${safeTemplateUri}" class="bg-img" alt="NIN Slip Template" />
//           ${photoHtml}
//           <div class="field surname">${surname}</div>
//           <div class="name-row">
//             <span>${firstname}</span>
//             <span>${middlename}</span>
//           </div>
//           <div class="field birthdate">${birthdate}</div>
//           ${slipType === 'nin_premium' ? `<div class="field gender">${gender}</div>` : ''}
//           ${slipType === 'nin_premium' ? `<div class="field issue-date">Issued: ${issueDate}</div>` : ''}
//           <div class="wm wm-1">${safeNin}</div>
//           <div class="wm wm-2">${safeNin}</div>
//           <div class="wm wm-3">${safeNin}</div>
//           <div class="wm wm-4">${safeNin}</div>
//           <div class="nin-spaced">${spacedNin}</div>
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

// export const downloadSlipNative = async (
//   rawSlipType: string | undefined,
//   payload: StoredNinVerification
// ): Promise<void> => {
//   const slipType = normalizeSlipType(rawSlipType);
//   const record = extractNinData(payload);
//   const templateUri = await resolveTemplateUri(slipType);
//   const html = buildSlipHtml(slipType, record, templateUri);

//   // Web: print the slip HTML from a hidden iframe -> choose "Save as PDF"
//   if (Platform.OS === 'web') {
//     await printHtmlOnWeb(html, `NIN_${slipType}_${record.nin ?? ''}`);
//     return;
//   }

//   // Android / iOS: render a real PDF and open the share sheet
//   const { uri } = await Print.printToFileAsync({
//     html,
//     width: slipType === 'nin_regular' ? 842 : 420,
//     height: slipType === 'nin_regular' ? 420 : 520,
//   });

//   if (await Sharing.isAvailableAsync()) {
//     await Sharing.shareAsync(uri, {
//       mimeType: 'application/pdf',
//       dialogTitle: `Download NIN_${slipType}.pdf`,
//       UTI: 'com.adobe.pdf',
//     });
//   } else {
//     await Print.printAsync({ uri });
//   }
// };





// import { Platform } from 'react-native';
// import * as Print from 'expo-print';
// import { savePdfToDevice } from './savePdfToDevice';
// import { Asset } from 'expo-asset';
// // Expo SDK 54+: 'expo-file-system/legacy'. On SDK 53 or older, use 'expo-file-system'.
// import * as FileSystem from 'expo-file-system/legacy';

// export type SlipType = 'nin_regular' | 'nin_standard' | 'nin_premium';

// export type NinRecordData = {
//   firstname?: string;
//   middlename?: string;
//   surname?: string;
//   nin?: string;
//   gender?: string;
//   birthdate?: string;
//   telephoneno?: string;
//   residence_address?: string;
//   residence_AdressLine1?: string;
//   residence_town?: string;
//   residence_state?: string;
//   photo?: string;
// };

// export type StoredNinVerification = {
//   success?: boolean;
//   slip?: SlipType | string;
//   profile?: {
//     data?: NinRecordData;
//   } & NinRecordData;
// };

// const TEMPLATE_MODULES: Record<SlipType, number> = {
//   nin_regular: require('../assets/images/nin_regular.png'),
//   nin_standard: require('../assets/images/nin_standard.png'),
//   nin_premium: require('../assets/images/nin_premium.png'),
// };

// const normalizeSlipType = (rawType?: string): SlipType => {
//   if (rawType === 'nin_standard' || rawType === 'nin_premium') {
//     return rawType;
//   }
//   return 'nin_regular';
// };

// const extractNinData = (payload: StoredNinVerification): NinRecordData => {
//   const nested = payload?.profile?.data as any;
//   if (nested && typeof nested === 'object') {
//     // handle profile.data.data nesting as well
//     if (nested.data && typeof nested.data === 'object') {
//       return nested.data as NinRecordData;
//     }
//     return nested as NinRecordData;
//   }
//   if (payload?.profile && typeof payload.profile === 'object') {
//     return payload.profile as NinRecordData;
//   }
//   return {};
// };

// const toDataUriPhoto = (photo?: string): string => {
//   if (!photo) return '';
//   const trimmed = String(photo).replace(/\s+/g, '').trim();
//   if (!trimmed) return '';
//   return trimmed.startsWith('data:image')
//     ? trimmed
//     : `data:image/jpeg;base64,${trimmed}`;
// };

// /* ------------------------------------------------------------------ */
// /*  Template loading (embedded as base64 so the PDF always shows it)   */
// /* ------------------------------------------------------------------ */

// const blobToDataUri = (blob: Blob): Promise<string> =>
//   new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onloadend = () => resolve(String(reader.result));
//     reader.onerror = reject;
//     reader.readAsDataURL(blob);
//   });

// const resolveTemplateUri = async (slipType: SlipType): Promise<string> => {
//   const asset = Asset.fromModule(TEMPLATE_MODULES[slipType]);
//   await asset.downloadAsync();
//   const uri = asset.localUri || asset.uri;

//   // Web: fetch the image and convert it to a data URI
//   if (Platform.OS === 'web') {
//     const res = await fetch(uri);
//     return blobToDataUri(await res.blob());
//   }

//   // Native: read the file and embed as base64
//   const base64 = await FileSystem.readAsStringAsync(uri, {
//     encoding: FileSystem.EncodingType.Base64,
//   });
//   return `data:image/png;base64,${base64}`;
// };

// /* ------------------------------------------------------------------ */
// /*  Formatting helpers                                                 */
// /* ------------------------------------------------------------------ */

// const formatSpacedNin = (rawNin: string): string => {
//   const clean = rawNin.replace(/\s+/g, '');
//   const part1 = clean.slice(0, 4);
//   const part2 = clean.slice(4, 7);
//   const part3 = clean.slice(7, 11);
//   return [part1, part2, part3].filter(Boolean).join('   ');
// };

// const formatIssueDate = (): string => {
//   const today = new Date();
//   const day = String(today.getDate()).padStart(2, '0');
//   const month = String(today.getMonth() + 1).padStart(2, '0');
//   const year = today.getFullYear();
//   return `${day}-${month}-${year}`;
// };

// const escapeHtml = (value: unknown): string =>
//   String(value ?? '')
//     .replace(/&/g, '&amp;')
//     .replace(/</g, '&lt;')
//     .replace(/>/g, '&gt;')
//     .replace(/"/g, '&quot;');

// /* ------------------------------------------------------------------ */
// /*  HTML builder                                                       */
// /* ------------------------------------------------------------------ */

// const BASE_CSS = `
//   @page { margin: 0; }
//   html, body { margin: 0; padding: 0; }
//   * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
//   body { font-family: Arial, sans-serif; color: #0f172a; }
// `;

// const buildSlipHtml = (
//   slipType: SlipType,
//   record: NinRecordData,
//   templateUri: string
// ): string => {
//   const surname = escapeHtml((record.surname ?? '').toUpperCase());
//   const firstname = escapeHtml((record.firstname ?? '').toUpperCase());
//   const middlename = escapeHtml((record.middlename ?? '').toUpperCase());
//   const gender = escapeHtml((record.gender ?? '').toUpperCase());
//   const birthdate = escapeHtml(record.birthdate ?? '');
//   const rawNin = String(record.nin ?? '').trim();
//   const safeNin = escapeHtml(rawNin);
//   const spacedNin = escapeHtml(formatSpacedNin(rawNin));
//   const address = escapeHtml(
//     record.residence_address || record.residence_AdressLine1 || ''
//   );
//   const photoUri = toDataUriPhoto(record.photo);
//   const issueDate = escapeHtml(formatIssueDate());
//   // data URIs contain no characters that break an attribute, so no escaping needed
//   const safeTemplateUri = templateUri;

//   const photoHtml = photoUri
//     ? `<img src="${photoUri}" class="portrait" alt="NIN Portrait" />`
//     : `<div class="portrait-placeholder">NO PHOTO</div>`;

//   /* ---------------------------- REGULAR ---------------------------- */
//   if (slipType === 'nin_regular') {
//     return `
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <meta charset="utf-8" />
//           <style>
//             ${BASE_CSS}
//             .slip-wrapper {
//               position: relative;
//               width: 793px;
//               height: 374px;
//               overflow: hidden;
//               background: #ffffff;
//             }
//             .bg-img {
//               position: absolute;
//               top: 0; left: 0; right: 0; bottom: 0;
//               width: 100%;
//               height: 100%;
//               object-fit: fill;
//             }
//             .field {
//               position: absolute;
//               font-size: 13px;
//               font-weight: 700;
//               color: #0f172a;
//             }
//             .surname { left: 389px; top: 117px; }
//             .firstname { left: 389px; top: 155px; }
//             .middlename { left: 389px; top: 193px; }
//             .gender { left: 389px; top: 230px; }
//             .address { left: 491px; top: 132px; width: 140px; font-size: 11px; line-height: 1.3; }
//             .nin { left: 143px; top: 155px; font-size: 14px; letter-spacing: 1px; }
//             .portrait {
//               position: absolute;
//               left: 638px;
//               top: 104px;
//               width: 113px;
//               height: 143px;
//               object-fit: cover;
//             }
//             .portrait-placeholder {
//               position: absolute;
//               left: 638px;
//               top: 104px;
//               width: 113px;
//               height: 143px;
//               display: flex;
//               align-items: center;
//               justify-content: center;
//               background: #f1f5f9;
//               font-size: 10px;
//             }
//           </style>
//         </head>
//         <body>
//           <div class="slip-wrapper">
//             <img src="${safeTemplateUri}" class="bg-img" alt="Regular Template" />
//             ${photoHtml}
//             <div class="field surname">${surname}</div>
//             <div class="field firstname">${firstname}</div>
//             <div class="field middlename">${middlename}</div>
//             <div class="field gender">${gender}</div>
//             <div class="field address">${address}</div>
//             <div class="field nin">${safeNin}</div>
//           </div>
//         </body>
//       </html>
//     `;
//   }

//   /* ------------------- STANDARD / PREMIUM (card) ------------------- */
//   return `
//     <!DOCTYPE html>
//     <html>
//       <head>
//         <meta charset="utf-8" />
//         <style>
//           ${BASE_CSS}
//           body { padding-top: 20px; }
//           .card-shell {
//             position: relative;
//             width: 382px;
//             height: 453px;
//             overflow: hidden;
//             background: #ffffff;
//             margin: 0 auto;
//           }
//           .bg-img {
//             position: absolute;
//             top: 0; left: 0; right: 0; bottom: 0;
//             width: 100%;
//             height: 100%;
//             object-fit: fill;
//           }
//           .portrait {
//             position: absolute;
//             left: 6px;
//             top: 85px;
//             width: 91px;
//             height: 113px;
//             object-fit: cover;
//           }
//           .portrait-placeholder {
//             position: absolute;
//             left: 6px;
//             top: 85px;
//             width: 91px;
//             height: 113px;
//             display: flex;
//             align-items: center;
//             justify-content: center;
//             background: #f1f5f9;
//             font-size: 10px;
//           }
//           .field {
//             position: absolute;
//             font-size: 12px;
//             font-weight: 700;
//             color: #0f172a;
//           }
//           .surname { left: 105px; top: 152px; }
//           .name-row {
//             position: absolute;
//             left: 105px;
//             top: 174px;
//             display: flex;
//             gap: 8px;
//             font-size: 12px;
//             font-weight: 700;
//             color: #0f172a;
//           }
//           .birthdate { left: 105px; top: 196px; }
//           .gender { left: 174px; top: 196px; }
//           .issue-date { left: 215px; top: 208px; font-size: 10px; }
//           .nin-spaced {
//             position: absolute;
//             left: 76px;
//             top: 256px;
//             font-size: 24px;
//             font-weight: 800;
//             letter-spacing: 3px;
//             color: #000000;
//           }
//           .wm {
//             position: absolute;
//             font-size: 12px;
//             font-weight: 700;
//             color: rgba(150, 150, 150, 0.45);
//           }
//           .wm-1 { left: 32px; top: 215px; transform: rotate(-30deg); }
//           .wm-2 { left: 18px; top: 270px; transform: rotate(-35deg); }
//           .wm-3 { left: 210px; top: 215px; transform: rotate(45deg); }
//           .wm-4 { left: 225px; top: 135px; transform: rotate(180deg); font-size: 9px; }
//         </style>
//       </head>
//       <body>
//         <div class="card-shell">
//           <img src="${safeTemplateUri}" class="bg-img" alt="NIN Slip Template" />
//           ${photoHtml}
//           <div class="field surname">${surname}</div>
//           <div class="name-row">
//             <span>${firstname}</span>
//             <span>${middlename}</span>
//           </div>
//           <div class="field birthdate">${birthdate}</div>
//           ${slipType === 'nin_premium' ? `<div class="field gender">${gender}</div>` : ''}
//           ${slipType === 'nin_premium' ? `<div class="field issue-date">Issued: ${issueDate}</div>` : ''}
//           <div class="wm wm-1">${safeNin}</div>
//           <div class="wm wm-2">${safeNin}</div>
//           <div class="wm wm-3">${safeNin}</div>
//           <div class="wm wm-4">${safeNin}</div>
//           <div class="nin-spaced">${spacedNin}</div>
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

// export const downloadSlipNative = async (
//   rawSlipType: string | undefined,
//   payload: StoredNinVerification
// ): Promise<string | null> => {
//   const slipType = normalizeSlipType(rawSlipType);
//   const record = extractNinData(payload);
//   const templateUri = await resolveTemplateUri(slipType);
//   const html = buildSlipHtml(slipType, record, templateUri);

//   // Web: print the slip HTML from a hidden iframe -> choose "Save as PDF"
//   if (Platform.OS === 'web') {
//     await printHtmlOnWeb(html, `NIN_${slipType}_${record.nin ?? ''}`);
//     return null;
//   }

//   // Android / iOS: render a real PDF and save it to the phone
//   const { uri, base64 } = await Print.printToFileAsync({
//     base64: true,
//     html,
//     width: slipType === 'nin_regular' ? 842 : 420,
//     height: slipType === 'nin_regular' ? 420 : 520,
//   });

//   return savePdfToDevice(uri, `NIN_${slipType}_${record.nin ?? Date.now()}`, base64);
// };






// import { Platform } from 'react-native';
// import * as Print from 'expo-print';
// import { savePdfToDevice } from './savePdfToDevice';
// import { Asset } from 'expo-asset';
// // Expo SDK 54+: 'expo-file-system/legacy'. On SDK 53 or older, use 'expo-file-system'.
// import * as FileSystem from 'expo-file-system/legacy';

// export type SlipType = 'nin_regular' | 'nin_standard' | 'nin_premium';

// export type NinRecordData = {
//   firstname?: string;
//   middlename?: string;
//   surname?: string;
//   nin?: string;
//   gender?: string;
//   birthdate?: string;
//   telephoneno?: string;
//   residence_address?: string;
//   residence_AdressLine1?: string;
//   residence_town?: string;
//   residence_state?: string;
//   photo?: string;
// };

// export type StoredNinVerification = {
//   success?: boolean;
//   slip?: SlipType | string;
//   profile?: {
//     data?: NinRecordData;
//   } & NinRecordData;
// };

// const TEMPLATE_MODULES: Record<SlipType, number> = {
//   nin_regular: require('../assets/images/nin_regular.png'),
//   nin_standard: require('../assets/images/nin_standard.png'),
//   nin_premium: require('../assets/images/nin_premium.jpeg'),
// };

// // Page size (CSS px) for each slip. The same values are used for the HTML
// // body and for the PDF page, so the PDF is never blank or oversized.
// const PAGE_SIZE: Record<SlipType, { width: number; height: number }> = {
//   nin_regular: { width: 794, height: 375 },
//   nin_standard: { width: 382, height: 453 },
//   nin_premium: { width: 382, height: 453 },
// };

// const normalizeSlipType = (rawType?: string): SlipType => {
//   if (rawType === 'nin_standard' || rawType === 'nin_premium') {
//     return rawType;
//   }
//   return 'nin_regular';
// };

// const extractNinData = (payload: StoredNinVerification): NinRecordData => {
//   const nested = payload?.profile?.data as any;
//   if (nested && typeof nested === 'object') {
//     // handle profile.data.data nesting as well
//     if (nested.data && typeof nested.data === 'object') {
//       return nested.data as NinRecordData;
//     }
//     return nested as NinRecordData;
//   }
//   if (payload?.profile && typeof payload.profile === 'object') {
//     return payload.profile as NinRecordData;
//   }
//   return {};
// };

// const toDataUriPhoto = (photo?: string): string => {
//   if (!photo) return '';
//   const trimmed = String(photo).replace(/\s+/g, '').trim();
//   if (!trimmed) return '';
//   return trimmed.startsWith('data:image')
//     ? trimmed
//     : `data:image/jpeg;base64,${trimmed}`;
// };

// /* ------------------------------------------------------------------ */
// /*  Template loading (embedded as base64 so the PDF always shows it)   */
// /* ------------------------------------------------------------------ */

// const blobToDataUri = (blob: Blob): Promise<string> =>
//   new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onloadend = () => resolve(String(reader.result));
//     reader.onerror = reject;
//     reader.readAsDataURL(blob);
//   });

// const resolveTemplateUri = async (slipType: SlipType): Promise<string> => {
//   const asset = Asset.fromModule(TEMPLATE_MODULES[slipType]);
//   await asset.downloadAsync();
//   const uri = asset.localUri || asset.uri;

//   // Web: fetch the image and convert it to a data URI
//   if (Platform.OS === 'web') {
//     const res = await fetch(uri);
//     return blobToDataUri(await res.blob());
//   }

//   // Native: read the file and embed as base64
//   const base64 = await FileSystem.readAsStringAsync(uri, {
//     encoding: FileSystem.EncodingType.Base64,
//   });
//   return `data:image/png;base64,${base64}`;
// };

// /* ------------------------------------------------------------------ */
// /*  Formatting helpers                                                 */
// /* ------------------------------------------------------------------ */

// const formatSpacedNin = (rawNin: string): string => {
//   const clean = rawNin.replace(/\s+/g, '');
//   const part1 = clean.slice(0, 4);
//   const part2 = clean.slice(4, 7);
//   const part3 = clean.slice(7, 11);
//   return [part1, part2, part3].filter(Boolean).join('   ');
// };

// const formatIssueDate = (): string => {
//   const today = new Date();
//   const day = String(today.getDate()).padStart(2, '0');
//   const month = String(today.getMonth() + 1).padStart(2, '0');
//   const year = today.getFullYear();
//   return `${day}-${month}-${year}`;
// };

// const escapeHtml = (value: unknown): string =>
//   String(value ?? '')
//     .replace(/&/g, '&amp;')
//     .replace(/</g, '&lt;')
//     .replace(/>/g, '&gt;')
//     .replace(/"/g, '&quot;');

// /* ------------------------------------------------------------------ */
// /*  HTML builder                                                       */
// /* ------------------------------------------------------------------ */

// // Explicit width/height on html + body is what stops the PDF from being blank
// // (all slip content is position:absolute, so body would otherwise be 0px tall).
// const baseCss = (w: number, h: number): string => `
//   @page { size: ${w}px ${h}px; margin: 0; }
//   html, body {
//     margin: 0;
//     padding: 0;
//     width: ${w}px;
//     height: ${h}px;
//     overflow: hidden;
//     background: #ffffff;
//   }
//   * {
//     -webkit-print-color-adjust: exact;
//     print-color-adjust: exact;
//     box-sizing: border-box;
//   }
//   body { font-family: Arial, sans-serif; color: #0f172a; }
// `;

// const buildSlipHtml = (
//   slipType: SlipType,
//   record: NinRecordData,
//   templateUri: string
// ): string => {
//   const page = PAGE_SIZE[slipType];
//   const surname = escapeHtml((record.surname ?? '').toUpperCase());
//   const firstname = escapeHtml((record.firstname ?? '').toUpperCase());
//   const middlename = escapeHtml((record.middlename ?? '').toUpperCase());
//   const gender = escapeHtml((record.gender ?? '').toUpperCase());
//   const birthdate = escapeHtml(record.birthdate ?? '');
//   const rawNin = String(record.nin ?? '').trim();
//   const safeNin = escapeHtml(rawNin);
//   const spacedNin = escapeHtml(formatSpacedNin(rawNin));
//   const address = escapeHtml(
//     record.residence_address || record.residence_AdressLine1 || ''
//   );
//   const photoUri = toDataUriPhoto(record.photo);
//   const issueDate = escapeHtml(formatIssueDate());
//   // data URIs contain no characters that break an attribute, so no escaping needed
//   const safeTemplateUri = templateUri;

//   const photoHtml = photoUri
//     ? `<img src="${photoUri}" class="portrait" alt="NIN Portrait" />`
//     : `<div class="portrait-placeholder">NO PHOTO</div>`;

//   /* ---------------------------- REGULAR ---------------------------- */
//   if (slipType === 'nin_regular') {
//     return `
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <meta charset="utf-8" />
//           <style>
//             ${baseCss(page.width, page.height)}
//             .slip-wrapper {
//               position: relative;
//               width: 793px;
//               height: 374px;
//               overflow: hidden;
//               background: #ffffff;
//             }
//             .bg-img {
//               position: absolute;
//               top: 0; left: 0; right: 0; bottom: 0;
//               width: 100%;
//               height: 100%;
//               object-fit: fill;
//             }
//             .field {
//               position: absolute;
//               font-size: 13px;
//               font-weight: 700;
//               color: #0f172a;
//             }
//             .surname { left: 389px; top: 117px; }
//             .firstname { left: 389px; top: 155px; }
//             .middlename { left: 389px; top: 193px; }
//             .gender { left: 389px; top: 230px; }
//             .address { left: 491px; top: 132px; width: 140px; font-size: 10px; line-height: 1.3; }
//             .nin { left: 143px; top: 155px; font-size: 12px; letter-spacing: 0.3px; }
//             .portrait {
//               position: absolute;
//               left: 638px;
//               top: 104px;
//               width: 113px;
//               height: 143px;
//               object-fit: cover;
//             }
//             .portrait-placeholder {
//               position: absolute;
//               left: 638px;
//               top: 104px;
//               width: 113px;
//               height: 143px;
//               display: flex;
//               align-items: center;
//               justify-content: center;
//               background: #f1f5f9;
//               font-size: 10px;
//             }
//           </style>
//         </head>
//         <body>
//           <div class="slip-wrapper">
//             <img src="${safeTemplateUri}" class="bg-img" alt="Regular Template" />
//             ${photoHtml}
//             <div class="field surname">${surname}</div>
//             <div class="field firstname">${firstname}</div>
//             <div class="field middlename">${middlename}</div>
//             <div class="field gender">${gender}</div>
//             <div class="field address">${address}</div>
//             <div class="field nin">${safeNin}</div>
//           </div>
//         </body>
//       </html>
//     `;
//   }

//   /* ------------------- STANDARD / PREMIUM (card) ------------------- */
//   return `
//     <!DOCTYPE html>
//     <html>
//       <head>
//         <meta charset="utf-8" />
//         <style>
//           ${baseCss(page.width, page.height)}
//           .card-shell {
//             position: relative;
//             width: 382px;
//             height: 453px;
//             overflow: hidden;
//             background: #ffffff;
//             margin: 0;
//           }
//           .bg-img {
//             position: absolute;
//             top: 0; left: 0; right: 0; bottom: 0;
//             width: 100%;
//             height: 100%;
//             object-fit: fill;
//           }
//           .portrait {
//             position: absolute;
//             left: 6px;
//             top: 53px;
//             width: 89px;
//             height: 111px;
//             object-fit: cover;
//           }
//           .portrait-placeholder {
//             position: absolute;
//             left: 6px;
//             top: 54px;
//             width: 89px;
//             height: 111px;
//             display: flex;
//             align-items: center;
//             justify-content: center;
//             background: #f1f5f9;
//             font-size: 10px;
//           }
//           .field {
//             position: absolute;
//             font-size: 11px;
//             font-weight: 700;
//             color: #0f172a;
//           }
//           .surname { left: 109px; top: 68px; font-size: 11px; }
//           .name-row {
//             position: absolute;
//             left: 109px;
//             top: 97px;
//             display: flex;
//             gap: 8px;
//             font-size: 11px;
//             font-weight: 700;
//             color: #0f172a;
//           }
//           .birthdate { left: 109px; top: 129px; font-size: 11px; }
//           .gender { left: 174px; top: 196px; }
//           .issue-date { left: 215px; top: 208px; font-size: 10px; }
//           .nin-spaced {
//             position: absolute;
//             left: 91px;
//             top: 182px;
//             font-size: 24px;
//             font-weight: 800;
//             letter-spacing: 3px;
//             color: #000000;
//           }
//           .wm {
//             position: absolute;
//             font-size: 12px;
//             font-weight: 700;
//             color: rgba(150, 150, 150, 0.45);
//           }
//           .wm-1 { left: 32px; top: 180px; transform: rotate(-30deg); }
//           .wm-2 { left: 18px; top: 235px; transform: rotate(-35deg); }
//           .wm-3 { left: 210px; top: 180px; transform: rotate(45deg); }
//           .wm-4 { left: 225px; top: 100px; transform: rotate(180deg); font-size: 9px; }
//         </style>
//       </head>
//       <body>
//         <div class="card-shell">
//           <img src="${safeTemplateUri}" class="bg-img" alt="NIN Slip Template" />
//           ${photoHtml}
//           <div class="field surname">${surname}</div>
//           <div class="name-row">
//             <span>${firstname}</span>
//             <span>${middlename}</span>
//           </div>
//           <div class="field birthdate">${birthdate}</div>
//           ${slipType === 'nin_premium' ? `<div class="field gender">${gender}</div>` : ''}
//           ${slipType === 'nin_premium' ? `<div class="field issue-date">Issued: ${issueDate}</div>` : ''}
//           <div class="wm wm-1">${safeNin}</div>
//           <div class="wm wm-2">${safeNin}</div>
//           <div class="wm wm-3">${safeNin}</div>
//           <div class="wm wm-4">${safeNin}</div>
//           <div class="nin-spaced">${spacedNin}</div>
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

// export const downloadSlipNative = async (
//   rawSlipType: string | undefined,
//   payload: StoredNinVerification
// ): Promise<string | null> => {
//   const slipType = normalizeSlipType(rawSlipType);
//   const record = extractNinData(payload);
//   const templateUri = await resolveTemplateUri(slipType);
//   const html = buildSlipHtml(slipType, record, templateUri);

//   // Web: print the slip HTML from a hidden iframe -> choose "Save as PDF"
//   if (Platform.OS === 'web') {
//     await printHtmlOnWeb(html, `NIN_${slipType}_${record.nin ?? ''}`);
//     return null;
//   }

//   // Android / iOS: render a real PDF (page size = slip size) and save it
//   const { uri, base64 } = await Print.printToFileAsync({
//     base64: true,
//     html,
//     width: PAGE_SIZE[slipType].width,
//     height: PAGE_SIZE[slipType].height,
//   });

//   return savePdfToDevice(
//     uri,
//     `NIN_${slipType}_${record.nin ?? Date.now()}`,
//     base64
//   );
// };









import { Platform } from 'react-native';
import * as Print from 'expo-print';
import { savePdfToDevice } from './savePdfToDevice';
import { Asset } from 'expo-asset';
// Expo SDK 54+: 'expo-file-system/legacy'. On SDK 53 or older, use 'expo-file-system'.
import * as FileSystem from 'expo-file-system/legacy';

export type SlipType = 'nin_regular' | 'nin_standard' | 'nin_premium';

export type NinRecordData = {
  firstname?: string;
  middlename?: string;
  surname?: string;
  nin?: string;
  gender?: string;
  birthdate?: string;
  telephoneno?: string;
  residence_address?: string;
  residence_AdressLine1?: string;
  residence_town?: string;
  residence_state?: string;
  photo?: string;
};

export type StoredNinVerification = {
  success?: boolean;
  slip?: SlipType | string;
  profile?: {
    data?: NinRecordData;
  } & NinRecordData;
};

const TEMPLATE_MODULES: Record<SlipType, number> = {
  nin_regular: require('../assets/images/nin_regular.png'),
  nin_standard: require('../assets/images/nin_standard.png'),
  nin_premium: require('../assets/images/nin_premium.jpeg'),
};

// Must match the real file type of each template image above.
const TEMPLATE_MIME: Record<SlipType, string> = {
  nin_regular: 'image/png',
  nin_standard: 'image/png',
  nin_premium: 'image/jpeg',
};

// Page size (CSS px) for each slip. The same values are used for the HTML
// body and for the PDF page, so the PDF is never blank or oversized.
const PAGE_SIZE: Record<SlipType, { width: number; height: number }> = {
  nin_regular: { width: 794, height: 375 },
  nin_standard: { width: 382, height: 453 },
  nin_premium: { width: 382, height: 453 },
};

const normalizeSlipType = (rawType?: string): SlipType => {
  if (rawType === 'nin_standard' || rawType === 'nin_premium') {
    return rawType;
  }
  return 'nin_regular';
};

const extractNinData = (payload: StoredNinVerification): NinRecordData => {
  const nested = payload?.profile?.data as any;
  if (nested && typeof nested === 'object') {
    // handle profile.data.data nesting as well
    if (nested.data && typeof nested.data === 'object') {
      return nested.data as NinRecordData;
    }
    return nested as NinRecordData;
  }
  if (payload?.profile && typeof payload.profile === 'object') {
    return payload.profile as NinRecordData;
  }
  return {};
};

const toDataUriPhoto = (photo?: string): string => {
  if (!photo) return '';
  const trimmed = String(photo).replace(/\s+/g, '').trim();
  if (!trimmed) return '';
  return trimmed.startsWith('data:image')
    ? trimmed
    : `data:image/jpeg;base64,${trimmed}`;
};

/* ------------------------------------------------------------------ */
/*  Template loading (embedded as base64 so the PDF always shows it)   */
/* ------------------------------------------------------------------ */

const blobToDataUri = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

const resolveTemplateUri = async (slipType: SlipType): Promise<string> => {
  const asset = Asset.fromModule(TEMPLATE_MODULES[slipType]);
  await asset.downloadAsync();
  const uri = asset.localUri || asset.uri;

  // Web: fetch the image and convert it to a data URI
  if (Platform.OS === 'web') {
    const res = await fetch(uri);
    return blobToDataUri(await res.blob());
  }

  // Native: read the file and embed as base64
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return `data:${TEMPLATE_MIME[slipType]};base64,${base64}`;
};

/* ------------------------------------------------------------------ */
/*  Formatting helpers                                                 */
/* ------------------------------------------------------------------ */

const formatSpacedNin = (rawNin: string): string => {
  const clean = rawNin.replace(/\s+/g, '');
  const part1 = clean.slice(0, 4);
  const part2 = clean.slice(4, 7);
  const part3 = clean.slice(7, 11);
  return [part1, part2, part3].filter(Boolean).join('   ');
};

const formatIssueDate = (): string => {
  const today = new Date();
  const day = String(today.getDate()).padStart(2, '0');
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const year = today.getFullYear();
  return `${day}-${month}-${year}`;
};

const escapeHtml = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/* ------------------------------------------------------------------ */
/*  Shared CSS + prepared values                                       */
/* ------------------------------------------------------------------ */

// Explicit width/height on html + body is what stops the PDF from being blank
// (all slip content is position:absolute, so body would otherwise be 0px tall).
const baseCss = (w: number, h: number): string => `
  @page { size: ${w}px ${h}px; margin: 0; }
  html, body {
    margin: 0;
    padding: 0;
    width: ${w}px;
    height: ${h}px;
    overflow: hidden;
    background: #ffffff;
  }
  * {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
    box-sizing: border-box;
  }
  body { font-family: Arial, sans-serif; color: #0f172a; }
`;

type SlipValues = {
  surname: string;
  firstname: string;
  middlename: string;
  gender: string;
  birthdate: string;
  safeNin: string;
  spacedNin: string;
  address: string;
  issueDate: string;
  photoHtml: string;
  templateUri: string;
};

const prepareValues = (
  record: NinRecordData,
  templateUri: string
): SlipValues => {
  const rawNin = String(record.nin ?? '').trim();
  const photoUri = toDataUriPhoto(record.photo);

  return {
    surname: escapeHtml((record.surname ?? '').toUpperCase()),
    firstname: escapeHtml((record.firstname ?? '').toUpperCase()),
    middlename: escapeHtml((record.middlename ?? '').toUpperCase()),
    gender: escapeHtml((record.gender ?? '').toUpperCase()),
    birthdate: escapeHtml(record.birthdate ?? ''),
    safeNin: escapeHtml(rawNin),
    spacedNin: escapeHtml(formatSpacedNin(rawNin)),
    address: escapeHtml(
      record.residence_address || record.residence_AdressLine1 || ''
    ),
    issueDate: escapeHtml(formatIssueDate()),
    photoHtml: photoUri
      ? `<img src="${photoUri}" class="portrait" alt="NIN Portrait" />`
      : `<div class="portrait-placeholder">NO PHOTO</div>`,
    // data URIs contain no characters that break an attribute
    templateUri,
  };
};

/* ------------------------------------------------------------------ */
/*  1. REGULAR slip                                                    */
/* ------------------------------------------------------------------ */

const buildRegularHtml = (v: SlipValues): string => {
  const page = PAGE_SIZE.nin_regular;
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          ${baseCss(page.width, page.height)}
          .slip-wrapper {
            position: relative;
            width: 793px;
            height: 374px;
            overflow: hidden;
            background: #ffffff;
          }
          .bg-img {
            position: absolute;
            top: 0; left: 0; right: 0; bottom: 0;
            width: 100%;
            height: 100%;
            object-fit: fill;
          }
          .field {
            position: absolute;
            font-size: 13px;
            font-weight: 700;
            color: #0f172a;
          }
          .surname { left: 389px; top: 117px; }
          .firstname { left: 389px; top: 155px; }
          .middlename { left: 389px; top: 193px; }
          .gender { left: 389px; top: 230px; }
          .address { left: 491px; top: 132px; width: 140px; font-size: 10px; line-height: 1.3; }
          .nin { left: 143px; top: 155px; font-size: 12px; letter-spacing: 0.3px; }
          .portrait {
            position: absolute;
            left: 638px;
            top: 104px;
            width: 113px;
            height: 143px;
            object-fit: cover;
          }
          .portrait-placeholder {
            position: absolute;
            left: 638px;
            top: 104px;
            width: 113px;
            height: 143px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f1f5f9;
            font-size: 10px;
          }
        </style>
      </head>
      <body>
        <div class="slip-wrapper">
          <img src="${v.templateUri}" class="bg-img" alt="Regular Template" />
          ${v.photoHtml}
          <div class="field surname">${v.surname}</div>
          <div class="field firstname">${v.firstname}</div>
          <div class="field middlename">${v.middlename}</div>
          <div class="field gender">${v.gender}</div>
          <div class="field address">${v.address}</div>
          <div class="field nin">${v.safeNin}</div>
        </div>
      </body>
    </html>
  `;
};

/* ------------------------------------------------------------------ */
/*  2. STANDARD slip  (edit positions for the STANDARD card here)      */
/* ------------------------------------------------------------------ */

const buildStandardHtml = (v: SlipValues): string => {
  const page = PAGE_SIZE.nin_standard;
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          ${baseCss(page.width, page.height)}
          .card-shell {
            position: relative;
            width: 382px;
            height: 453px;
            overflow: hidden;
            background: #ffffff;
            margin: 0;
          }
          .bg-img {
            position: absolute;
            top: 0; left: 0; right: 0; bottom: 0;
            width: 100%;
            height: 100%;
            object-fit: fill;
          }
          .portrait {
            position: absolute;
            left: 6px;
            top: 53px;
            width: 89px;
            height: 111px;
            object-fit: cover;
          }
          .portrait-placeholder {
            position: absolute;
            left: 6px;
            top: 54px;
            width: 89px;
            height: 111px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f1f5f9;
            font-size: 10px;
          }
          .field {
            position: absolute;
            font-size: 11px;
            font-weight: 700;
            color: #0f172a;
          }
          .surname { left: 109px; top: 68px; font-size: 11px; }
          .name-row {
            position: absolute;
            left: 109px;
            top: 97px;
            display: flex;
            gap: 8px;
            font-size: 11px;
            font-weight: 700;
            color: #0f172a;
          }
          .birthdate { left: 109px; top: 129px; font-size: 11px; }
          .nin-spaced {
            position: absolute;
            left: 91px;
            top: 182px;
            font-size: 24px;
            font-weight: 800;
            letter-spacing: 3px;
            color: #000000;
          }
          .wm {
            position: absolute;
            font-size: 12px;
            font-weight: 700;
            color: rgba(150, 150, 150, 0.45);
          }
          .wm-1 { left: 32px; top: 180px; transform: rotate(-30deg); }
          .wm-2 { left: 18px; top: 235px; transform: rotate(-35deg); }
          .wm-3 { left: 210px; top: 180px; transform: rotate(45deg); }
          .wm-4 { left: 225px; top: 100px; transform: rotate(180deg); font-size: 9px; }
        </style>
      </head>
      <body>
        <div class="card-shell">
          <img src="${v.templateUri}" class="bg-img" alt="Standard Template" />
          ${v.photoHtml}
          <div class="field surname">${v.surname}</div>
          <div class="name-row">
            <span>${v.firstname}</span>
            <span>${v.middlename}</span>
          </div>
          <div class="field birthdate">${v.birthdate}</div>
          <div class="wm wm-1">${v.safeNin}</div>
          <div class="wm wm-2">${v.safeNin}</div>
          <div class="wm wm-3">${v.safeNin}</div>
          <div class="wm wm-4">${v.safeNin}</div>
          <div class="nin-spaced">${v.spacedNin}</div>
        </div>
      </body>
    </html>
  `;
};

/* ------------------------------------------------------------------ */
/*  3. PREMIUM slip  (edit positions for the PREMIUM card here)        */
/*  Starts with the same positions as standard, plus gender + issued   */
/*  date. Change anything below without affecting the standard slip.   */
/* ------------------------------------------------------------------ */

const buildPremiumHtml = (v: SlipValues): string => {
  const page = PAGE_SIZE.nin_premium;
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          ${baseCss(page.width, page.height)}
          .card-shell {
            position: relative;
            width: 382px;
            height: 453px;
            overflow: hidden;
            background: #ffffff;
            margin: 0;
          }
          .bg-img {
            position: absolute;
            top: 0; left: 0; right: 0; bottom: 0;
            width: 100%;
            height: 100%;
            object-fit: fill;
          }
          .portrait {
            position: absolute;
            left: 6px;
            top: 53px;
            width: 89px;
            height: 111px;
            object-fit: cover;
          }
          .portrait-placeholder {
            position: absolute;
            left: 6px;
            top: 54px;
            width: 89px;
            height: 111px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f1f5f9;
            font-size: 10px;
          }
          .field {
            position: absolute;
            font-size: 11px;
            font-weight: 700;
            color: #0f172a;
          }
          .surname { left: 102px; top: 72px; font-size: 11px; }
          .name-row {
            position: absolute;
            left: 102px;
            top: 103px;
            display: flex;
            gap: 8px;
            font-size: 11px;
            font-weight: 700;
            color: #0f172a;
          }
          .birthdate { left: 102px; top: 134px; font-size: 11px; }
          .gender { left: 230px; top: 134px; }
          .issue-date { left: 270px; top: 151px; font-size: 10px; }
          .nin-spaced {
            position: absolute;
            left: 90.5px;
            top: 187px;
            font-size: 24px;
            font-weight: 800;
            letter-spacing: 3px;
            color: #000000;
          }
          .wm {
            position: absolute;
            font-size: 12px;
            font-weight: 700;
            color: rgba(150, 150, 150, 0.45);
          }
          .wm-1 { left: 32px; top: 100px; transform: rotate(-30deg); }
          .wm-2 { left: 18px; top: 160px; transform: rotate(-35deg); }
          .wm-3 { left: 210px; top: 100px; transform: rotate(45deg); }
          .wm-4 { left: 225px; top: 30px; transform: rotate(180deg); font-size: 9px; }
        </style>
      </head>
      <body>
        <div class="card-shell">
          <img src="${v.templateUri}" class="bg-img" alt="Premium Template" />
          ${v.photoHtml}
          <div class="field surname">${v.surname}</div>
          <div class="name-row">
            <span>${v.firstname}</span>
            <span>${v.middlename}</span>
          </div>
          <div class="field birthdate">${v.birthdate}</div>
          <div class="field gender">${v.gender}</div>
          <div class="field issue-date">Issued: ${v.issueDate}</div>
          <div class="wm wm-1">${v.safeNin}</div>
          <div class="wm wm-2">${v.safeNin}</div>
          <div class="wm wm-3">${v.safeNin}</div>
          <div class="wm wm-4">${v.safeNin}</div>
          <div class="nin-spaced">${v.spacedNin}</div>
        </div>
      </body>
    </html>
  `;
};

/* ------------------------------------------------------------------ */
/*  Picks the right layout                                             */
/* ------------------------------------------------------------------ */

const buildSlipHtml = (
  slipType: SlipType,
  record: NinRecordData,
  templateUri: string
): string => {
  const values = prepareValues(record, templateUri);

  switch (slipType) {
    case 'nin_premium':
      return buildPremiumHtml(values);
    case 'nin_standard':
      return buildStandardHtml(values);
    default:
      return buildRegularHtml(values);
  }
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

export const downloadSlipNative = async (
  rawSlipType: string | undefined,
  payload: StoredNinVerification
): Promise<string | null> => {
  const slipType = normalizeSlipType(rawSlipType);
  const record = extractNinData(payload);
  const templateUri = await resolveTemplateUri(slipType);
  const html = buildSlipHtml(slipType, record, templateUri);

  // Web: print the slip HTML from a hidden iframe -> choose "Save as PDF"
  if (Platform.OS === 'web') {
    await printHtmlOnWeb(html, `NIN_${slipType}_${record.nin ?? ''}`);
    return null;
  }

  // Android / iOS: render a real PDF (page size = slip size) and save it
  const { uri, base64 } = await Print.printToFileAsync({
    base64: true,
    html,
    width: PAGE_SIZE[slipType].width,
    height: PAGE_SIZE[slipType].height,
  });

  return savePdfToDevice(
    uri,
    `NIN_${slipType}_${record.nin ?? Date.now()}`,
    base64
  );
};