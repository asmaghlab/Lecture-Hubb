import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useFiles, UploadedFile } from '../contexts/FileContext';
import FilePreviewModal from '../components/FilePreviewModal';

const Results: React.FC = () => {
  const { files, deleteFile } = useFiles();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedFile, setSelectedFile] = useState<UploadedFile | null>(null);
  const [showModal, setShowModal] = useState(false);

  const filteredFiles = useMemo(() => {
    return files.filter(file => {
      const matchesSearch = file.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'all' || 
        (filterType === 'image' && file.type.startsWith('image/')) ||
        (filterType === 'video' && file.type.startsWith('video/')) ||
        (filterType === 'pdf' && file.type === 'application/pdf') ||
        (filterType === 'csv' && file.type === 'text/csv') ||
        (filterType === 'zip' && file.type.includes('zip'));
      return matchesSearch && matchesType;
    });
  }, [files, searchTerm, filterType]);

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      deleteFile(id);
      toast.success('File deleted successfully.');
    }
  };

  const handlePreview = (file: UploadedFile) => {
    setSelectedFile(file);
    setShowModal(true);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (date: Date): string => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getFileIcon = (type: string): string => {
    if (type.startsWith('image/')) return 'bi-file-image text-success';
    if (type.startsWith('video/')) return 'bi-file-play text-danger';
    if (type === 'application/pdf') return 'bi-file-pdf text-danger';
    if (type === 'text/csv') return 'bi-file-spreadsheet text-success';
    if (type.includes('zip')) return 'bi-file-zip text-warning';
    return 'bi-file-earmark text-secondary';
  };

  const getTypeBadge = (type: string): { text: string; color: string } => {
    if (type.startsWith('image/')) return { text: 'Image', color: 'success' };
    if (type.startsWith('video/')) return { text: 'Video', color: 'danger' };
    if (type === 'application/pdf') return { text: 'PDF', color: 'warning' };
    if (type === 'text/csv') return { text: 'CSV', color: 'info' };
    if (type.includes('zip')) return { text: 'ZIP', color: 'secondary' };
    return { text: 'File', color: 'secondary' };
  };

  if (files.length === 0) {
    return (
      <div className="container py-5">
        <div className="text-center py-5">
          <i className="bi bi-folder2-open display-1 text-muted"></i>
          <h3 className="mt-4 text-dark">No Files Uploaded Yet</h3>
          <p className="text-muted mb-4">
            Start by uploading some lecture files to see them here.
          </p>
          <Link to="/upload" className="btn btn-primary btn-lg">
            <i className="bi bi-cloud-upload me-2"></i>
            Upload Files
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
        <div>
          <h1 className="display-6 fw-bold text-dark mb-1">Your Files</h1>
          <p className="text-muted mb-0">{files.length} file(s) uploaded</p>
        </div>
        <Link to="/upload" className="btn btn-primary">
          <i className="bi bi-plus-lg me-2"></i>
          Upload More
        </Link>
      </div>

      {/* Filters */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3 align-items-center">
            <div className="col-md-5">
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search files..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-4">
              <select
                className="form-select"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="all">All Types</option>
                <option value="image">Images</option>
                <option value="video">Videos</option>
                <option value="pdf">PDFs</option>
                <option value="csv">CSVs</option>
                <option value="zip">ZIP Files</option>
              </select>
            </div>
            <div className="col-md-3">
              <div className="btn-group w-100">
                <button
                  className={`btn ${viewMode === 'grid' ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => setViewMode('grid')}
                >
                  <i className="bi bi-grid-3x3-gap"></i>
                </button>
                <button
                  className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => setViewMode('list')}
                >
                  <i className="bi bi-list"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {filteredFiles.length === 0 ? (
        <div className="text-center py-5">
          <i className="bi bi-search display-4 text-muted"></i>
          <p className="mt-3 text-muted">No files match your search criteria.</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="row g-4">
          {filteredFiles.map((file) => {
            const badge = getTypeBadge(file.type);
            return (
              <div key={file.id} className="col-sm-6 col-lg-4 col-xl-3">
                <div className="card h-100 shadow-sm hover-shadow">
                  <div 
                    className="card-img-top bg-light d-flex align-items-center justify-content-center"
                    style={{ height: '160px', cursor: 'pointer' }}
                    onClick={() => handlePreview(file)}
                  >
                    {file.type.startsWith('image/') ? (
                      <img 
                        src={file.dataUrl} 
                        alt={file.name}
                        className="img-fluid h-100 w-100"
                        style={{ objectFit: 'cover' }}
                      />
                    ) : file.type.startsWith('video/') ? (
                      <div className="text-center">
                        <i className="bi bi-play-circle display-3 text-danger"></i>
                      </div>
                    ) : (
                      <i className={`bi ${getFileIcon(file.type)} display-3`}></i>
                    )}
                  </div>
                  <div className="card-body">
                    <h6 className="card-title text-truncate mb-1" title={file.name}>
                      {file.name}
                    </h6>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className={`badge bg-${badge.color}`}>{badge.text}</span>
                      <small className="text-muted">{formatFileSize(file.size)}</small>
                    </div>
                    <small className="text-muted d-block mb-3">
                      {formatDate(file.uploadDate)}
                    </small>
                    <div className="btn-group w-100">
                      <button 
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handlePreview(file)}
                      >
                        <i className="bi bi-eye"></i> View
                      </button>
                      <button 
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(file.id, file.name)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>File</th>
                  <th>Type</th>
                  <th>Size</th>
                  <th>Uploaded</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredFiles.map((file) => {
                  const badge = getTypeBadge(file.type);
                  return (
                    <tr key={file.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <i className={`bi ${getFileIcon(file.type)} fs-4 me-3`}></i>
                          <span className="text-truncate" style={{ maxWidth: '200px' }}>
                            {file.name}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className={`badge bg-${badge.color}`}>{badge.text}</span>
                      </td>
                      <td>{formatFileSize(file.size)}</td>
                      <td>{formatDate(file.uploadDate)}</td>
                      <td className="text-end">
                        <button 
                          className="btn btn-sm btn-outline-primary me-2"
                          onClick={() => handlePreview(file)}
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                        <button 
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(file.id, file.name)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <FilePreviewModal
        file={selectedFile}
        show={showModal}
        onHide={() => setShowModal(false)}
      />
    </div>
  );
};

export default Results;
