import { useState, useRef } from 'react'
import { Camera, Upload, X, Loader2, CheckCircle } from 'lucide-react'
import { uploadIDPhoto } from '../lib/firebase'

interface IDUploadProps {
  onUploadComplete: (url: string) => void
  initialUrl?: string
}

export default function IDUpload({ onUploadComplete, initialUrl }: IDUploadProps) {
  const [preview, setPreview] = useState<string | null>(initialUrl || null)
  const [uploading, setUploading] = useState(false)
  const [uploaded, setUploaded] = useState(!!initialUrl)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file')
      return
    }
    
    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be less than 10MB')
      return
    }
    
    setError(null)
    
    // Show preview immediately
    const reader = new FileReader()
    reader.onload = (e) => {
      setPreview(e.target?.result as string)
    }
    reader.readAsDataURL(file)
    
    // Upload to Firebase
    setUploading(true)
    try {
      const url = await uploadIDPhoto(file)
      onUploadComplete(url)
      setUploaded(true)
    } catch (err) {
      console.error('Upload error:', err)
      setError('Failed to upload image. Please try again.')
      setPreview(null)
    } finally {
      setUploading(false)
    }
  }
  
  const clearImage = () => {
    setPreview(null)
    setUploaded(false)
    setError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    onUploadComplete('')
  }
  
  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }
  
  return (
    <div className="id-upload-container">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
        id="id-photo-input"
      />
      
      {!preview ? (
        <div className="id-upload-dropzone" onClick={triggerFileInput}>
          <div className="id-upload-icon">
            <Camera size={48} />
          </div>
          <h3>Upload Government ID</h3>
          <p className="text-muted">Take a photo or select an image of your valid ID</p>
          <div className="id-upload-buttons">
            <button type="button" className="btn btn-primary">
              <Camera size={18} />
              Take Photo
            </button>
            <button type="button" className="btn btn-secondary">
              <Upload size={18} />
              Choose File
            </button>
          </div>
        </div>
      ) : (
        <div className="id-upload-preview">
          <div className="preview-image-container">
            <img src={preview} alt="ID Preview" className="preview-image" />
            {uploading && (
              <div className="upload-overlay">
                <Loader2 className="spinner" size={32} />
                <span>Uploading...</span>
              </div>
            )}
            {uploaded && !uploading && (
              <div className="upload-success">
                <CheckCircle size={24} />
                <span>Uploaded</span>
              </div>
            )}
          </div>
          <button 
            type="button" 
            className="btn btn-secondary btn-sm clear-btn"
            onClick={clearImage}
            disabled={uploading}
          >
            <X size={16} />
            Remove
          </button>
        </div>
      )}
      
      {error && (
        <p className="error-text">{error}</p>
      )}
      
      <style>{`
        .id-upload-container {
          width: 100%;
        }
        
        .id-upload-dropzone {
          border: 2px dashed var(--color-border);
          border-radius: var(--radius-lg);
          padding: 2rem;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s ease;
          background: var(--color-bg-secondary);
        }
        
        .id-upload-dropzone:hover {
          border-color: var(--color-primary);
          background: var(--color-bg-primary);
        }
        
        .id-upload-icon {
          color: var(--color-text-muted);
          margin-bottom: 1rem;
        }
        
        .id-upload-dropzone h3 {
          margin: 0 0 0.5rem;
          font-size: 1.1rem;
        }
        
        .id-upload-dropzone p {
          margin: 0 0 1.5rem;
          font-size: 0.875rem;
        }
        
        .id-upload-buttons {
          display: flex;
          gap: 0.75rem;
          justify-content: center;
        }
        
        .id-upload-preview {
          position: relative;
        }
        
        .preview-image-container {
          position: relative;
          border-radius: var(--radius-md);
          overflow: hidden;
          margin-bottom: 0.75rem;
        }
        
        .preview-image {
          width: 100%;
          max-height: 300px;
          object-fit: contain;
          background: #f5f5f5;
          border-radius: var(--radius-md);
        }
        
        .upload-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          color: white;
        }
        
        .spinner {
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .upload-success {
          position: absolute;
          top: 0.75rem;
          right: 0.75rem;
          background: var(--color-success);
          color: white;
          padding: 0.375rem 0.75rem;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          gap: 0.375rem;
          font-size: 0.875rem;
          font-weight: 500;
        }
        
        .clear-btn {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }
        
        .error-text {
          color: var(--color-danger);
          font-size: 0.875rem;
          margin-top: 0.5rem;
        }
      `}</style>
    </div>
  )
}
