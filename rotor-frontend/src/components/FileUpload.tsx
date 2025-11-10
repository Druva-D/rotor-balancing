import React, { useState } from 'react';

interface FileUploadProps {
  label: string;
  accept: string;
  onFileSelect: (file: File) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ label, accept, onFileSelect }) => {
  const [fileName, setFileName] = useState<string>('');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFileName(file.name);
      onFileSelect(file);
    }
  };

  return (
    <div style={{ marginBottom: '20px' }}>
      <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
        {label}
      </label>
      <input
        type="file"
        accept={accept}
        onChange={handleFileChange}
        style={{
          padding: '10px',
          border: '2px solid #ddd',
          borderRadius: '4px',
          cursor: 'pointer',
          width: '100%'
        }}
      />
      {fileName && (
        <p style={{ marginTop: '8px', color: '#666', fontSize: '14px' }}>
          Selected: {fileName}
        </p>
      )}
    </div>
  );
};

export default FileUpload;
