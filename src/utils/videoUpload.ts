import { supabase } from '../lib/supabase';

function generateShortCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export async function uploadVideo(file: File, userId: string): Promise<{ shortCode: string; error?: string }> {
  try {
    const shortCode = generateShortCode();
    const fileExt = file.name.split('.').pop();
    const filePath = `${userId}/${shortCode}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('videos')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { error: dbError } = await supabase
      .from('videos')
      .insert({
        user_id: userId,
        short_code: shortCode,
        file_path: filePath,
        file_name: file.name,
        file_size: file.size,
        mime_type: file.type,
      });

    if (dbError) {
      await supabase.storage.from('videos').remove([filePath]);
      throw dbError;
    }

    return { shortCode };
  } catch (error: any) {
    return { shortCode: '', error: error.message };
  }
}

export function getVideoUrl(filePath: string): string {
  const { data } = supabase.storage.from('videos').getPublicUrl(filePath);
  return data.publicUrl;
}
