import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useFiles, UploadedFile } from '../contexts/FileContext';

const ACCEPTED_TYPES = {
  'application/pdf': ['.pdf'],
  'text/csv': ['.csv'],
  'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
  'video/*': ['.mp4', '.webm', '.mov', '.avi'],
  'application/zip': ['.zip'],
  'application/x-zip-compressed': ['.zip'],
};

const MAX_FILE_SIZE = 100 * 1024 * 1024;

const Upload: React.FC = () => {
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { addFiles } = useFiles();
  const navigate = useNavigate();

  const processFile = (file: File): Promise<Omit<UploadedFile, 'userId'>> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      let progress = 0;
      const progressInterval = setInterval(() => {
        progress += Math.random() * 30;
        if (progress >= 100) { progress = 100; clearInterval(progressInterval); }
        setUploadProgress(prev => ({ ...prev, [file.name]: Math.min(progress, 100) }));
      }, 200);
      
      reader.onload = () => {
        clearInterval(progressInterval);
        setUploadProgress(prev => ({ ...prev, [file.name]: 100 }));
        resolve({
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: file.name, type: file.type, size: file.size,
          uploadDate: new Date(), dataUrl: reader.result as string,
        });
      };
      reader.onerror = () => { clearInterval(progressInterval); reject(new Error('Failed to read file')); };
      reader.readAsDataURL(file);
    });
  };

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    rejectedFiles.forEach(({ file, errors }) => {
      errors.forEach((error: any) => {
        if (error.code === 'file-too-large') toast.error(`${file.name} is too large. Max 100MB.`);
        else if (error.code === 'file-invalid-type') toast.error(`${file.name} has unsupported type.`);
      });
    });
    if (acceptedFiles.length > 0) {
      setPendingFiles(prev => [...prev, ...acceptedFiles]);
      toast.info(`${acceptedFiles.length} file(s) added to queue.`);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: ACCEPTED_TYPES, maxSize: MAX_FILE_SIZE, multiple: true });

  const handleUpload = async () => {
    if (pendingFiles.length === 0) { toast.warning('Please add files first.'); return; }
    setIsProcessing(true);
    try {
      const uploadedFiles: Omit<UploadedFile, 'userId'>[] = [];
      for (const file of pendingFiles) {
        setUploadProgress(prev => ({ ...prev, [file.name]: 0 }));
        uploadedFiles.push(await processFile(file));
      }
      await new Promise(resolve => setTimeout(resolve, 500));
      addFiles(uploadedFiles);
      setPendingFiles([]); setUploadProgress({});
      toast.success(`Successfully uploaded ${uploadedFiles.length} file(s)!`);
      navigate('/results');
    } catch { toast.error('Failed to upload. Please try again.'); }
    finally { setIsProcessing(false); }
  };

  const removeFromQueue = (index: number) => setPendingFiles(prev => prev.filter((_, i) => i !== index));
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024, sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };
  const getFileIcon = (type: string): string => {
    if (type.startsWith('image/')) return 'bi-file-image text-success';
    if (type.startsWith('video/')) return 'bi-file-play text-danger';
    if (type === 'application/pdf') return 'bi-file-pdf text-danger';
    if (type === 'text/csv') return 'bi-file-spreadsheet text-success';
    if (type.includes('zip')) return 'bi-file-zip text-warning';
    return 'bi-file-earmark text-secondary';
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="text-center mb-4">
            <h1 className="display-6 fw-bold text-dark">Upload Files</h1>
            <p className="text-muted">Upload PDFs, CSVs, images, videos, or ZIP files</p>
          </div>
          <div {...getRootProps()} className={`border border-3 border-dashed rounded-4 p-5 text-center mb-4 ${isDragActive ? 'border-primary bg-primary bg-opacity-10' : 'border-secondary bg-light'}`} style={{ cursor: 'pointer', minHeight: '250px' }}>
            <input {...getInputProps()} />
            <div className="py-4">
              <i className={`bi bi-cloud-arrow-up display-1 ${isDragActive ? 'text-primary' : 'text-muted'}`}></i>
              <h4 className="mt-3 fw-semibold">{isDragActive ? 'Drop files here...' : 'Drag & drop files here'}</h4>
              <p className="text-muted mb-3">or click to browse</p>
              <div className="d-flex flex-wrap justify-content-center gap-2">
                {['PDF', 'CSV', 'Images', 'Videos', 'ZIP'].map(t => <span key={t} className="badge bg-secondary">{t}</span>)}
              </div>
              <small className="text-muted d-block mt-2">Max: 100MB</small>
            </div>
          </div>
          {pendingFiles.length > 0 && (
            <div className="card shadow-sm mb-4">
              <div className="card-header bg-white d-flex justify-content-between align-items-center">
                <h5 className="mb-0"><i className="bi bi-list-ul me-2"></i>Files ({pendingFiles.length})</h5>
                <button className="btn btn-sm btn-outline-danger" onClick={() => setPendingFiles([])} disabled={isProcessing}>Clear</button>
              </div>
              <ul className="list-group list-group-flush">
                {pendingFiles.map((file, index) => (
                  <li key={index} className="list-group-item d-flex align-items-center">
                    <i className={`bi ${getFileIcon(file.type)} fs-4 me-3`}></i>
                    <div className="flex-grow-1">
                      <div className="fw-medium text-truncate" style={{ maxWidth: '300px' }}>{file.name}</div>
                      <small className="text-muted">{formatFileSize(file.size)}</small>
                      {uploadProgress[file.name] !== undefined && <div className="progress mt-1" style={{ height: '4px' }}><div className="progress-bar" style={{ width: `${uploadProgress[file.name]}%` }}></div></div>}
                    </div>
                    <button className="btn btn-sm btn-outline-danger ms-2" onClick={() => removeFromQueue(index)} disabled={isProcessing}><i className="bi bi-x-lg"></i></button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="d-grid">
            <button className="btn btn-primary btn-lg py-3" onClick={handleUpload} disabled={pendingFiles.length === 0 || isProcessing}>
              {isProcessing ? <><span className="spinner-border spinner-border-sm me-2"></span>Processing...</> : <><i className="bi bi-cloud-upload me-2"></i>Upload {pendingFiles.length > 0 ? `${pendingFiles.length} File(s)` : 'Files'}</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Upload;
