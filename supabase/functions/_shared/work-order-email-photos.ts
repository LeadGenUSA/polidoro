import { escapeHtml, escapeUrl } from "./escape-html.ts";

export interface EmailAttachment {
  filename: string;
  content: string;
  content_type: string;
  content_id?: string;
}

export interface WorkOrderEmailPhoto {
  url: string;
  contentId?: string;
  attachment?: EmailAttachment;
}

const MAX_SOURCE_BYTES = 25 * 1024 * 1024;
const MAX_TOTAL_INLINE_BYTES = 24 * 1024 * 1024;
const MAX_INLINE_PHOTOS = 10;

export function getWorkOrderEmailRecipients(emailTo?: string) {
  const noPhotoRecipients: string[] = [];
  const photoRecipients = [
    "mike@bigcityplumbing.com",
    "diane@bigcityplumbing.com",
    "info@bigcityplumbing.com",
    "rwkeddie@gmail.com",
  ];
  const additional = emailTo?.trim();

  if (additional && !photoRecipients.includes(additional.toLowerCase())) {
    photoRecipients.push(additional);
  }

  return { photoRecipients, noPhotoRecipients };
}

export function buildWorkOrderEmailVariants(emailHtml: string, photos: WorkOrderEmailPhoto[]) {
  const photosHtml = photos.length > 0
    ? `<h3 style="color: #1e3a5f; margin: 24px 0 12px;">Photos</h3>${photos.map((photo, index) => {
      const safeUrl = escapeUrl(photo.url);
      if (!safeUrl) return "";
      const imageSource = photo.contentId ? `cid:${photo.contentId}` : safeUrl;
      return `<div style="margin: 0 0 20px;"><img src="${imageSource}" alt="Work order photo ${index + 1}" width="600" style="display: block; width: 100%; max-width: 600px; height: auto; border-radius: 8px; border: 1px solid #ddd;" /><p style="margin: 6px 0 0; font-size: 13px;"><a href="${safeUrl}" target="_blank">Open full-size photo ${index + 1}</a></p></div>`;
    }).join("")}`
    : "";

  return {
    photoHtml: emailHtml.replace("__PHOTOS__", photosHtml),
    noPhotoHtml: emailHtml.replace("__PHOTOS__", ""),
    photoAttachments: photos.flatMap((photo) => photo.attachment ? [photo.attachment] : []),
  };
}

function toBase64(bytes: Uint8Array) {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
}

function isOwnWorkOrderPhoto(url: string, storageUrl: string) {
  try {
    const photoUrl = new URL(url);
    const expectedOrigin = new URL(storageUrl).origin;
    return photoUrl.protocol === "https:" &&
      photoUrl.origin === expectedOrigin &&
      photoUrl.pathname.startsWith("/storage/v1/object/public/work-order-photos/");
  } catch {
    return false;
  }
}

export async function prepareWorkOrderEmailPhotos(urls: string[], storageUrl: string) {
  const photos: WorkOrderEmailPhoto[] = urls.map((url) => ({ url }));
  const candidates = photos.slice(0, MAX_INLINE_PHOTOS)
    .filter((photo) => isOwnWorkOrderPhoto(photo.url, storageUrl));

  if (candidates.length === 0) return photos;

  let sharp: typeof import("npm:sharp@0.33.2");
  try {
    sharp = (await import("npm:sharp@0.33.2")).default;
  } catch (error) {
    console.error("Inline photo preparation unavailable; using photo links:", error);
    return photos;
  }

  let totalInlineBytes = 0;

  for (const photo of candidates) {
    const index = photos.indexOf(photo);
    try {
      const response = await fetch(photo.url, { signal: AbortSignal.timeout(15000) });
      const declaredBytes = Number(response.headers.get("content-length") || 0);
      if (!response.ok || declaredBytes > MAX_SOURCE_BYTES) continue;

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.startsWith("image/")) continue;

      const source = new Uint8Array(await response.arrayBuffer());
      if (source.length === 0 || source.length > MAX_SOURCE_BYTES) continue;

      const optimized = await sharp(source)
        .rotate()
        .resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 82, mozjpeg: true })
        .toBuffer();

      if (totalInlineBytes + optimized.length > MAX_TOTAL_INLINE_BYTES) continue;

      const contentId = `work-order-photo-${index + 1}`;
      photo.contentId = contentId;
      photo.attachment = {
        filename: `work-order-photo-${index + 1}.jpg`,
        content: toBase64(new Uint8Array(optimized)),
        content_type: "image/jpeg",
        content_id: contentId,
      };
      totalInlineBytes += optimized.length;
    } catch (error) {
      console.error(`Could not embed work order photo ${index + 1}; using its link:`, error);
    }
  }

  return photos;
}
