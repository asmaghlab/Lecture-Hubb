import React, { useState, useEffect } from 'react';
import { UploadedFile } from '../contexts/FileContext';

interface FilePreviewModalProps {
  file: UploadedFile | null;
  show: boolean;
  onHide: () => void;
}

const FilePreviewModal: React.FC<FilePreviewModalProps> = ({ file, show, onHide }) => {
  const [csvData, setCsvData] = useState<string[][]>([]);

  useEffect(() => {
    if (file?.type === 'text/csv' && file.dataUrl) {
      // Parse CSV
      const base64 = file.dataUrl.split(',')[1];
      const decoded = atob(base64);
      const lines = decoded.split('\n').filter(line => line.trim());
      const parsed = lines.map(line => line.split(',').map(cell => cell.trim()));
      setCsvData(parsed);
    }
  }, [file]);

  if (!file) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = file.dataUrl;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderPreview = () => {
    if (file.type.startsWith('image/')) {
      return (
        <div className="text-center">
          <img 
            src={file.dataUrl} 
            alt={file.name}
            className="img-fluid rounded"
            style={{ maxHeight: '70vh' }}
          />
        </div>
      );
    }

    if (file.type.startsWith('video/')) {
      return (
        <div className="ratio ratio-16x9">
          <video controls className="rounded">
            <source src={file.dataUrl} type={file.type} />
            Your browser does not support the video tag.
          </video>
        </div>
      );
    }

    if (file.type === 'application/pdf') {
      return (
        <div className="text-center py-4">
          <i className="bi bi-file-pdf display-1 text-danger mb-3"></i>
          <h5>PDF Preview</h5>
          <p className="text-muted mb-4">
            PDF preview is available in a new tab or you can download the file.
          </p>
          <div className="d-flex gap-2 justify-content-center">
            <a 
              href={file.dataUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              <i className="bi bi-box-arrow-up-right me-2"></i>
              Open in New Tab
            </a>
            <button className="btn btn-outline-primary" onClick={handleDownload}>
              <i className="bi bi-download me-2"></i>
              Download
            </button>
          </div>
        </div>
      );
    }

    if (file.type === 'text/csv') {
      return (
        <div className="table-responsive" style={{ maxHeight: '60vh' }}>
          <table className="table table-sm table-striped table-bordered mb-0">
            <thead className="table-dark sticky-top">
              <tr>
                {csvData[0]?.map((header, i) => (
                  <th key={i}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {csvData.slice(1).map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    return (
      <div className="text-center py-4">
        <i className="bi bi-file-earmark display-1 text-muted mb-3"></i>
        <p className="text-muted">Preview not available for this file type.</p>
        <button className="btn btn-primary" onClick={handleDownload}>
          <i className="bi bi-download me-2"></i>
          Download File
        </button>
      </div>
    );
  };

  return (
    <>
      <div 
        className={`modal fade ${show ? 'show d-block' : ''}`} 
        tabIndex={-1}
        style={{ backgroundColor: show ? 'rgba(0,0,0,0.5)' : 'transparent' }}
        onClick={onHide}
      >
        <div 
          className="modal-dialog modal-xl modal-dialog-centered"
          onClick={e => e.stopPropagation()}
        >
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title text-truncate" style={{ maxWidth: '80%' }}>
                <i className="bi bi-file-earmark me-2"></i>
                {file.name}
              </h5>
              <button 
                type="button" 
                className="btn-close" 
                onClick={onHide}
              ></button>
            </div>
            <div className="modal-body">
              {renderPreview()}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline-primary" onClick={handleDownload}>
                <i className="bi bi-download me-2"></i>
                Download
              </button>
              <button className="btn btn-secondary" onClick={onHide}>
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default FilePreviewModal;
