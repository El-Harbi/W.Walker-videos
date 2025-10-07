import { useEffect, useState } from 'react';
import { VideoPlayer } from './components/VideoPlayer';
import { UploadSection } from './components/UploadSection';
import { Film } from 'lucide-react';

function App() {
  const [shortCode, setShortCode] = useState<string | null>(null);

  useEffect(() => {
    const path = window.location.pathname;
    if (path.length > 1) {
      setShortCode(path.substring(1));
    }
  }, []);

  if (shortCode) {
    return <VideoPlayer shortCode={shortCode} />;
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl top-20 left-20 animate-float"></div>
        <div className="absolute w-96 h-96 bg-blue-500/5 rounded-full blur-3xl bottom-20 right-20 animate-float" style={{ animationDelay: '3s' }}></div>
        <div className="absolute w-72 h-72 bg-cyan-500/5 rounded-full blur-2xl top-1/3 right-1/4 animate-rotate"></div>
      </div>

      <nav className="relative z-10 border-b border-cyan-500/20 backdrop-blur-xl animate-slide-in-left">
        <div className="container mx-auto px-4 py-4 flex items-center justify-center">
          <div className="flex items-center gap-3">
            <Film className="w-8 h-8 text-cyan-400 animate-bounce-slow" />
            <h1 className="text-2xl font-black text-neon tracking-wider">W.WALKER</h1>
          </div>
        </div>
      </nav>

      <main className="relative z-10 container mx-auto px-4 py-16">
        <div className="text-center mb-12 animate-slide-up">
          <h2 className="text-5xl font-black mb-4 text-neon animate-glow">
            Upload Your Video
          </h2>
          <p className="text-gray-400 text-lg">
            Share your content with a unique link
          </p>
        </div>

        <UploadSection />
      </main>
    </div>
  );
}

export default App;
