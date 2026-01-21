import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';

export interface UploadedFile {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadDate: Date;
  dataUrl: string;
  userId: string;
}

interface FileContextType {
  files: UploadedFile[];
  addFiles: (newFiles: Omit<UploadedFile, 'userId'>[]) => void;
  deleteFile: (id: string) => void;
  clearFiles: () => void;
}

const FileContext = createContext<FileContextType | undefined>(undefined);

const getStorageKey = (userId: string) => `uploadedFiles_${userId}`;

export const useFiles = () => {
  const context = useContext(FileContext);
  if (!context) {
    throw new Error('useFiles must be used within a FileProvider');
  }
  return context;
};

interface FileProviderProps {
  children: ReactNode;
}

export const FileProvider: React.FC<FileProviderProps> = ({ children }) => {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const { user } = useAuth();

  // Load files from localStorage when user changes
  useEffect(() => {
    if (user) {
      const storedFiles = localStorage.getItem(getStorageKey(user.id));
      if (storedFiles) {
        try {
          const parsed = JSON.parse(storedFiles);
          setFiles(parsed.map((f: UploadedFile) => ({
            ...f,
            uploadDate: new Date(f.uploadDate),
          })));
        } catch {
          setFiles([]);
        }
      } else {
        setFiles([]);
      }
    } else {
      setFiles([]);
    }
  }, [user]);

  const addFiles = (newFiles: Omit<UploadedFile, 'userId'>[]) => {
    if (!user) return;
    const filesWithUserId = newFiles.map(f => ({ ...f, userId: user.id }));
    setFiles(prev => {
      const updated = [...prev, ...filesWithUserId];
      localStorage.setItem(getStorageKey(user.id), JSON.stringify(updated));
      return updated;
    });
  };

  const deleteFile = (id: string) => {
    if (!user) return;
    setFiles(prev => {
      const updated = prev.filter(file => file.id !== id);
      localStorage.setItem(getStorageKey(user.id), JSON.stringify(updated));
      return updated;
    });
  };

  const clearFiles = () => {
    if (!user) return;
    setFiles([]);
    localStorage.removeItem(getStorageKey(user.id));
  };

  return (
    <FileContext.Provider value={{ files, addFiles, deleteFile, clearFiles }}>
      {children}
    </FileContext.Provider>
  );
};
