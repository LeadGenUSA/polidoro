import { supabase } from '@/integrations/supabase/client';

export function isHeicFile(file: File): boolean {
  const type = file.type.toLowerCase();
  if (type === 'image/heic' || type === 'image/heif') return true;
  const ext = file.name.split('.').pop()?.toLowerCase();
  return ext === 'heic' || ext === 'heif';
}

/**
 * Uploads a file to the specified bucket. HEIC/HEIF files are sent to the
 * convert-image edge function for server-side conversion to JPEG.
 * All other files are uploaded directly to storage.
 */
export async function uploadFileWithConversion(
  file: File,
  bucket: string
): Promise<string> {
  if (isHeicFile(file)) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('bucket', bucket);

    const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
    const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData.session?.access_token;

    const response = await fetch(
      `https://${projectId}.supabase.co/functions/v1/convert-image`,
      {
        method: 'POST',
        headers: {
          apikey: anonKey,
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: formData,
      }
    );


    if (!response.ok) {
      const err = await response.json().catch(() => ({ error: 'Conversion failed' }));
      throw new Error(err.error || 'HEIC conversion failed');
    }

    const { publicUrl } = await response.json();
    return publicUrl;
  }

  // Standard upload for non-HEIC files
  const fileExt = file.name.split('.').pop()?.toLowerCase() ?? '';

  if (bucket === 'work-order-photos') {
    // Direct public uploads are closed; get a one-time signed upload slot.
    const { data: slot, error: slotError } = await supabase.functions.invoke(
      'work-order-upload-url',
      { body: { extension: fileExt } }
    );
    if (slotError || !slot?.path || !slot?.token) {
      throw slotError ?? new Error('Could not prepare upload');
    }
    const { data, error } = await supabase.storage
      .from(bucket)
      .uploadToSignedUrl(slot.path, slot.token, file);
    if (error) throw error;
    return supabase.storage.from(bucket).getPublicUrl(data.path).data.publicUrl;
  }

  const fileName = `${crypto.randomUUID()}.${fileExt}`;

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(fileName, file);

  if (error) throw error;

  const { data: urlData } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path);

  return urlData.publicUrl;
}
