import React from 'react';

interface LoadingIndicatorProps {
  step: string;
  progress: number;
}

export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({ step, progress }) => {
  return (
    <div className="sci-fi-panel flex flex-col items-center justify-center p-8 min-h-[24rem] w-full max-w-2xl">
      <div className="relative w-24 h-24 mb-6">
        <div className="absolute inset-0 border-2 border-cyan-500 rounded-full animate-spin" style={{ animationDuration: '2s' }}></div>
        <div className="absolute inset-2 border-2 border-fuchsia-500 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
        <div className="absolute inset-4 border-2 border-amber-500 rounded-full animate-spin" style={{ animationDuration: '3s' }}></div>
      </div>
      <h2 className="mt-6 text-2xl font-semibold text-white" style={{ textShadow: 'var(--glow-primary)' }}>
        正在分析中...
      </h2>

      {/* Visual Progress Bar */}
      <div className="w-full max-w-sm mx-auto mt-6">
        <div className="flex justify-between items-center text-sm text-[var(--text-muted)] mb-1">
          <span>可视化进度</span>
          <span className="font-bold text-white">{progress}%</span>
        </div>
        <div className="w-full bg-black/30 h-4 p-1 border border-blue-800" style={{clipPath: 'polygon(0 0, 100% 0, 100% 100%, 3px 100%, 0 calc(100% - 3px))'}}>
          <div 
            className="h-full bg-gradient-to-r from-cyan-500 to-fuchsia-500 transition-all duration-300 ease-linear"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>
      
      <p className="mt-4 text-[var(--text-muted)] text-sm text-center min-h-[2rem] w-full transition-all duration-300">{step}</p>
    </div>
  );
};