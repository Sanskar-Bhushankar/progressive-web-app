import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Enhanced Service Worker registration
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    // First, check if service-worker.js exists
    fetch("/service-worker.js", { method: "HEAD" })
      .then((response) => {
        if (!response.ok) {
          console.error("❌ service-worker.js not found!");
          return;
        }
        
        console.log("✅ service-worker.js found, registering...");
        
        // Register service worker
        return navigator.serviceWorker
          .register("/service-worker.js", { 
            scope: "/",
            updateViaCache: "none"
          })
          .then((registration) => {
            console.log("✅ Service Worker registered successfully!");
            console.log("Scope:", registration.scope);
            console.log("Active:", registration.active);
            console.log("Installing:", registration.installing);
            console.log("Waiting:", registration.waiting);
            
            // Check for updates
            registration.addEventListener("updatefound", () => {
              console.log("🔄 Service Worker update found!");
              const newWorker = registration.installing;
              newWorker.addEventListener("statechange", () => {
                console.log("SW state changed to:", newWorker.state);
              });
            });
            
            // Force update check
            registration.update();
          });
      })
      .catch((error) => {
        console.error("❌ Service Worker registration failed:", error);
        console.error("Error details:", {
          name: error.name,
          message: error.message,
          stack: error.stack
        });
      });
  });
  
  // Listen for controller change
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    console.log("🔄 Service Worker controller changed");
  });
}