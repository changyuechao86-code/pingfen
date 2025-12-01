import React from 'react';

// --- Step 1: Upload Component ---

interface UploadStepProps {
  onFileSelect: (file: File) => void;
  error: string | null;
}

export const UploadStep: React.FC<UploadStepProps> = ({ onFileSelect, error }) => {
  const handleFileChange = (files: FileList | null) => {
    const file = files?.[0];
    if (file && file.type.startsWith('video/')) {
      onFileSelect(file);
    } else if (file) {
      alert("文件格式不支持，请选择一个有效的视频文件。");
    }
  };

  return (
    <div className="sci-fi-panel w-full max-w-3xl mx-auto p-8 text-center">
      {error && <div className="bg-red-500/30 border border-red-500 text-red-200 p-4 mb-6 text-sm">{error}</div>}
      <h2 className="text-3xl font-bold text-white mb-2" style={{textShadow: 'var(--glow-primary)'}}>上传您的剪辑视频</h2>
      <p className="text-base text-[var(--text-muted)] mt-1 mb-8">支持 MP4, MOV, AVI 等格式, 文件大小建议不超过 2GB</p>
      
      <div className="mt-8">
        <input id="upload-file-input" type="file" className="hidden" accept="video/*" onChange={(e) => handleFileChange(e.target.files)} />
        <button 
          onClick={() => document.getElementById('upload-file-input')?.click()} 
          className="sci-fi-button text-lg font-bold uppercase px-10 py-4 bg-cyan-500 text-white border border-cyan-300 shadow-[var(--glow-primary)] hover:shadow-[0_0_20px_var(--primary)]"
        >
          点击上传视频
        </button>
      </div>
    </div>
  );
};