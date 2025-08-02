import React, { useState, useEffect } from 'react';
import { Download, Bot, Copy, Check, Sparkles, Zap, Globe } from 'lucide-react';
import axios from 'axios';

function App() {
  const [url, setUrl] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const [showAssistant, setShowAssistant] = useState(true);
  const [assistantMessage, setAssistantMessage] = useState("Ready to download your content!");
  const [particles, setParticles] = useState([]);

  const [previewUrl, setPreviewUrl] = useState('');
  const [videoName, setVideoName] = useState('');

  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallButton, setShowInstallButton] = useState(false);


  useEffect(() => {
    const handler = (e) => {
      e.preventDefault(); // Prevent automatic prompt
      setDeferredPrompt(e);
      setShowInstallButton(true); // Show the button
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);


  // Generate floating particles
  useEffect(() => {
    const generateParticles = () => {
      const newParticles = [];
      for (let i = 0; i < 50; i++) {
        newParticles.push({
          id: i,
          x: Math.random() * 100,
          y: Math.random() * 100,
          size: Math.random() * 3 + 1,
          speed: Math.random() * 2 + 0.5,
          opacity: Math.random() * 0.8 + 0.2,
        });
      }
      setParticles(newParticles);
    };

    generateParticles();
  }, []);


  const handleInstallClick = () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then((choiceResult) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the install prompt');
      } else {
        console.log('User dismissed the install prompt');
      }
      setDeferredPrompt(null);
      setShowInstallButton(false);
    });
  };



  const handleDownload = async () => {
    if (!url.trim()) {
      setAssistantMessage("Please enter a valid Instagram URL first!");
      return;
    }

    setIsDownloading(true);
    setDownloadProgress(0);
    setAssistantMessage("AI is analyzing the content...");

    // Start fake progress animation
    const progressInterval = setInterval(() => {
      setDownloadProgress(prev => {
        if (prev >= 95) return prev; // Pause near completion until real download finishes
        return prev + Math.random() * 15 + 5;
      });
    }, 200);

    try {
      const response = await axios.post(
        'http://localhost:5000/download',
        { url },
        { responseType: 'blob' }
      );

      // Stop the simulated progress
      clearInterval(progressInterval);

      // Final progress and state update
      setDownloadProgress(100);
      setIsDownloading(false);
      setShowToast(true);
      setAssistantMessage("Download completed successfully!");
      setTimeout(() => setShowToast(false), 4000);

      // Trigger download
      const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', 'instagram_video.mp4');
      document.body.appendChild(link);
      link.click();
      link.remove();
      setUrl('');

    } catch (error) {
      console.error('Download failed:', error);
      clearInterval(progressInterval);
      setAssistantMessage("Download failed. Please try again.");
      setIsDownloading(false);
    }
  };



  const handleUrlChange = async (e) => {
    const inputUrl = e.target.value;
    setUrl(inputUrl);
    setPreviewUrl('');
    setVideoName('');

    if (inputUrl.includes('instagram.com')) {
      setAssistantMessage("Instagram URL detected! Fetching preview...");

      try {
        const response = await axios.post('http://localhost:5000/preview', { url: inputUrl });
        setPreviewUrl(response.data.videoUrl);
        setVideoName(response.data.videoName || 'instagram_video.mp4');
        setAssistantMessage("Preview ready! You can download now.");
      } catch (err) {
        console.error('Preview fetch failed:', err);
        setAssistantMessage("Failed to fetch preview. Please try a different URL.");
      }

    } else if (inputUrl.trim() === '') {
      setAssistantMessage("Ready to download your content!");
    } else {
      setAssistantMessage("Please enter a valid Instagram URL.");
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Animated Background Particles */}
      <div className="absolute inset-0 overflow-hidden">
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute rounded-full bg-gradient-to-r from-blue-400 to-purple-500 animate-pulse"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              opacity: particle.opacity,
              animation: `float ${particle.speed * 3}s ease-in-out infinite alternate`,
            }}
          />
        ))}
      </div>

      {/* Holographic Grid Lines */}
      <div className="absolute inset-0 opacity-10">
        <div className="w-full h-full" style={{
          backgroundImage: `
            linear-gradient(rgba(99, 102, 241, 0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99, 102, 241, 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }} />
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-6">
              <div className="relative">
                <div className="w-10 h-10 md:w-16 md:h-16 bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-2xl shadow-purple-500/50">
                  <Download className="w-6 h-6 md:w-8 md:h-8 text-white" />
                </div>
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 rounded-xl blur opacity-75 animate-pulse" />
              </div>
            </div>
            <h1 className="text-3xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-[#fff] bg-clip-text text-transparent mb-4 font-mono tracking-tight">
              BANG DOWNLOADER
            </h1>
            <p className="text-base md:text-xl text-gray-300 font-light tracking-wide">
              Next-Gen Instagram Content Extraction • Powered by Neural Networks
            </p>
          </div>

          {/* Main Card */}
          <div className="relative">
            {/* Glassmorphic Container */}
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 md:p-12 shadow-2xl shadow-purple-500/20">
              <div className="space-y-8">
                {/* URL Input */}
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-300 mb-3 tracking-wide uppercase">
                    Instagram URL
                  </label>
                  <div className="relative">
                    <input
                      type="url"
                      value={url}
                      onChange={handleUrlChange}
                      placeholder="https://www.instagram.com/p/..."
                      className="w-full px-6 py-4 bg-black/30 border border-purple-500/30 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all duration-300 text-sm md:text-lg font-mono backdrop-blur-sm"
                    />
                    <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                      <Globe className="w-5 h-5 text-purple-400" />
                    </div>
                  </div>
                </div>

                {/* Download Button */}
                <div className="flex justify-center">
                  <button
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className="group relative px-12 py-4 bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 rounded-2xl font-bold text-white text-lg tracking-wide transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/40 disabled:opacity-70 disabled:cursor-not-allowed overflow-hidden"
                  >
                    {/* Button Background Animation */}
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Pulse Animation */}
                    {isDownloading && (
                      <div className="absolute inset-0 bg-white/20 animate-pulse rounded-2xl" />
                    )}

                    <div className="relative text-sm flex items-center space-x-3">
                      {isDownloading ? (
                        <>
                          <Zap className="w-6 h-6 animate-spin" />
                          <span>AI PROCESSING...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-6 h-6" />
                          <span>DOWNLOAD</span>
                        </>
                      )}
                    </div>
                  </button>
                </div>

                {/* Progress Ring */}
                {isDownloading && (
                  <div className="flex justify-center">
                    <div className="relative w-32 h-32">
                      <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
                        <circle
                          cx="60"
                          cy="60"
                          r="50"
                          stroke="rgba(139, 92, 246, 0.2)"
                          strokeWidth="8"
                          fill="none"
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r="50"
                          stroke="url(#gradient)"
                          strokeWidth="8"
                          fill="none"
                          strokeLinecap="round"
                          strokeDasharray={`${2 * Math.PI * 50}`}
                          strokeDashoffset={`${2 * Math.PI * 50 * (1 - downloadProgress / 100)}`}
                          className="transition-all duration-300 ease-out"
                        />
                        <defs>
                          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#3b82f6" />
                            <stop offset="50%" stopColor="#8b5cf6" />
                            <stop offset="100%" stopColor="#06b6d4" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-2xl font-bold text-white font-mono">
                          {Math.round(downloadProgress)}%
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>


          {previewUrl && (
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-300 mb-2 tracking-wide uppercase">
                Video Preview
              </label>
              <video
                src={previewUrl}
                controls
                className="w-full rounded-xl border border-purple-500/30 shadow-md"
              />
              <p className="text-white text-sm mt-2 font-mono truncate">🎬 {videoName}</p>
            </div>
          )}


          {/* AI Assistant */}
          {/* {showAssistant && (
            <div className="fixed bottom-8 right-8 max-w-sm">
              <div className="backdrop-blur-xl bg-black/40 border border-purple-500/30 rounded-2xl p-6 shadow-2xl shadow-purple-500/20">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full flex items-center justify-center animate-pulse">
                      <Bot className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-purple-400 mb-2 tracking-wide">
                      AI ASSISTANT
                    </h4>
                    <p className="text-gray-300 text-sm leading-relaxed">
                      {assistantMessage}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )} */}

          {/* Success Toast */}
          {showToast && (
            <div className="fixed top-8 right-8 transform transition-all duration-500 ease-out">
              <div className="backdrop-blur-xl bg-green-500/20 border border-green-400/30 rounded-2xl p-6 shadow-2xl shadow-green-500/20">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                    <Check className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="text-green-400 font-bold text-sm tracking-wide">
                      DOWNLOAD COMPLETE
                    </h4>
                    <p className="text-gray-300 text-sm">
                      Content extracted successfully
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}


          {showInstallButton && (
            <button
              onClick={handleInstallClick}
              className="text-base md:text-xl fixed bottom-6 right-6 z-50 bg-gradient-to-r from-purple-500 to-cyan-500 text-white px-6 py-3 rounded-full shadow-lg hover:scale-105 transition-transform font-semibold backdrop-blur"
            >
              Add to Home Screen
            </button>
          )}

        </div>
      </div>

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@300;400;500;600;700&family=Geist+Mono:wght@100;200;300;400;500;600;700;800;900&display=swap');
        
        body {
          font-family: 'Rajdhani', sans-serif;
        }
        
        .font-mono {
          font-family: 'Geist Mono', monospace;
        }
      `}</style>
    </div>
  );
}

export default App;