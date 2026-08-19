import React, { useState } from 'react';
import { RefreshCw, Flame, Maximize2, Minimize2 } from 'lucide-react';

interface FooterBarProps {
  onSync: () => void;
  isSyncing?: boolean;
}

export const FooterBar: React.FC<FooterBarProps> = ({ onSync, isSyncing }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
        setIsFullscreen(false);
      }
    }
  };

  return (
    <footer className="fixed bottom-0 left-0 right-0 h-7 bg-[#e2e6eb] border-t border-[#cbd5e1] flex items-center justify-between z-40 select-none text-[11.5px] text-[#475569]">
      {/* Left Sync / Recycle Button */}
      <button
        onClick={onSync}
        className="h-7 w-7 bg-[#0070ba] hover:bg-[#005fa0] text-white flex items-center justify-center transition-colors cursor-pointer"
        title="Sync Database & Refresh"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
      </button>

      {/* Center Copyright Notice */}
      <div className="px-2 text-center truncate font-normal tracking-wide">
        Copyright 2026 © Miss Rennu Online. All Rights Reserved
      </div>

      {/* Right Quick Action Buttons */}
      <div className="flex items-center">
        {/* Flame Button */}
        <button
          onClick={onSync}
          className="h-7 w-7 bg-[#0070ba] hover:bg-[#005fa0] text-white flex items-center justify-center transition-colors border-r border-[#005fa0] cursor-pointer"
          title="Active Cache Status"
        >
          <Flame className="w-3.5 h-3.5" />
        </button>

        {/* Fullscreen Expand Button */}
        <button
          onClick={toggleFullscreen}
          className="h-7 w-7 bg-[#0070ba] hover:bg-[#005fa0] text-white flex items-center justify-center transition-colors cursor-pointer"
          title={isFullscreen ? 'Exit Fullscreen' : 'Toggle Fullscreen'}
        >
          {isFullscreen ? (
            <Minimize2 className="w-3.5 h-3.5" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </footer>
  );
};
