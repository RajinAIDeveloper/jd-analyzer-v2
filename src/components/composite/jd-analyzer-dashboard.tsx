"use client"

import { useState, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { FileUploadZone } from './file-upload-zone'
import { AnalysisConfiguration } from './analysis-configuration'
import { AnalysisProgress } from './analysis-progress'
import { ResultsDashboard } from './results-dashboard'
import { WorkflowState, ProcessingProgress, AnalysisConfig } from '@/types'
import { WorkflowOrchestrator } from '@/lib/agents/workflow-orchestrator'
import { InteractiveWorkflowCoordinator } from '@/components/interactive/interactive-workflow-coordinator'
import { Play, Settings, BarChart3, Users, Zap } from 'lucide-react'

type DashboardStep = 'upload' | 'configure' | 'analyzing' | 'results'
type WorkflowMode = 'legacy' | 'interactive'

export function JDAnalyzerDashboard() {
  const [currentStep, setCurrentStep] = useState<DashboardStep>('upload')
  const [workflowMode, setWorkflowMode] = useState<WorkflowMode>('interactive')
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const [analysisConfig, setAnalysisConfig] = useState<AnalysisConfig>({
    includeHayEvaluation: true,
    includeMercerIPE: true,
    qualityThreshold: 60
  })
  const [workflowState, setWorkflowState] = useState<WorkflowState | null>(null)
  const [processingProgress, setProcessingProgress] = useState<ProcessingProgress | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisError, setAnalysisError] = useState<string | null>(null)

  const handleFilesChange = useCallback((files: File[]) => {
    setUploadedFiles(files)
  }, [])

  const handleConfigurationComplete = useCallback((config: AnalysisConfig) => {
    setAnalysisConfig(config)
    if (workflowMode === 'legacy') {
      setCurrentStep('analyzing')
      // Start analysis with current files
      startAnalysisWithFiles(uploadedFiles, config)
    } else {
      // Interactive mode - directly proceed to configure step which contains the coordinator
      setCurrentStep('configure')
    }
  }, [uploadedFiles, workflowMode])

  const startAnalysisWithFiles = useCallback(async (files: File[], config: AnalysisConfig) => {
    if (files.length === 0) {
      setAnalysisError('Please upload at least one job description file')
      return
    }

    setIsAnalyzing(true)
    setAnalysisError(null)

    try {
      // Initialize workflow orchestrator (API keys are handled internally)
      const orchestrator = new WorkflowOrchestrator()

      // Prepare initial state
      const initialState: Partial<WorkflowState> = {
        inputFiles: files,
        analysisConfig: config,
        userContext: {
          organizationSize: 'Medium',
          industry: 'Technology',
          analysisGoals: ['Optimize organizational structure', 'Identify automation opportunities', 'Improve role clarity']
        }
      }

      // Starting analysis with files
      console.log('Analysis started with', files.length, 'files')

      // Execute workflow with progress callback
      const result = await orchestrator.executeWorkflow(
        initialState,
        (progress) => {
          setProcessingProgress(progress)
        }
      )

      setWorkflowState(result)
      setCurrentStep('results')

    } catch (error) {
      console.error('Analysis failed:', error)
      setAnalysisError(error instanceof Error ? error.message : 'Analysis failed unexpectedly')
    } finally {
      setIsAnalyzing(false)
    }
  }, [])

  const startAnalysis = useCallback(async () => {
    await startAnalysisWithFiles(uploadedFiles, analysisConfig)
  }, [uploadedFiles, analysisConfig, startAnalysisWithFiles])

  const resetAnalysis = useCallback(() => {
    setCurrentStep('upload')
    setUploadedFiles([])
    setWorkflowState(null)
    setProcessingProgress(null)
    setIsAnalyzing(false)
    setAnalysisError(null)
  }, [])

  const proceedToConfiguration = () => {
    if (uploadedFiles.length === 0) {
      setAnalysisError('Please upload at least one job description file')
      return
    }
    setAnalysisError(null)
    setCurrentStep('configure')
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">JD Analyzer v2</h1>
              <p className="text-muted-foreground mt-1">
                AI-powered job description analysis and organizational optimization
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Workflow Mode Toggle */}
              <div className="flex items-center gap-2 px-3 py-1 rounded-lg border bg-muted/50">
                <span className="text-sm font-medium">Mode:</span>
                <div className="flex">
                  <button
                    onClick={() => setWorkflowMode('interactive')}
                    className={`px-2 py-1 text-xs rounded-l-md border-r ${
                      workflowMode === 'interactive' 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-background hover:bg-muted'
                    }`}
                  >
                    <Users className="w-3 h-3 inline mr-1" />
                    Interactive
                  </button>
                  <button
                    onClick={() => setWorkflowMode('legacy')}
                    className={`px-2 py-1 text-xs rounded-r-md ${
                      workflowMode === 'legacy' 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-background hover:bg-muted'
                    }`}
                  >
                    <Zap className="w-3 h-3 inline mr-1" />
                    Legacy
                  </button>
                </div>
              </div>
              
              {/* Progress indicator */}
              <div className="flex items-center gap-2 text-sm">
                <div className={`flex items-center gap-1 px-2 py-1 rounded ${
                  currentStep === 'upload' ? 'bg-primary text-primary-foreground' : 
                  ['configure', 'analyzing', 'results'].includes(currentStep) ? 'bg-green-100 text-green-700' : 'bg-muted'
                }`}>
                  <span className="w-4 h-4 rounded-full bg-current opacity-70" />
                  Upload
                </div>
                <div className={`flex items-center gap-1 px-2 py-1 rounded ${
                  currentStep === 'configure' ? 'bg-primary text-primary-foreground' :
                  ['analyzing', 'results'].includes(currentStep) ? 'bg-green-100 text-green-700' : 'bg-muted'
                }`}>
                  <Settings className="w-4 h-4" />
                  Configure
                </div>
                <div className={`flex items-center gap-1 px-2 py-1 rounded ${
                  currentStep === 'analyzing' ? 'bg-primary text-primary-foreground' :
                  currentStep === 'results' ? 'bg-green-100 text-green-700' : 'bg-muted'
                }`}>
                  <Play className="w-4 h-4" />
                  Analyze
                </div>
                <div className={`flex items-center gap-1 px-2 py-1 rounded ${
                  currentStep === 'results' ? 'bg-primary text-primary-foreground' : 'bg-muted'
                }`}>
                  <BarChart3 className="w-4 h-4" />
                  Results
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {analysisError && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-red-500 mt-2" />
                <div>
                  <h3 className="font-medium text-red-800">Analysis Error</h3>
                  <p className="text-sm text-red-700 mt-1">{analysisError}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Upload Step */}
        {currentStep === 'upload' && (
          <div className="space-y-6">
            <FileUploadZone
              onFilesChange={handleFilesChange}
              maxFiles={20}
              acceptedFileTypes={['.pdf', '.docx', '.txt']}
              maxFileSize={10 * 1024 * 1024} // 10MB
            />

            {uploadedFiles.length > 0 && (
              <div className="flex justify-center">
                <Button 
                  onClick={proceedToConfiguration}
                  size="lg"
                  className="px-8"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Configure Analysis
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Interactive Workflow Mode */}
        {workflowMode === 'interactive' && currentStep === 'configure' && (
          <div className="space-y-6">
            <InteractiveWorkflowCoordinator
              initialFiles={uploadedFiles}
              analysisConfig={analysisConfig}
              onComplete={(result) => {
                setWorkflowState(result)
                setCurrentStep('results')
              }}
              onError={(error) => {
                setAnalysisError(error)
              }}
              onProgress={(progress) => {
                setProcessingProgress(progress)
              }}
            />
          </div>
        )}

        {/* Legacy Configuration Step */}
        {workflowMode === 'legacy' && currentStep === 'configure' && (
          <div className="space-y-6">
            <AnalysisConfiguration
              initialConfig={analysisConfig}
              uploadedFiles={uploadedFiles}
              onConfigurationComplete={handleConfigurationComplete}
              onBack={() => setCurrentStep('upload')}
            />
          </div>
        )}

        {/* Legacy Analysis Step */}
        {workflowMode === 'legacy' && currentStep === 'analyzing' && (
          <div className="space-y-6">
            <AnalysisProgress
              processingProgress={processingProgress}
              isAnalyzing={isAnalyzing}
              analysisConfig={analysisConfig}
              uploadedFiles={uploadedFiles}
              onCancel={() => setCurrentStep('configure')}
            />
          </div>
        )}

        {/* Results Step */}
        {currentStep === 'results' && workflowState && (
          <div className="space-y-6">
            <ResultsDashboard
              workflowState={workflowState}
              onStartNewAnalysis={resetAnalysis}
            />
          </div>
        )}
      </main>
    </div>
  )
}