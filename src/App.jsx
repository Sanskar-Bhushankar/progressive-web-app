import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallButton, setShowInstallButton] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [diagnostics, setDiagnostics] = useState({
    https: false,
    serviceWorker: false,
    manifest: false,
    errors: []
  });

  useEffect(() => {
    // Online/Offline status
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Install prompt handler
    const handleBeforeInstallPrompt = (e) => {
      console.log('✅ beforeinstallprompt event fired!');
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallButton(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // App installed handler
    window.addEventListener('appinstalled', () => {
      console.log('✅ PWA installed successfully!');
      setShowInstallButton(false);
      setDeferredPrompt(null);
    });

    // Run diagnostics
    runDiagnostics();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const runDiagnostics = async () => {
    const results = {
      https: window.location.protocol === 'https:',
      serviceWorker: false,
      manifest: false,
      errors: []
    };

    // Check Service Worker
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        results.serviceWorker = registration && registration.active !== null;
        if (!registration) {
          results.errors.push('Service Worker not registered');
        }
      } catch (error) {
        results.errors.push(`SW Error: ${error.message}`);
      }
    }

    // Check Manifest
    try {
      const response = await fetch('/manifest.json');
      results.manifest = response.ok;
      if (!response.ok) {
        results.errors.push('Manifest not found');
      }
    } catch (error) {
      results.errors.push(`Manifest error: ${error.message}`);
    }

    setDiagnostics(results);
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      alert('Install prompt not available. Make sure you:\n1. Are on HTTPS\n2. Have waited 30+ seconds\n3. Have interacted with the page');
      return;
    }

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    console.log(`Install prompt outcome: ${outcome}`);
    
    if (outcome === 'accepted') {
      console.log('✅ User accepted installation');
    } else {
      console.log('❌ User dismissed installation');
    }

    setDeferredPrompt(null);
    setShowInstallButton(false);
  };

  const allPassed = diagnostics.https && diagnostics.serviceWorker && diagnostics.manifest;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white">
      {/* Header */}
      <header className="p-6 bg-black/30 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-3xl font-bold">My SaaS App</h1>
          <div className="flex items-center gap-4">
            <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-sm">{isOnline ? 'Online' : 'Offline'}</span>
          </div>
        </div>
      </header>

      {/* Install Banner */}
      {showInstallButton && (
        <div className="bg-green-600 text-white p-4 text-center animate-pulse">
          <button
            onClick={handleInstallClick}
            className="bg-white text-green-600 px-8 py-3 rounded-lg font-bold text-lg hover:bg-gray-100 transition-all transform hover:scale-105"
          >
            📱 Install App
          </button>
          <p className="text-sm mt-2 opacity-90">Click to install this app on your device</p>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-6">
        {/* Status Card */}
        <div className={`mb-8 p-6 rounded-2xl border-2 ${
          allPassed 
            ? 'bg-green-900/30 border-green-500' 
            : 'bg-red-900/30 border-red-500'
        }`}>
          <h2 className="text-2xl font-bold mb-2">
            {allPassed ? '✅ PWA Status: Ready' : '⚠️ PWA Status: Not Ready'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="bg-black/30 p-4 rounded-lg">
              <div className="text-sm text-gray-400 mb-1">HTTPS</div>
              <div className="text-xl font-bold">
                {diagnostics.https ? '✅ Secure' : '❌ Not Secure'}
              </div>
            </div>
            <div className="bg-black/30 p-4 rounded-lg">
              <div className="text-sm text-gray-400 mb-1">Service Worker</div>
              <div className="text-xl font-bold">
                {diagnostics.serviceWorker ? '✅ Active' : '❌ Inactive'}
              </div>
            </div>
            <div className="bg-black/30 p-4 rounded-lg">
              <div className="text-sm text-gray-400 mb-1">Manifest</div>
              <div className="text-xl font-bold">
                {diagnostics.manifest ? '✅ Loaded' : '❌ Missing'}
              </div>
            </div>
          </div>
        </div>

        {/* Instructions */}
        {!allPassed && (
          <div className="bg-yellow-900/30 border-2 border-yellow-500 rounded-2xl p-6 mb-8">
            <h3 className="text-xl font-bold mb-4">⚠️ Action Required</h3>
            <ul className="space-y-2 text-gray-300">
              {diagnostics.errors.map((error, idx) => (
                <li key={idx} className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>{error}</span>
                </li>
              ))}
            </ul>
            {!diagnostics.https && (
              <div className="mt-4 p-4 bg-black/30 rounded-lg">
                <p className="font-bold text-yellow-400 mb-2">Deploy to Netlify:</p>
                <code className="text-sm bg-gray-900 px-2 py-1 rounded block">
                  npm run build<br/>
                  # Then drag dist/ folder to Netlify
                </code>
              </div>
            )}
          </div>
        )}

        {/* How to Install */}
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 mb-8">
          <h2 className="text-3xl font-bold mb-6">📱 How to Install</h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-black/30 p-6 rounded-xl">
              <h3 className="text-xl font-bold mb-4 text-green-400">Android (Chrome)</h3>
              <ol className="space-y-3 text-gray-300">
                <li>1. Visit the HTTPS URL</li>
                <li>2. Wait 30+ seconds</li>
                <li>3. Scroll or interact with page</li>
                <li>4. Look for "Install app" banner</li>
                <li>5. Or: Menu (⋮) → "Install app"</li>
              </ol>
            </div>
            
            <div className="bg-black/30 p-6 rounded-xl">
              <h3 className="text-xl font-bold mb-4 text-blue-400">iPhone (Safari)</h3>
              <ol className="space-y-3 text-gray-300">
                <li>1. Visit the HTTPS URL</li>
                <li>2. Tap Share button (□↑)</li>
                <li>3. Scroll to "Add to Home Screen"</li>
                <li>4. Customize name</li>
                <li>5. Tap "Add"</li>
              </ol>
            </div>
          </div>
        </div>

        {/* Features Demo */}
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8">
          <h2 className="text-3xl font-bold mb-6">✨ App Features</h2>
          
          <div className="grid gap-6">
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 rounded-xl">
              <h3 className="text-xl font-bold mb-2">🚀 Fast & Reliable</h3>
              <p className="text-gray-200">Lightning-fast performance with offline capabilities</p>
            </div>
            
            <div className="bg-gradient-to-r from-blue-600 to-cyan-600 p-6 rounded-xl">
              <h3 className="text-xl font-bold mb-2">📱 Install Anywhere</h3>
              <p className="text-gray-200">Works on all devices - Android, iOS, and Desktop</p>
            </div>
            
            <div className="bg-gradient-to-r from-green-600 to-teal-600 p-6 rounded-xl">
              <h3 className="text-xl font-bold mb-2">🔒 Secure & Private</h3>
              <p className="text-gray-200">HTTPS encryption ensures your data stays safe</p>
            </div>
          </div>
        </div>

        {/* Debug Button */}
        <div className="mt-8 text-center">
          <button
            onClick={() => {
              console.log('=== PWA Diagnostics ===');
              console.log('Protocol:', window.location.protocol);
              console.log('Host:', window.location.host);
              console.log('Diagnostics:', diagnostics);
              console.log('Install prompt available:', !!deferredPrompt);
              
              if ('serviceWorker' in navigator) {
                navigator.serviceWorker.getRegistrations().then(regs => {
                  console.log('Service Worker registrations:', regs);
                });
              }
              
              fetch('/manifest.json')
                .then(r => r.json())
                .then(m => console.log('Manifest:', m))
                .catch(e => console.error('Manifest error:', e));
              
              alert('Check browser console for detailed diagnostics');
            }}
            className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-lg transition"
          >
            🐛 Show Debug Info
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-6 text-center text-gray-400 text-sm mt-12">
        <p>Built with React + Vite • Progressive Web App</p>
        <p className="mt-2">
          Running on: <code className="bg-black/30 px-2 py-1 rounded">{window.location.host}</code>
        </p>
      </footer>
    </div>
  );
}

export default App;