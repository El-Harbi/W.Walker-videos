import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Film, Loader2 } from 'lucide-react';

interface VideoPlayerProps {
  shortCode: string;
}

interface Video {
  id: string;
  title: string;
  video_url: string;
  created_at: string;
}

export function VideoPlayer({ shortCode }: VideoPlayerProps) {
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadVideo();
  }, [shortCode]);

  async function loadVideo() {
    try {
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .eq('short_code', shortCode)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        setError('Video not found');
      } else {
        setVideo(data);
      }
    } catch (err) {
      setError('Failed to load video');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-cyan-400 animate-spin mx-auto" />
          <p className="mt-4 text-cyan-400">Loading video...</p>
        </div>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <Film className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <p className="text-red-400 text-xl">{error || 'Video not found'}</p>
          <a href="/" className="mt-4 inline-block text-cyan-400 hover:text-cyan-300">
            Go back home
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <nav className="border-b border-cyan-500/20 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4">
          <a href="/" className="flex items-center gap-3 w-fit">
            <Film className="w-8 h-8 text-cyan-400" />
            <h1 className="text-2xl font-black text-neon tracking-wider">W.WALKER</h1>
          </a>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-6">{video.title}</h1>

          <div className="bg-gray-900 rounded-lg overflow-hidden border border-cyan-500/20">
            <video
              controls
              className="w-full"
              src={video.video_url}
            >
              Your browser does not support the video tag.
            </video>
          </div>

          <div className="mt-6 p-4 bg-gray-900 rounded-lg border border-cyan-500/20">
            <p className="text-gray-400 text-sm">
              Uploaded: {new Date(video.created_at).toLocaleDateString()}
            </p>
            <p className="text-cyan-400 text-sm mt-2">
              Share: {window.location.href}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
