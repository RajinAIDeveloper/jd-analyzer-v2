"use client"

import { useCallback, useState, useEffect } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, File, X, AlertCircle, Check } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

interface FileWithPreview extends File {
  preview?: string
  uploadProgress?: number
  uploadStatus?: 'pending' | 'uploading' | 'success' | 'error'
  errorMessage?: string
}

interface FileUploadZoneProps {
  onFilesChange: (files: File[]) => void
  maxFiles?: number
  acceptedFileTypes?: string[]
  maxFileSize?: number // in bytes
  className?: string
}

export function FileUploadZone({
  onFilesChange,
  maxFiles = 10,
  acceptedFileTypes = ['.pdf', '.docx', '.txt'],
  maxFileSize = 10 * 1024 * 1024, // 10MB
  className
}: FileUploadZoneProps) {
  const [files, setFiles] = useState<FileWithPreview[]>([])
  const [uploadProgress, setUploadProgress] = useState(0)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return
    
    const newFiles = acceptedFiles.map(file => Object.assign(file, {
      preview: URL.createObjectURL(file),
      uploadProgress: 0,
      uploadStatus: 'pending' as const
    }))

    setFiles(prev => {
      const combined = [...prev, ...newFiles]
      const limited = combined.slice(0, maxFiles)
      
      // If we had to truncate files, show a warning
      if (combined.length > maxFiles) {
        console.warn(`Only ${maxFiles} files allowed. ${combined.length - maxFiles} files were not added.`)
      }
      
      return limited
    })
  }, [maxFiles])

  // Notify parent component when files change
  useEffect(() => {
    onFilesChange(files)
  }, [files, onFilesChange])

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    },
    maxSize: maxFileSize,
    multiple: true,
    // Don't set maxFiles in dropzone - handle it manually in onDrop
    noClick: false,
    noKeyboard: false,
    disabled: files.length >= maxFiles
  })

  const removeFile = useCallback((index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }, [])

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getFileIcon = (file: File) => {
    if (file.type.includes('pdf')) return '📄'
    if (file.type.includes('word') || file.name.endsWith('.docx')) return '📝'
    return '📄'
  }

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'success': return <Check className="h-4 w-4 text-green-500" />
      case 'error': return <AlertCircle className="h-4 w-4 text-red-500" />
      case 'uploading': return <div className="h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      default: return null
    }
  }

  return (
    <div className={cn("space-y-4", className)}>
      <Card>
        <CardHeader>
          <CardTitle>Upload Job Descriptions</CardTitle>
          <CardDescription>
            Drop your JD files here or click to browse. Accepted formats: PDF, DOCX, TXT (max {maxFiles} files, {formatFileSize(maxFileSize)} each)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            {...getRootProps()}
            className={cn(
              "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
              files.length >= maxFiles 
                ? "border-muted-foreground/25 bg-muted/30 cursor-not-allowed" 
                : isDragActive 
                  ? "border-primary bg-primary/5 cursor-pointer" 
                  : "border-muted-foreground/25 hover:border-primary/50 cursor-pointer"
            )}
          >
            <input {...getInputProps()} />
            <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            {files.length >= maxFiles ? (
              <div className="space-y-2">
                <p className="text-lg font-medium text-muted-foreground">Maximum files reached</p>
                <p className="text-sm text-muted-foreground">
                  You can upload up to {maxFiles} files. Remove some files to add new ones.
                </p>
              </div>
            ) : isDragActive ? (
              <p className="text-lg font-medium text-primary">Drop files here...</p>
            ) : (
              <div className="space-y-2">
                <p className="text-lg font-medium">Drag & drop files here</p>
                <p className="text-sm text-muted-foreground">or click to browse</p>
                <p className="text-xs text-muted-foreground">
                  {acceptedFileTypes.join(', ')} files accepted ({files.length}/{maxFiles} files)
                </p>
              </div>
            )}
          </div>

          {fileRejections.length > 0 && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <h4 className="font-medium text-red-800 mb-2">File Upload Errors:</h4>
              <ul className="text-sm text-red-700 space-y-1">
                {fileRejections.map(({ file, errors }) => (
                  <li key={file.name} className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-medium">{file.name}:</span>
                      <ul className="ml-4">
                        {errors.map(error => (
                          <li key={error.code}>• {error.message}</li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {files.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Uploaded Files ({files.length})</CardTitle>
            <CardDescription>
              Review your uploaded job descriptions before analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {files.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="flex items-center gap-3 p-3 border rounded-lg bg-card"
                >
                  <div className="text-2xl">{getFileIcon(file)}</div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm truncate">{file.name}</p>
                      {getStatusIcon(file.uploadStatus)}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>{formatFileSize(file.size)}</span>
                      <span>{file.type || 'Unknown type'}</span>
                    </div>
                    
                    {file.uploadProgress !== undefined && file.uploadProgress > 0 && file.uploadProgress < 100 && (
                      <div className="mt-2">
                        <Progress value={file.uploadProgress} className="h-1" />
                      </div>
                    )}
                    
                    {file.errorMessage && (
                      <p className="text-xs text-red-600 mt-1">{file.errorMessage}</p>
                    )}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeFile(index)}
                    className="flex-shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}