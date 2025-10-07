import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Upload, Loader2, Check, Copy } from 'lucide-react';

export function UploadSection() {
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [copied, setCopied] = useState(false);

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    try {
      if (!event.target.files || event.target.files.length === 0) {
        return;
      }

      if (!title.trim()) {
        alert('Please enter a title for your video');
        return;
      }

      setUploading(true);
      const file = event.target.files[0];

      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `videos/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('videos')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('videos')
        .getPublicUrl(filePath);

      const shortCode = Math.random().toString(36).substring(2, 8);

      const { error: dbError } = await supabase
        .from('videos')
        .insert({
          title: title.trim(),
          video_url: publicUrl,
          short_code: shortCode,
        });

      if (dbError) throw dbError;

      const shareUrl = `${window.location.origin}/${shortCode}`;
      setUploadedUrl(shareUrl);
      setTitle('');

    } catch (error) {
      console.error('Error uploading video:', error);
      alert('Error uploading video. Please try again.');
    } finally {
      setUploading(false);
    }
  }

  function copyToClipboard() {
    if (uploadedUrl) {
      navigator.clipboard.writeText(uploadedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-gray-900 border border-cyan-500/30 rounded-2xl p-8 shadow-2xl animate-scale-in">
        {!uploadedUrl ? (
          <>
            <div className="mb-6">
              <label className="block text-cyan-400 text-sm font-bold mb-2">
                Video Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter video title..."
                className="w-full px-4 py-3 bg-black border border-cyan-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors"
                disabled={uploading}
              />
            </div>

            <label className="relative block cursor-pointer group">
              <input
                type="file"
                accept="video/*"
                onChange={handleUpload}
                disabled={uploading}
                className="hidden"
              />

              <div className="border-2 border-dashed border-cyan-500/30 rounded-xl p-12 text-center hover:border-cyan-500 transition-all duration-300 group-hover:bg-cyan-500/5">
                {uploading ? (
                  <>
                    <Loader2 className="w-12 h-12 text-cyan-400 animate-spin mx-auto mb-4" />
                    <p className="text-cyan-400 font-medium">Uploading...</p>
                  </>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-cyan-400 mx-auto mb-4 group-hover:scale-110 transition-transform" />
                    <p className="text-white font-medium mb-2">Click to upload video</p>
                    <p className="text-gray-400 text-sm">MP4, MOV, AVI up to 100MB</p>
                  </>
                )}
              </div>
            </label>
          </>
        ) : (
          <div className="text-center animate-fade-in">
            <div className="mb-6">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-green-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Upload Successful!</h3>
              <p className="text-gray-400">Share your video with this link:</p>
            </div>

            <div className="bg-black border border-cyan-500/30 rounded-lg p-4 mb-4">
              <p className="text-cyan-400 break-all">{uploadedUrl}</p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={copyToClipboard}
                className="flex-1 px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-black font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Link
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  setUploadedUrl(null);
                  setTitle('');
                }}
                className="flex-1 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-lg transition-colors"
              >
                Upload Another
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
