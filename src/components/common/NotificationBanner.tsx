import React from 'react';
import { usePWA } from '../../contexts/PWAContext';
import { Download, RefreshCw, WifiOff } from 'lucide-react';

const NotificationBanner: React.FC = () => {
  const { isInstallable, installPrompt, updateAvailable, updateApp, isOnline } = usePWA();

  if (!isInstallable && !updateAvailable && isOnline) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-teal-500 to-blue-500 text-white">
      {/* Install Banner */}
      {isInstallable && (
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Download className="h-5 w-5" />
            <div>
              <p className="font-medium">Install TourismConnect</p>
              <p className="text-sm opacity-90">Get the full app experience on your device</p>
            </div>
          </div>
          <button
            onClick={installPrompt}
            className="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 backdrop-blur-sm"
          >
            Install
          </button>
        </div>
      )}

      {/* Update Banner */}
      {updateAvailable && (
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <RefreshCw className="h-5 w-5" />
            <div>
              <p className="font-medium">Update Available</p>
              <p className="text-sm opacity-90">A new version is ready to install</p>
            </div>
          </div>
          <button
            onClick={updateApp}
            className="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 backdrop-blur-sm"
          >
            Update
          </button>
        </div>
      )}

      {/* Offline Banner */}
      {!isOnline && (
        <div className="px-4 py-3 flex items-center justify-center bg-yellow-600">
          <div className="flex items-center space-x-3">
            <WifiOff className="h-5 w-5" />
            <div>
              <p className="font-medium">You're offline</p>
              <p className="text-sm opacity-90">Some features may be limited</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBanner;