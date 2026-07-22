import { DragEvent, useRef, useState } from 'react';

interface DocumentUploaderProps {
  onUpload: (file: File) => void;
  isUploading?: boolean;
}

export function DocumentUploader({
  onUpload,
  isUploading = false,
}: DocumentUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    if (isUploading) return;
    const files = e.dataTransfer.files;
    if (files.length > 0) onUpload(files[0]);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) onUpload(files[0]);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onDrop={handleDrop}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onClick={() => !isUploading && fileInputRef.current?.click()}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !isUploading) {
          e.preventDefault();
          fileInputRef.current?.click();
        }
      }}
      className="grid min-h-[16rem] cursor-pointer place-items-center gap-3 rounded-xl p-8 text-center"
      style={{
        background: dragOver
          ? 'var(--md-sys-color-secondary-container)'
          : 'var(--md-sys-color-surface-container)',
        color: dragOver
          ? 'var(--md-sys-color-on-secondary-container)'
          : 'var(--md-sys-color-on-surface)',
        boxShadow: dragOver
          ? 'inset 0 0 0 2px var(--md-sys-color-primary)'
          : 'inset 0 0 0 1px dashed var(--md-sys-color-outline-variant)',
        opacity: isUploading ? 0.6 : 1,
        cursor: isUploading ? 'not-allowed' : 'pointer',
      }}
      aria-disabled={isUploading}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.txt,.md"
        onChange={handleFileSelect}
        className="hidden"
        disabled={isUploading}
      />
      {isUploading ? (
        <>
          <md-circular-progress indeterminate />
          <p className="md-typescale-title-medium m-0">Adding document…</p>
        </>
      ) : (
        <>
          <span className="md-metric__icon"><md-icon>upload_file</md-icon></span>
          <p className="md-typescale-title-medium m-0">Drop a source file here</p>
          <p className="md-typescale-body-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            or click to browse · PDF, TXT, and Markdown
          </p>
        </>
      )}
    </div>
  );
}
