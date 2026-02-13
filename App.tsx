
import React, { useState, useEffect, useCallback } from 'react';
import { BannerConfig, GeneratedBanner, BannerStyle } from './types';
import { generateBanner } from './services/geminiService';

// Extracted UI Components
const Header: React.FC = () => (
  <header className="bg-white border-b border-gray-200 py-4 px-6 mb-8 sticky top-0 z-50">
    <div className="max-w-6xl mx-auto flex justify-between items-center">
      <div className="flex items-center gap-2">
        <div className="bg-blue-600 text-white p-2 rounded-md">
          <i className="fa-solid fa-layer-group text-xl"></i>
        </div>
        <h1 className="text-xl font-bold text-gray-800">LinkdBanner AI</h1>
      </div>
      <nav className="hidden md:flex gap-6">
        <a href="#" className="text-sm font-medium text-blue-600 hover:text-blue-700 transition">Generator</a>
        <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="text-sm font-medium text-gray-500 hover:text-gray-700 transition">Billing Docs</a>
      </nav>
    </div>
  </header>
);

const Footer: React.FC = () => (
  <footer className="bg-gray-100 border-t border-gray-200 py-8 px-6 mt-12">
    <div className="max-w-6xl mx-auto text-center text-gray-500 text-sm">
      <p>&copy; 2024 LinkdBanner AI. Powered by Google Gemini.</p>
    </div>
  </footer>
);

const App: React.FC = () => {
  const [config, setConfig] = useState<BannerConfig>({
    domain: 'Software Engineering',
    style: 'minimalist',
    keywords: 'clean code, innovation, architecture',
    usePhoto: false,
    model: 'gemini-2.5-flash-image',
    aspectRatio: '16:9'
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<GeneratedBanner[]>([]);
  const [currentBanner, setCurrentBanner] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setConfig(prev => ({ ...prev, base64Image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const checkApiKeyAndGenerate = async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (config.model === 'gemini-3-pro-image-preview') {
        const hasKey = await (window as any).aistudio?.hasSelectedApiKey();
        if (!hasKey) {
          await (window as any).aistudio?.openSelectKey();
          // After returning, try to proceed
        }
      }

      const imageUrl = await generateBanner(config);
      setCurrentBanner(imageUrl);
      setHistory(prev => [{
        id: Math.random().toString(36).substr(2, 9),
        url: imageUrl,
        config: { ...config },
        timestamp: Date.now()
      }, ...prev]);

    } catch (err: any) {
      if (err.message === "API_KEY_RESET_REQUIRED") {
        setError("Your API key session expired or is invalid. Please select a key from a paid project.");
        await (window as any).aistudio?.openSelectKey();
      } else {
        setError(err.message || "An unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const downloadImage = (url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `linkedin-banner-${Date.now()}.png`;
    link.click();
  };

  const styles: BannerStyle[] = ['minimalist', 'futuristic', 'nature', 'abstract', 'office', 'corporate'];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow max-w-6xl mx-auto w-full px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Form Side */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold mb-4 text-gray-800 flex items-center gap-2">
                <i className="fa-solid fa-sliders text-blue-500"></i>
                Banner Configuration
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Industry / Domain</label>
                  <input 
                    type="text" 
                    value={config.domain}
                    onChange={e => setConfig({...config, domain: e.target.value})}
                    placeholder="e.g. Data Science, Marketing, Finance"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Artistic Style</label>
                  <select 
                    value={config.style}
                    onChange={e => setConfig({...config, style: e.target.value as BannerStyle})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    {styles.map(s => (
                      <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Keywords / Vibe</label>
                  <textarea 
                    value={config.keywords}
                    onChange={e => setConfig({...config, keywords: e.target.value})}
                    placeholder="e.g. vibrant, professional, geometric patterns"
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gemini Model</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => setConfig({...config, model: 'gemini-2.5-flash-image'})}
                      className={`px-3 py-2 text-xs rounded-lg border transition ${config.model === 'gemini-2.5-flash-image' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}
                    >
                      Fast (Flash)
                    </button>
                    <button 
                      onClick={() => setConfig({...config, model: 'gemini-3-pro-image-preview'})}
                      className={`px-3 py-2 text-xs rounded-lg border transition ${config.model === 'gemini-3-pro-image-preview' ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}
                    >
                      High Quality (Pro)
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reference Image (Optional)</label>
                  <div className="flex items-center justify-center w-full">
                    <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <i className="fa-solid fa-cloud-arrow-up text-gray-400 mb-2"></i>
                        <p className="text-xs text-gray-500">{config.base64Image ? "Image selected" : "Click to upload a style reference"}</p>
                      </div>
                      <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                    </label>
                  </div>
                  {config.base64Image && (
                    <button 
                      onClick={() => setConfig({...config, base64Image: undefined})}
                      className="text-xs text-red-500 mt-1 hover:underline"
                    >
                      Remove reference
                    </button>
                  )}
                </div>

                <button 
                  onClick={checkApiKeyAndGenerate}
                  disabled={isLoading}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-3 rounded-xl shadow-lg transition transform active:scale-95 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <i className="fa-solid fa-spinner fa-spin"></i>
                      Generating...
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-wand-magic-sparkles"></i>
                      Generate Banner
                    </>
                  )}
                </button>

                {error && (
                  <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg flex items-start gap-2">
                    <i className="fa-solid fa-circle-exclamation mt-0.5"></i>
                    <span>{error}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Preview Side */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Preview (LinkedIn Banner Size)</h3>
                {currentBanner && (
                  <button 
                    onClick={() => downloadImage(currentBanner)}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
                  >
                    <i className="fa-solid fa-download"></i> Download
                  </button>
                )}
              </div>
              <div className="p-4 md:p-8 bg-gray-50">
                <div className="relative mx-auto max-w-2xl group">
                  {/* LinkedIn Simulation Overlay */}
                  <div className="banner-container rounded-lg bg-gray-200 shadow-inner flex items-center justify-center">
                    {currentBanner ? (
                      <img 
                        src={currentBanner} 
                        alt="Generated Banner" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-gray-400 flex flex-col items-center gap-2">
                        <i className="fa-solid fa-image text-4xl opacity-20"></i>
                        <p className="text-sm">Your generated banner will appear here</p>
                      </div>
                    )}
                    
                    {/* Simulated LinkedIn Profile Pic */}
                    <div className="absolute -bottom-10 left-6 w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white bg-gray-300 overflow-hidden shadow-md hidden sm:block">
                      <img src="https://picsum.photos/seed/user/200" alt="User" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  
                  {/* Mock Content */}
                  <div className="mt-14 ml-6 space-y-1 hidden sm:block">
                    <div className="h-6 w-48 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-4 w-64 bg-gray-100 rounded animate-pulse"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* History Section */}
            {history.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <i className="fa-solid fa-clock-rotate-left text-gray-400"></i>
                  Recent Creations
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {history.map((item) => (
                    <div 
                      key={item.id} 
                      className="group relative cursor-pointer rounded-lg overflow-hidden border-2 border-transparent hover:border-blue-500 transition shadow-sm"
                      onClick={() => setCurrentBanner(item.url)}
                    >
                      <img src={item.url} alt="History Item" className="w-full aspect-[4/1] object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                        <button 
                          onClick={(e) => { e.stopPropagation(); downloadImage(item.url); }}
                          className="bg-white/90 p-1.5 rounded-full text-gray-800 hover:bg-white"
                        >
                          <i className="fa-solid fa-download text-xs"></i>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default App;
