"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ProcessingProgress, AnalysisConfig } from '@/types'
import { Loader2, CheckCircle, Clock, FileText, Settings, X } from 'lucide-react'

interface AnalysisProgressProps {
  processingProgress: ProcessingProgress | null
  isAnalyzing: boolean
  analysisConfig: AnalysisConfig
  uploadedFiles: File[]
  onCancel: () => void
}

export function AnalysisProgress({
  processingProgress,
  isAnalyzing,
  analysisConfig,
  uploadedFiles,
  onCancel
}: AnalysisProgressProps) {
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const totalProgress = processingProgress 
    ? Math.round((processingProgress.currentStep / processingProgress.totalSteps) * 100)
    : 0

  const analysisSteps = [
    'Parsing uploaded documents',
    'Validating job description quality', 
    'Applying Hay Method evaluation',
    'Applying Mercer IPE evaluation',
    'Categorizing work types',
    'Classifying role levels',
    'Cross-validating analyses',
    'Detecting role overlaps',
    'Identifying automation opportunities',
    'Generating optimization recommendations'
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Analysis in Progress</h2>
          <p className="text-muted-foreground">
            Processing {uploadedFiles.length} job descriptions with AI-powered analysis
          </p>
        </div>
        <Button variant="outline" onClick={onCancel} disabled={isAnalyzing}>
          <X className="w-4 h-4 mr-2" />
          Cancel
        </Button>
      </div>

      {/* Overall Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Loader2 className={`w-5 h-5 ${isAnalyzing ? 'animate-spin' : ''}`} />
            Overall Progress
          </CardTitle>
          <CardDescription>
            {processingProgress?.currentAgent || 'Initializing analysis...'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Step {processingProgress?.currentStep || 0} of {processingProgress?.totalSteps || 10}</span>
              <span>{totalProgress}%</span>
            </div>
            <Progress value={totalProgress} className="w-full" />
          </div>
          
          {processingProgress?.eta && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>Estimated completion: {processingProgress.eta}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Analysis Steps */}
      <Card>
        <CardHeader>
          <CardTitle>Analysis Pipeline</CardTitle>
          <CardDescription>
            Sequential processing through specialized AI agents
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analysisSteps.map((step, index) => {
              const isCompleted = processingProgress 
                ? processingProgress.completedSteps.includes(step) || index < (processingProgress.currentStep - 1)
                : false
              const isCurrent = processingProgress
                ? index === (processingProgress.currentStep - 1)
                : false

              return (
                <div key={index} className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    isCompleted 
                      ? 'bg-green-100 text-green-600' 
                      : isCurrent 
                        ? 'bg-blue-100 text-blue-600' 
                        : 'bg-gray-100 text-gray-400'
                  }`}>
                    {isCompleted ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : isCurrent ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <span className="text-xs font-medium">{index + 1}</span>
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${
                      isCompleted 
                        ? 'text-green-700' 
                        : isCurrent 
                          ? 'text-blue-700' 
                          : 'text-gray-500'
                    }`}>
                      {step}
                    </p>
                    {isCurrent && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Processing...
                      </p>
                    )}
                    {isCompleted && (
                      <p className="text-xs text-green-600 mt-1">
                        Completed
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Configuration Summary */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Input Files
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-2xl font-bold">{uploadedFiles.length}</div>
              <p className="text-sm text-muted-foreground">
                Total size: {formatFileSize(uploadedFiles.reduce((sum, file) => sum + file.size, 0))}
              </p>
              <div className="space-y-1">
                {uploadedFiles.slice(0, 3).map((file, index) => (
                  <div key={index} className="text-xs text-muted-foreground">
                    {file.name} ({formatFileSize(file.size)})
                  </div>
                ))}
                {uploadedFiles.length > 3 && (
                  <div className="text-xs text-muted-foreground">
                    ...and {uploadedFiles.length - 3} more files
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Analysis Configuration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Hay Method</span>
                <span className={`text-xs px-2 py-1 rounded ${
                  analysisConfig.includeHayEvaluation 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-gray-100 text-gray-500'
                }`}>
                  {analysisConfig.includeHayEvaluation ? 'Enabled' : 'Disabled'}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm">Mercer IPE</span>
                <span className={`text-xs px-2 py-1 rounded ${
                  analysisConfig.includeMercerIPE 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-gray-100 text-gray-500'
                }`}>
                  {analysisConfig.includeMercerIPE ? 'Enabled' : 'Disabled'}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm">Quality Threshold</span>
                <span className="text-sm font-medium">
                  {analysisConfig.qualityThreshold} points
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}