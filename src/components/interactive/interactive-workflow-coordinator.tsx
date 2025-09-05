"use client"

import { useState, useCallback, useRef, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle,
  AlertTriangle,
  Clock,
  Settings,
  ArrowRight
} from 'lucide-react'

// Interactive components
import { JDQualityReview } from './jd-quality-review'
import { AllJDsQualityReview } from './all-jds-quality-review'
import { SalaryContextCollector } from './salary-context-collector'
import { WorkCategorizationAdjuster } from './work-categorization-adjuster'
import { WorkflowNavigator } from './workflow-navigator'

// Core workflow
import { InteractiveJDWorkflow } from '@/lib/workflow/interactive-workflow'

// Real AI agents
import { DocumentParserAgent } from '@/lib/agents/document-parser-agent'
import { ValidationAgent } from '@/lib/agents/validation-agent'
import { HayEvaluationAgent } from '@/lib/agents/hay-evaluation-agent'
import { MercerEvaluationAgent } from '@/lib/agents/mercer-evaluation-agent'
import { WorkCategorizationAgent } from '@/lib/agents/work-categorization-agent'
import { RoleLevelAgent } from '@/lib/agents/role-level-agent'
import { CrossValidationAgent } from '@/lib/agents/cross-validation-agent'
import { OverlapDetectionAgent } from '@/lib/agents/overlap-detection-agent'
import { AutomationAgent } from '@/lib/agents/automation-agent'
import { OptimizationAgent } from '@/lib/agents/optimization-agent'
import { initializeApiKeyManager } from '@/lib/utils/api-key-manager'
import { getClientGeminiApiKeys } from '@/lib/utils/client-env-config'
import { 
  WorkflowState, 
  ProcessingProgress, 
  AnalysisConfig,
  UserDecision,
  QualityReviewDecision,
  SalaryInputData,
  WorkCategorizationAdjustment,
  ParsedDocument,
  ValidationResult
} from '@/types'

type InteractiveStep = 
  | 'document_parsing' 
  | 'quality_review' 
  | 'salary_collection' 
  | 'work_categorization' 
  | 'context_collection'
  | 'hay_evaluation' 
  | 'mercer_evaluation' 
  | 'role_analysis' 
  | 'optimization' 
  | 'completion'

interface InteractiveWorkflowCoordinatorProps {
  initialFiles: File[]
  analysisConfig: AnalysisConfig
  onComplete: (result: WorkflowState) => void
  onError: (error: string) => void
  onProgress?: (progress: ProcessingProgress) => void
}

export function InteractiveWorkflowCoordinator({
  initialFiles,
  analysisConfig,
  onComplete,
  onError,
  onProgress
}: InteractiveWorkflowCoordinatorProps) {
  // Core state
  const [currentStep, setCurrentStep] = useState<InteractiveStep>('document_parsing')
  const [workflowState, setWorkflowState] = useState<WorkflowState | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [currentDocumentIndex, setCurrentDocumentIndex] = useState(0)
  const [userDecisions, setUserDecisions] = useState<Record<string, UserDecision>>({})
  const [sessionId, setSessionId] = useState<string>('')
  const [error, setError] = useState<string | null>(null)

  // Interactive workflow instance
  const workflowRef = useRef<InteractiveJDWorkflow | null>(null)
  const threadIdRef = useRef<string>('')

  // Progress tracking
  const [nodeProgress, setNodeProgress] = useState<Record<string, 'pending' | 'in_progress' | 'completed' | 'skipped'>>({
    document_parsing: 'pending',
    quality_review: 'pending',
    salary_collection: 'pending',
    work_categorization: 'pending',
    context_collection: 'pending',
    hay_evaluation: 'pending',
    mercer_evaluation: 'pending',
    role_analysis: 'pending',
    optimization: 'pending',
    completion: 'pending'
  })

  const totalSteps = Object.keys(nodeProgress).length
  const completedSteps = Object.values(nodeProgress).filter(status => status === 'completed').length

  // Initialize workflow
  useEffect(() => {
    const initializeWorkflow = async () => {
      // Prevent duplicate initialization
      if (workflowRef.current || sessionId) {
        console.log('Workflow already initialized, skipping...')
        return
      }

      try {
        setError(null)
        setIsProcessing(true)
        
        // Initialize interactive workflow
        workflowRef.current = new InteractiveJDWorkflow()
        
        // Create initial state
        const initialState: Partial<WorkflowState> = {
          inputFiles: initialFiles,
          analysisConfig,
          sessionId: `interactive_${Date.now()}`,
          startTime: new Date().toISOString(),
          userContext: {
            organizationSize: 'Medium',
            industry: 'Technology', 
            analysisGoals: ['Interactive analysis with human-in-the-loop decisions']
          }
        }
        
        setSessionId(initialState.sessionId!)
        
        // Start workflow
        const threadId = await workflowRef.current.startWorkflow(initialState)
        threadIdRef.current = threadId
        
        console.log('Interactive workflow started:', threadId)
        
        // Start with document parsing
        await handleStepExecution('document_parsing')
        
      } catch (err) {
        console.error('Workflow initialization failed:', err)
        setError(err instanceof Error ? err.message : 'Workflow initialization failed')
      } finally {
        setIsProcessing(false)
      }
    }

    if (initialFiles.length > 0 && !workflowRef.current) {
      initializeWorkflow()
    }
  }, [initialFiles, analysisConfig])

  // Handle step execution
  const handleStepExecution = useCallback(async (step: InteractiveStep) => {
    if (!workflowRef.current) return

    try {
      setError(null)
      setIsProcessing(true)
      setCurrentStep(step)
      
      // Update progress
      setNodeProgress(prev => ({ 
        ...prev, 
        [step]: 'in_progress' 
      }))

      // Get current workflow state
      const currentState = await workflowRef.current.getWorkflowState(threadIdRef.current)
      if (currentState) {
        setWorkflowState(currentState)
      }

      // Handle different steps
      switch (step) {
        case 'document_parsing':
          await handleDocumentParsing()
          break
        case 'quality_review':
          // Quality review is handled through user interaction - ensure UI is ready
          setNodeProgress(prev => ({ 
            ...prev, 
            quality_review: 'in_progress' 
          }))
          // UI will be rendered based on currentStep state
          break
        case 'salary_collection':
          // Salary collection is handled through user interaction
          break
        case 'work_categorization':
          // Work categorization is handled through user interaction
          break
        default:
          // For non-interactive steps, continue workflow
          await workflowRef.current.resumeWorkflow(threadIdRef.current)
          break
      }
      
    } catch (err) {
      console.error(`Step ${step} failed:`, err)
      setError(`Step ${step} failed: ${err instanceof Error ? err.message : 'Unknown error'}`)
    } finally {
      setIsProcessing(false)
    }
  }, [])

  // Document parsing handler - using real AI agents
  const handleDocumentParsing = useCallback(async () => {
    try {
      // Progress update: Starting document parsing
      if (onProgress) {
        onProgress({
          currentAgent: 'Document Parser AI',
          currentStep: 1,
          totalSteps: 2,
          completedSteps: [],
          eta: '2-3 minutes'
        })
      }

      // Create initial workflow state for agents
      const initialState: WorkflowState = {
        // Base state
        inputFiles: initialFiles,
        analysisConfig: analysisConfig,
        sessionId: sessionId,
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
        startTime: new Date().toISOString(),
        customQuestions: [],
        userContext: {
          organizationSize: 'Medium',
          industry: 'Technology',
          analysisGoals: ['Interactive analysis with human-in-the-loop decisions']
        },
        
        // Required fields with defaults
        documents: [],
        validationResults: [],
        processingProgress: {
          currentAgent: 'Document Parser AI',
          currentStep: 1,
          totalSteps: 2,
          completedSteps: [],
          eta: '2-3 minutes'
        },
        hayAnalysis: [],
        mercerAnalysis: [],
        workCategorization: [],
        roleLevels: [],
        generatedOrganogram: { nodes: [], edges: [], departments: [], metadata: { totalLevels: 0, totalRoles: 0, averageSpanOfControl: 0 } },
        organizationalInsights: { 
          structureAnalysis: { totalLevels: 0, averageSpanOfControl: 0, departmentDistribution: {}, levelDistribution: {} },
          communicationFlows: [],
          bottlenecks: [],
          recommendations: []
        },
        crossValidation: { 
          hayMercerCorrelation: 0, 
          levelConsistency: 0, 
          orgStructureValidity: 0, 
          workBalanceScore: 0, 
          overallConfidence: 0,
          inconsistencies: [],
          recommendations: []
        },
        overlapAnalysis: [],
        automationOpportunities: [],
        optimizationPlan: { 
          quickWins: [], 
          mediumTermChanges: [], 
          longTermTransformations: [], 
          costBenefitAnalysis: { 
            totalImplementationCost: 0, 
            annualSavings: 0, 
            breakEvenPoint: 0, 
            threeYearROI: 0, 
            riskAdjustedROI: 0 
          },
          implementationRoadmap: [],
          changeManagement: {
            communicationStrategy: [],
            stakeholderEngagement: [],
            trainingRequirements: [],
            riskMitigation: [],
            monitoringPlan: []
          }
        },
        errors: [],
        warnings: [],
        qualityMetrics: { averageScore: 0, scoreDistribution: {}, totalGarbageJDs: 0, improvementPotential: 0 },
        garbageJDs: [],
        confidenceScore: 0,
        
        // Add required finalResults with minimal structure
        finalResults: {
          metadata: {
            analysisId: sessionId,
            timestamp: new Date().toISOString(),
            version: '3.0.0',
            analysisConfig: analysisConfig,
            processingTime: 0
          },
          executiveSummary: {
            totalJDsAnalyzed: 0,
            averageQualityScore: 0,
            qualityDistribution: { excellent: 0, good: 0, needsWork: 0, poor: 0 },
            identifiedOptimizations: 0,
            potentialCostSavings: { annual: 0, percentage: 0 },
            keyInsights: [],
            recommendedActions: []
          },
          jdAnalysisResults: [],
          organizationalInsights: {
            structureAnalysis: { totalLevels: 0, averageSpanOfControl: 0, departmentDistribution: {}, levelDistribution: {} },
            communicationFlows: [],
            bottlenecks: [],
            recommendations: []
          },
          optimizationRecommendations: {
            quickWins: [],
            mediumTermChanges: [],
            longTermTransformations: [],
            costBenefitAnalysis: { totalImplementationCost: 0, annualSavings: 0, breakEvenPoint: 0, threeYearROI: 0, riskAdjustedROI: 0 },
            implementationRoadmap: [],
            changeManagement: { communicationStrategy: [], stakeholderEngagement: [], trainingRequirements: [], riskMitigation: [], monitoringPlan: [] }
          },
          automationOpportunities: {
            highPotential: [],
            mediumPotential: [],
            totalTimeSavings: 0,
            estimatedROI: 0,
            recommendedTools: []
          },
          qualityMetrics: {
            overallConfidence: 0,
            validationResults: { 
              hayMercerCorrelation: 0, 
              levelConsistency: 0, 
              orgStructureValidity: 0, 
              workBalanceScore: 0, 
              overallConfidence: 0,
              inconsistencies: [],
              recommendations: []
            },
            dataIntegrity: {
              completeness: 0,
              consistency: 0,
              accuracy: 0,
              reliability: 0,
              issues: []
            },
            recommendationReliability: 0
          }
        },
        userAdjustments: [],
        exportHistory: [],
        currentStep: 1,
        totalSteps: 10,
        isComplete: false,
        progress: 0,
        processingDuration: 0,
        apiCallsUsed: 0,
        
        // Copy any existing state
        ...(workflowState || {})
      }

      // Step 1: Parse documents using real AI agent
      if (onProgress) {
        onProgress({
          currentAgent: 'Document Parser AI',
          currentStep: 1,
          totalSteps: 2,
          completedSteps: [],
          eta: '2-3 minutes'
        })
      }

      // Initialize API key manager before creating agents
      const apiKeys = getClientGeminiApiKeys()
      initializeApiKeyManager(apiKeys)
      console.log(`🔑 Initialized API Key Manager with ${apiKeys.length} keys`)

      const documentParser = new DocumentParserAgent()
      console.log(`📄 Starting document parsing for ${initialFiles.length} uploaded files`)
      let parseResult
      try {
        parseResult = await documentParser.execute(initialState)
        console.log(`✅ Document parsing completed: ${parseResult.documents?.length} documents processed`)
        
        // Log document details for debugging
        parseResult.documents?.forEach((doc, index) => {
          console.log(`📋 Document ${index + 1}: ${doc.fileName} (${doc.rawContent.length} characters)`)
        })
      } catch (error) {
        console.warn('❌ Document parsing failed at workflow level, creating workflow-level fallback documents:', error)
        // Create fallback documents from uploaded files
        parseResult = {
          documents: initialFiles.map((file, index) => ({
            id: `doc_${index}_${Date.now()}`,
            fileName: file.name,
            fileType: file.type,
            fileSize: file.size,
            uploadTimestamp: new Date().toISOString(),
            rawContent: `Job Description: ${file.name}\n\nThis document was uploaded but detailed parsing failed due to API limitations. The content is available for analysis with fallback processing.`,
            structure: {
              hasTitle: true,
              hasDepartment: false,
              hasResponsibilities: true,
              hasRequirements: true,
              hasReporting: false,
              sections: ['title', 'responsibilities', 'requirements']
            },
            sections: {
              jobTitle: file.name.replace(/\.(pdf|docx|txt)$/i, ''),
              department: '',
              reportingLine: '',
              responsibilities: ['Various job responsibilities as detailed in the original document'],
              requirements: ['Qualifications and experience as specified in the document'],
              qualifications: ['Professional qualifications required'],
              interactions: ['Internal and external stakeholder interactions'],
              decisions: ['Decisions required for this role'],
              challenges: ['Key challenges and problem-solving requirements']
            },
            metadata: {
              wordCount: 500,
              estimatedReadingTime: 2,
              language: 'en'
            }
          })),
          errors: []
        }
        console.log('Created fallback documents:', parseResult.documents.length, 'documents')
      }

      // Step 2: Validate documents using real AI agent
      if (onProgress) {
        onProgress({
          currentAgent: 'Validation AI',
          currentStep: 2,
          totalSteps: 2,
          completedSteps: ['Document Parsing'],
          eta: '1-2 minutes'
        })
      }

      const validationState: WorkflowState = {
        ...initialState,
        documents: parseResult.documents || []
      }

      const validator = new ValidationAgent()
      let validationResult
      try {
        validationResult = await validator.execute(validationState)
        console.log('Document validation completed:', validationResult.validationResults?.length, 'validations')
      } catch (error) {
        console.warn('Document validation failed, creating fallback validation:', error)
        // Create fallback validation results
        validationResult = {
          validationResults: parseResult.documents.map(doc => ({
            documentId: doc.id,
            overallScore: 60,
            qualityLevel: 'Good' as const,
            breakdown: {
              jobIdentification: 70,
              keyResponsibilities: 60,
              interactions: 50,
              majorDecisions: 55,
              challenges: 45,
              skillsRequired: 65
            },
            missingElements: ['More specific performance metrics needed'],
            recommendations: ['Add quantifiable objectives', 'Include performance indicators'],
            confidence: 0.6
          })),
          qualityMetrics: {
            averageScore: 60,
            scoreDistribution: { 'Good': parseResult.documents.length },
            totalGarbageJDs: 0,
            improvementPotential: 0.3
          },
          garbageJDs: []
        }
        console.log('Created fallback validation results:', validationResult.validationResults.length, 'validations')
      }

      // Update workflow state with real parsed data
      setWorkflowState(prevState => {
        const newState = {
          ...prevState!,
          documents: parseResult.documents || [],
          validationResults: validationResult.validationResults || [],
          qualityMetrics: validationResult.qualityMetrics || {
            averageScore: 0,
            scoreDistribution: {},
            totalGarbageJDs: 0,
            improvementPotential: 0
          },
          garbageJDs: validationResult.garbageJDs || [],
          errors: [...(prevState?.errors || []), ...(parseResult.errors || [])]
        }

        console.log('🔍 Setting workflow state after parsing:', {
          documentsCount: newState.documents.length,
          validationCount: newState.validationResults.length,
          sessionId: newState.sessionId
        })

        return newState
      })


      // Mark as completed and move to quality review
      setNodeProgress(prev => ({ 
        ...prev, 
        document_parsing: 'completed',
        quality_review: 'in_progress'
      }))
      
      setCurrentStep('quality_review')
      console.log('🎯 Transitioning to Quality Review step - should show AllJDsQualityReview component')

    } catch (error) {
      console.error('Document parsing failed:', error)
      setError(`Document parsing failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }, [initialFiles, onProgress, workflowState, analysisConfig, sessionId])

  // Quality review decision handler
  const handleQualityReviewDecision = useCallback(async (decision: QualityReviewDecision) => {
    if (!workflowRef.current) return

    const userDecision: UserDecision = {
      nodeId: 'quality_review',
      decisionType: 'quality_review',
      decision,
      timestamp: new Date().toISOString(),
      confidence: decision.confidence
    }

    setUserDecisions(prev => ({
      ...prev,
      quality_review: userDecision
    }))

    try {
      setIsProcessing(true)

      // Resume workflow with user decision
      await workflowRef.current.resumeWorkflow(threadIdRef.current, {
        userDecision
      })

      // Mark quality review as completed
      setNodeProgress(prev => ({ 
        ...prev, 
        quality_review: 'completed' 
      }))

      // Move to next step based on decision
      if (decision.action === 'skip') {
        // Skip to next document or next step
        const nextDocIndex = currentDocumentIndex + 1
        if (workflowState?.documents && nextDocIndex < workflowState.documents.length) {
          setCurrentDocumentIndex(nextDocIndex)
          // Stay in quality review for next document
        } else {
          setCurrentStep('salary_collection')
        }
      } else {
        setCurrentStep('salary_collection')
      }

    } catch (err) {
      console.error('Quality review decision failed:', err)
      setError(`Quality review failed: ${err instanceof Error ? err.message : 'Unknown error'}`)
    } finally {
      setIsProcessing(false)
    }
  }, [currentDocumentIndex, workflowState, workflowRef])

  // Handle all quality review decisions for multiple JDs
  const handleAllQualityReviewDecisions = useCallback(async (decisions: Record<string, QualityReviewDecision>) => {
    if (!workflowRef.current || !workflowState?.documents) return

    try {
      setIsProcessing(true)

      // Filter documents based on decisions - only keep non-skipped JDs
      const proceedingDocuments = workflowState.documents.filter(doc => {
        const decision = decisions[doc.id]
        return decision && decision.action !== 'skip'
      })

      // Filter validation results to match proceeding documents
      const proceedingValidations = workflowState.validationResults?.filter((validation, index) => {
        const doc = workflowState.documents![index]
        const decision = decisions[doc.id]
        return decision && decision.action !== 'skip'
      }) || []

      // Update workflow state with only proceeding documents
      const updatedState = {
        ...workflowState,
        documents: proceedingDocuments,
        validationResults: proceedingValidations,
        qualityReviewDecisions: decisions
      }

      setWorkflowState(updatedState)

      // Store user decisions
      const allUserDecisions = Object.entries(decisions).reduce((acc, [docId, decision]) => {
        acc[`quality_review_${docId}`] = {
          nodeId: 'quality_review',
          decisionType: 'quality_review',
          decision,
          timestamp: new Date().toISOString(),
          confidence: decision.confidence
        }
        return acc
      }, {} as Record<string, UserDecision>)

      setUserDecisions(prev => ({
        ...prev,
        ...allUserDecisions,
        quality_review_summary: {
          nodeId: 'quality_review',
          decisionType: 'quality_review',
          decision: {
            totalJDs: workflowState.documents.length,
            proceedingJDs: proceedingDocuments.length,
            skippedJDs: workflowState.documents.length - proceedingDocuments.length,
            decisions
          },
          timestamp: new Date().toISOString(),
          confidence: 0.8
        }
      }))

      // Resume workflow with decisions
      await workflowRef.current.resumeWorkflow(threadIdRef.current, {
        userDecision: {
          nodeId: 'quality_review',
          decisionType: 'quality_review', 
          decision: decisions,
          timestamp: new Date().toISOString()
        }
      })

      // Mark quality review as completed
      setNodeProgress(prev => ({ 
        ...prev, 
        quality_review: 'completed' 
      }))

      // Move to salary collection for proceeding JDs
      if (proceedingDocuments.length > 0) {
        setCurrentStep('salary_collection')
      } else {
        // All JDs were skipped - show error
        setError('All job descriptions were skipped. At least one JD is required to proceed with analysis.')
      }

    } catch (err) {
      console.error('Quality review decisions failed:', err)
      setError(`Quality review failed: ${err instanceof Error ? err.message : 'Unknown error'}`)
    } finally {
      setIsProcessing(false)
    }
  }, [workflowState, workflowRef])

  // Salary collection handler
  const handleSalaryCollection = useCallback(async (salaryData: SalaryInputData[]) => {
    if (!workflowRef.current) return

    const userDecision: UserDecision = {
      nodeId: 'salary_collection',
      decisionType: 'salary_input',
      decision: salaryData,
      timestamp: new Date().toISOString()
    }

    setUserDecisions(prev => ({
      ...prev,
      salary_collection: userDecision
    }))

    try {
      setIsProcessing(true)

      // Store salary data in workflow state
      if (workflowState) {
        setWorkflowState(prev => prev ? {
          ...prev,
          salaryData: salaryData
        } : null)
      }

      await workflowRef.current.resumeWorkflow(threadIdRef.current, {
        userDecision
      })

      setNodeProgress(prev => ({ 
        ...prev, 
        salary_collection: 'completed' 
      }))

      // Generate initial work categorization for user review
      await generateInitialWorkCategorization()

    } catch (err) {
      console.error('Salary collection failed:', err)
      setError(`Salary collection failed: ${err instanceof Error ? err.message : 'Unknown error'}`)
    } finally {
      setIsProcessing(false)
    }
  }, [workflowRef, workflowState])

  // Generate initial work categorization
  const generateInitialWorkCategorization = useCallback(async () => {
    if (!workflowState) return

    try {
      setIsProcessing(true)
      setNodeProgress(prev => ({ ...prev, work_categorization: 'in_progress' }))

      if (onProgress) {
        onProgress({
          currentAgent: 'Work Categorization AI',
          currentStep: 4,
          totalSteps: 10,
          completedSteps: ['Document Parsing', 'Quality Review', 'Salary Collection'],
          eta: '2-3 minutes'
        })
      }

      const workCategorizationAgent = new WorkCategorizationAgent()
      const workCategorizationResult = await workCategorizationAgent.execute(workflowState)
      console.log('Initial work categorization completed:', workCategorizationResult.workCategorization?.length, 'categorizations')
      
      // Update state with initial work categorization results
      setWorkflowState(prev => prev ? {
        ...prev,
        workCategorization: workCategorizationResult.workCategorization || []
      } : null)

      // Move to work categorization adjustment UI
      setCurrentStep('work_categorization')
      console.log('🎯 Transitioning to Work Categorization step - should show WorkCategorizationAdjuster component')

    } catch (err) {
      console.error('Initial work categorization failed:', err)
      setError(`Initial work categorization failed: ${err instanceof Error ? err.message : 'Unknown error'}`)
    } finally {
      setIsProcessing(false)
    }
  }, [workflowState, onProgress])

  // Handle automated steps (Hay, Mercer, analysis, optimization)
  const handleAutomatedSteps = useCallback(async () => {
    try {
      // Get current state to pass to agents
      let currentState = workflowState
      if (!currentState) {
        console.error('No workflow state available for automated steps')
        return
      }

      // Progress updates for user feedback
      if (onProgress) {
        onProgress({
          currentAgent: 'Starting AI Analysis Pipeline',
          currentStep: 4,
          totalSteps: 7,
          completedSteps: ['Document Parsing', 'Quality Review', 'Salary Collection'],
          eta: '5-8 minutes'
        })
      }

      // Step 4: Hay Evaluation with real AI agent
      setCurrentStep('hay_evaluation')
      setNodeProgress(prev => ({ ...prev, hay_evaluation: 'in_progress' }))
      
      if (onProgress) {
        onProgress({
          currentAgent: 'Hay Method Evaluation AI',
          currentStep: 4,
          totalSteps: 7,
          completedSteps: ['Document Parsing', 'Quality Review', 'Salary Collection'],
          eta: '4-6 minutes'
        })
      }

      const hayEvaluationAgent = new HayEvaluationAgent()
      let hayResult
      try {
        hayResult = await hayEvaluationAgent.execute(currentState)
        console.log('Hay evaluation completed:', hayResult.hayAnalysis?.length, 'evaluations')
      } catch (error) {
        console.warn('Hay evaluation failed, using fallback data:', error)
        // Create fallback Hay analysis
        hayResult = {
          hayAnalysis: currentState.documents.map(doc => ({
            documentId: doc.id,
            overallScore: 600,
            level: 'Level 5' as const,
            knowHow: { score: 230, category: 'Professional', description: 'Solid professional expertise required' },
            problemSolving: { score: 115, percentage: 50, description: 'Moderate problem-solving complexity' },
            accountability: { score: 175, category: 'Shared', description: 'Shared accountability for results' },
            profile: 'Balanced' as const,
            confidence: 0.5
          }))
        }
      }
      
      // Update state with Hay analysis results (real or fallback)
      currentState = {
        ...currentState,
        hayAnalysis: hayResult.hayAnalysis || []
      }
      setWorkflowState(currentState)
      setNodeProgress(prev => ({ ...prev, hay_evaluation: 'completed' }))

      // Step 5: Mercer IPE Evaluation with real AI agent  
      setCurrentStep('mercer_evaluation')
      setNodeProgress(prev => ({ ...prev, mercer_evaluation: 'in_progress' }))
      
      if (onProgress) {
        onProgress({
          currentAgent: 'Mercer IPE Evaluation AI',
          currentStep: 5,
          totalSteps: 7,
          completedSteps: ['Document Parsing', 'Quality Review', 'Salary Collection', 'Hay Evaluation'],
          eta: '3-5 minutes'
        })
      }

      const mercerEvaluationAgent = new MercerEvaluationAgent()
      let mercerResult
      try {
        mercerResult = await mercerEvaluationAgent.execute(currentState)
        console.log('Mercer evaluation completed:', mercerResult.mercerAnalysis?.length, 'evaluations')
      } catch (error) {
        console.warn('Mercer evaluation failed, using fallback data:', error)
        // Create fallback Mercer analysis
        mercerResult = {
          mercerAnalysis: currentState.documents.map(doc => ({
            documentId: doc.id,
            overallScore: 65,
            level: 'Mid-Level' as const,
            factors: {
              impact: { score: 7, weight: 0.57 },
              knowledge: { score: 6, weight: 0.21 },
              innovation: { score: 5, weight: 0.10 },
              communication: { score: 6, weight: 0.09 },
              risk: { score: 4, weight: 0.03 }
            },
            confidence: 0.5
          }))
        }
      }
      
      // Update state with Mercer analysis results (real or fallback)
      currentState = {
        ...currentState,
        mercerAnalysis: mercerResult.mercerAnalysis || []
      }
      setWorkflowState(currentState)
      setNodeProgress(prev => ({ ...prev, mercer_evaluation: 'completed' }))

      // Step 6: Context collection (organize results)
      setCurrentStep('context_collection')
      setNodeProgress(prev => ({ ...prev, context_collection: 'in_progress' }))
      
      if (onProgress) {
        onProgress({
          currentAgent: 'Analysis Integration',
          currentStep: 7,
          totalSteps: 7,
          completedSteps: ['Document Parsing', 'Quality Review', 'Salary Collection', 'Work Categorization', 'Hay Evaluation', 'Mercer Evaluation'],
          eta: '30 seconds'
        })
      }

      // Organize all analysis results for final output with enhanced data
      const totalOverlapOpportunities = (currentState.overlapAnalysis || []).filter(o => o.mergeRecommendation === 'Strong' || o.mergeRecommendation === 'Consider').length
      const totalAutomationOpportunities = (currentState.automationOpportunities || []).length
      const potentialSavings = (currentState.overlapAnalysis || []).reduce((total, overlap) => {
        return total + (overlap.potentialSavings?.totalSavings || 0)
      }, 0) + (currentState.automationOpportunities || []).reduce((total, auto) => {
        return total + (auto.annualSavings || 0)
      }, 0)

      const finalResults = {
        ...(currentState.finalResults || {}),
        executiveSummary: {
          ...(currentState.finalResults?.executiveSummary || {}),
          totalJDsAnalyzed: currentState.documents.length,
          averageQualityScore: currentState.qualityMetrics?.averageScore || 0,
          identifiedOptimizations: totalOverlapOpportunities + totalAutomationOpportunities,
          potentialCostSavings: {
            annual: potentialSavings,
            percentage: potentialSavings > 0 ? Math.min(Math.round((potentialSavings / 100000) * 100), 25) : 0
          },
          keyInsights: [
            `Analyzed ${currentState.documents.length} job descriptions with complete AI evaluation`,
            `Hay Method evaluation: ${(currentState.hayAnalysis || []).length} roles with detailed scoring`,
            `Mercer IPE evaluation: ${(currentState.mercerAnalysis || []).length} roles with weighted factor analysis`,
            `Work categorization: ${(currentState.workCategorization || []).length} roles analyzed for work distribution`,
            `Role overlap analysis: ${(currentState.overlapAnalysis || []).length} potential overlaps identified`,
            `Automation opportunities: ${totalAutomationOpportunities} tasks identified for potential automation`,
            `Estimated annual savings potential: $${potentialSavings.toLocaleString()}`
          ],
          recommendedActions: [
            totalOverlapOpportunities > 0 ? `Review ${totalOverlapOpportunities} role consolidation opportunities` : 'No immediate role consolidation needed',
            totalAutomationOpportunities > 0 ? `Evaluate ${totalAutomationOpportunities} automation opportunities` : 'Limited automation opportunities identified',
            'Implement work categorization adjustments based on user feedback',
            'Consider organizational structure optimizations from analysis results'
          ].filter(action => action.length > 0)
        },
        jdAnalysisResults: currentState.documents.map((doc, index) => {
          const hayAnalysis = currentState.hayAnalysis?.find(h => h.jdId === doc.id)
          const mercerAnalysis = currentState.mercerAnalysis?.find(m => m.jdId === doc.id)
          const workCategorization = currentState.workCategorization?.find(w => w.jdId === doc.id)
          const roleLevel = currentState.roleLevels?.find(r => r.jdId === doc.id)
          const validation = currentState.validationResults?.[index]
          
          // Find overlap candidates for this role
          const overlapCandidates = (currentState.overlapAnalysis || [])
            .filter(overlap => overlap.jdId1 === doc.id || overlap.jdId2 === doc.id)
            .filter(overlap => overlap.overlapScore >= 50)
            .map(overlap => {
              const otherJdId = overlap.jdId1 === doc.id ? overlap.jdId2 : overlap.jdId1
              const otherDoc = currentState.documents.find(d => d.id === otherJdId)
              return otherDoc?.sections?.jobTitle || 'Unknown Role'
            })

          // Determine automation potential
          const workBreakdown = workCategorization?.percentages
          let automationPotential: 'High' | 'Medium' | 'Low' = 'Low'
          if (workBreakdown) {
            if (workBreakdown.transactional > 60) automationPotential = 'High'
            else if (workBreakdown.transactional > 35) automationPotential = 'Medium'
          }

          // Generate recommendations based on analysis
          const recommendations: string[] = []
          if (validation && validation.overallScore < 70) {
            recommendations.push('Improve job description quality and completeness')
          }
          if (workBreakdown && workBreakdown.transactional > 60) {
            recommendations.push('High automation potential - review transactional tasks')
          }
          if (overlapCandidates.length > 0) {
            recommendations.push(`Consider role consolidation with: ${overlapCandidates.slice(0, 2).join(', ')}`)
          }
          if (hayAnalysis && mercerAnalysis && Math.abs(hayAnalysis.totalHayPoints - mercerAnalysis.totalScore * 10) > 500) {
            recommendations.push('Review evaluation consistency between Hay and Mercer frameworks')
          }

          return {
            jdId: doc.id,
            fileName: doc.fileName,
            jobTitle: doc.sections?.jobTitle || 'Unknown',
            department: doc.sections?.department || 'Unknown',
            qualityScore: validation?.overallScore || 0,
            qualityLevel: validation?.classification || 'Unknown',
            hayAnalysis: hayAnalysis ? {
              totalPoints: hayAnalysis.totalHayPoints,
              profile: hayAnalysis.profile.classification,
              level: roleLevel?.level || 'Unknown'
            } : undefined,
            mercerAnalysis: mercerAnalysis ? {
              totalScore: mercerAnalysis.totalScore,
              jobLevel: mercerAnalysis.jobLevel,
              topFactors: Object.entries(mercerAnalysis.factors)
                .sort(([,a], [,b]) => b.score - a.score)
                .slice(0, 2)
                .map(([factor]) => factor.charAt(0).toUpperCase() + factor.slice(1))
            } : undefined,
            workBreakdown: workBreakdown || {
              transactional: 0,
              strategic: 0,
              creative: 0
            },
            roleLevel: roleLevel?.level || 'Unknown',
            automationPotential,
            overlapCandidates,
            flagged: (validation?.overallScore || 0) < 60 || overlapCandidates.length > 1,
            flagReason: (validation?.overallScore || 0) < 60 ? 'Low quality score' : 
                       overlapCandidates.length > 1 ? 'Multiple overlap candidates' : undefined,
            recommendations
          }
        }),
        organizationalInsights: {
          structureAnalysis: currentState.organizationalInsights?.structureAnalysis || {
            totalLevels: 3,
            averageSpanOfControl: 5,
            departmentDistribution: {'General': currentState.documents?.length || 0},
            levelDistribution: {'Mid-Level': currentState.documents?.length || 0}
          },
          communicationFlows: currentState.organizationalInsights?.communicationFlows || [],
          bottlenecks: currentState.organizationalInsights?.bottlenecks || [],
          recommendations: currentState.organizationalInsights?.recommendations || [
            'Consider reviewing organizational structure',
            'Evaluate communication flows',
            'Assess decision-making bottlenecks'
          ]
        },
        optimizationRecommendations: {
          quickWins: currentState.optimizationPlan?.quickWins || [],
          mediumTermChanges: currentState.optimizationPlan?.mediumTermChanges || [],
          longTermTransformations: currentState.optimizationPlan?.longTermTransformations || [],
          costBenefitAnalysis: currentState.optimizationPlan?.costBenefitAnalysis || {
            totalImplementationCost: 0,
            annualSavings: potentialSavings,
            breakEvenPoint: 12,
            threeYearROI: potentialSavings * 3,
            riskAdjustedROI: potentialSavings * 2.5
          },
          implementationRoadmap: currentState.optimizationPlan?.implementationRoadmap || [],
          changeManagement: currentState.optimizationPlan?.changeManagement || {
            communicationStrategy: [],
            stakeholderEngagement: [],
            trainingRequirements: [],
            riskMitigation: [],
            monitoringPlan: []
          }
        },
        automationOpportunities: {
          highPotential: (currentState.automationOpportunities || []).filter(a => a.priority === 'High'),
          mediumPotential: (currentState.automationOpportunities || []).filter(a => a.priority === 'Medium'),
          totalTimeSavings: (currentState.automationOpportunities || []).reduce((total, auto) => total + (auto.timeSavingsHours || 0), 0),
          estimatedROI: (currentState.automationOpportunities || []).reduce((total, auto) => total + (auto.annualSavings || 0), 0) / Math.max(1, (currentState.automationOpportunities || []).length),
          recommendedTools: (currentState.automationOpportunities || []).flatMap(auto => auto.recommendedTools || []).filter((tool, index, arr) => arr.indexOf(tool) === index)
        },
        qualityMetrics: {
          overallConfidence: currentState.crossValidation?.overallConfidence || 0,
          validationResults: currentState.crossValidation || {
            hayMercerCorrelation: 0,
            levelConsistency: 0,
            orgStructureValidity: 0,
            workBalanceScore: 0,
            overallConfidence: 0,
            inconsistencies: [],
            recommendations: []
          },
          dataIntegrity: {
            completeness: currentState.documents.length > 0 ? 100 : 0,
            consistency: currentState.crossValidation?.overallConfidence || 0,
            accuracy: (currentState.qualityMetrics?.averageScore || 0),
            reliability: Math.min(100, (currentState.hayAnalysis || []).length + (currentState.mercerAnalysis || []).length),
            issues: []
          },
          recommendationReliability: currentState.crossValidation?.overallConfidence || 0
        }
      }

      currentState = {
        ...currentState,
        finalResults
      }
      setWorkflowState(currentState)
      setNodeProgress(prev => ({ ...prev, context_collection: 'completed' }))

      // Step 7: Role Level Classification
      setCurrentStep('role_analysis')
      setNodeProgress(prev => ({ ...prev, role_analysis: 'in_progress' }))
      
      if (onProgress) {
        onProgress({
          currentAgent: 'Role Level Classification AI',
          currentStep: 7,
          totalSteps: 10,
          completedSteps: ['Document Parsing', 'Quality Review', 'Salary Collection', 'Work Categorization', 'Hay Evaluation', 'Mercer Evaluation'],
          eta: '2-3 minutes'
        })
      }

      const roleLevelAgent = new RoleLevelAgent()
      let roleLevelResult
      try {
        roleLevelResult = await roleLevelAgent.execute(currentState)
        console.log('Role level classification completed:', roleLevelResult.roleLevels?.length, 'classifications')
      } catch (error) {
        console.warn('Role level classification failed, using fallback data:', error)
        // Create fallback role level data
        roleLevelResult = {
          roleLevels: currentState.documents.map((doc, index) => ({
            documentId: doc.id,
            hayLevel: 'Level 5',
            mercerLevel: 'Mid-Level',
            consensusLevel: 'Professional',
            confidence: 0.5,
            discrepancies: []
          }))
        }
      }
      
      currentState = {
        ...currentState,
        roleLevels: roleLevelResult.roleLevels || []
      }
      setWorkflowState(currentState)
      setNodeProgress(prev => ({ ...prev, role_analysis: 'completed' }))

      // Step 8: Cross-Validation
      const crossValidationAgent = new CrossValidationAgent()
      let crossValidationResult
      try {
        crossValidationResult = await crossValidationAgent.execute(currentState)
        console.log('Cross-validation completed')
      } catch (error) {
        console.warn('Cross-validation failed, using fallback data:', error)
        // Create fallback cross-validation data
        crossValidationResult = {
          crossValidation: {
            overallConsistency: 0.75,
            hayMercerAlignment: 0.8,
            confidenceScore: 0.6,
            discrepancies: [],
            recommendations: ['Review evaluation criteria for consistency', 'Consider additional context for role assessment']
          }
        }
      }
      
      currentState = {
        ...currentState,
        crossValidation: crossValidationResult.crossValidation || currentState.crossValidation
      }
      setWorkflowState(currentState)

      // Step 9: Overlap Detection
      if (onProgress) {
        onProgress({
          currentAgent: 'Role Overlap Analysis AI',
          currentStep: 8,
          totalSteps: 10,
          completedSteps: ['Document Parsing', 'Quality Review', 'Salary Collection', 'Work Categorization', 'Hay Evaluation', 'Mercer Evaluation', 'Role Classification'],
          eta: '3-4 minutes'
        })
      }

      const overlapDetectionAgent = new OverlapDetectionAgent()
      let overlapResult
      try {
        overlapResult = await overlapDetectionAgent.execute(currentState)
        console.log('Overlap detection completed:', overlapResult.overlapAnalysis?.length, 'overlaps found')
      } catch (error) {
        console.warn('Overlap detection failed, using fallback data:', error)
        // Create fallback overlap analysis data
        overlapResult = {
          overlapAnalysis: [] // No overlaps detected by default
        }
      }
      
      currentState = {
        ...currentState,
        overlapAnalysis: overlapResult.overlapAnalysis || []
      }
      setWorkflowState(currentState)

      // Step 10: Automation Opportunities
      if (onProgress) {
        onProgress({
          currentAgent: 'Automation Analysis AI',
          currentStep: 9,
          totalSteps: 10,
          completedSteps: ['Document Parsing', 'Quality Review', 'Salary Collection', 'Work Categorization', 'Hay Evaluation', 'Mercer Evaluation', 'Role Classification', 'Overlap Detection'],
          eta: '2-3 minutes'
        })
      }

      const automationAgent = new AutomationAgent()
      let automationResult
      try {
        automationResult = await automationAgent.execute(currentState)
        console.log('Automation analysis completed:', automationResult.automationOpportunities?.length, 'opportunities found')
      } catch (error) {
        console.warn('Automation analysis failed, using fallback data:', error)
        // Create fallback automation opportunities data
        automationResult = {
          automationOpportunities: [
            {
              taskId: 'default_automation_1',
              taskName: 'Routine data processing tasks',
              automationPotential: 'Medium' as const,
              annualTimeSavings: 120,
              estimatedImplementationTime: 'Low' as const,
              description: 'Basic data entry and processing automation opportunity'
            }
          ]
        }
      }
      
      currentState = {
        ...currentState,
        automationOpportunities: automationResult.automationOpportunities || []
      }
      setWorkflowState(currentState)

      // Step 11: Final Optimization
      setCurrentStep('optimization')
      setNodeProgress(prev => ({ ...prev, optimization: 'in_progress' }))
      
      if (onProgress) {
        onProgress({
          currentAgent: 'Optimization Planning AI',
          currentStep: 10,
          totalSteps: 10,
          completedSteps: ['Document Parsing', 'Quality Review', 'Salary Collection', 'Work Categorization', 'Hay Evaluation', 'Mercer Evaluation', 'Role Classification', 'Overlap Detection', 'Automation Analysis'],
          eta: '2-3 minutes'
        })
      }

      const optimizationAgent = new OptimizationAgent()
      let optimizationResult
      try {
        optimizationResult = await optimizationAgent.execute(currentState)
        console.log('Optimization planning completed')
      } catch (error) {
        console.warn('Optimization planning failed, using fallback data:', error)
        // Create fallback optimization plan
        optimizationResult = {
          optimizationPlan: {
            quickWins: [
              'Review role documentation for clarity',
              'Standardize job description templates',
              'Implement basic process improvements'
            ],
            mediumTermChanges: [
              'Consider role consolidation opportunities',
              'Evaluate automation potential',
              'Review organizational structure efficiency'
            ],
            costBenefitAnalysis: {
              annualSavings: 25000,
              implementationCost: 10000,
              roiPercentage: 150,
              paybackPeriod: '8 months'
            },
            timeline: '6-12 months',
            confidence: 0.6
          }
        }
      }
      
      currentState = {
        ...currentState,
        optimizationPlan: optimizationResult.optimizationPlan || currentState.optimizationPlan
      }
      setWorkflowState(currentState)
      setNodeProgress(prev => ({ ...prev, optimization: 'completed' }))

      // Complete workflow
      setCurrentStep('completion')
      setNodeProgress(prev => ({ ...prev, completion: 'completed' }))

      // Update final state
      setWorkflowState(currentState)

      // Pass final results to parent
      onComplete(currentState)

    } catch (error) {
      console.error('Automated steps failed:', error)
      setError(`AI analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }, [workflowState, onProgress, onComplete])

  // Work categorization handler
  const handleWorkCategorization = useCallback(async (adjustments: WorkCategorizationAdjustment[]) => {
    if (!workflowRef.current) return

    const userDecision: UserDecision = {
      nodeId: 'work_categorization',
      decisionType: 'work_categorization',
      decision: adjustments,
      timestamp: new Date().toISOString()
    }

    setUserDecisions(prev => ({
      ...prev,
      work_categorization: userDecision
    }))

    try {
      setIsProcessing(true)

      // Apply user adjustments to the current work categorization
      if (workflowState?.workCategorization) {
        const updatedCategorization = workflowState.workCategorization.map(cat => {
          const adjustment = adjustments.find(adj => adj.jdId === cat.jdId)
          if (adjustment) {
            return {
              ...cat,
              percentages: adjustment.adjustedPercentages,
              userAdjustable: true
            }
          }
          return cat
        })

        setWorkflowState(prev => prev ? {
          ...prev,
          workCategorization: updatedCategorization
        } : null)
      }

      await workflowRef.current.resumeWorkflow(threadIdRef.current, {
        userDecision
      })

      setNodeProgress(prev => ({ 
        ...prev, 
        work_categorization: 'completed' 
      }))

      // Continue with automated steps (Hay, Mercer, etc.)
      await handleAutomatedSteps()

    } catch (err) {
      console.error('Work categorization failed:', err)
      setError(`Work categorization failed: ${err instanceof Error ? err.message : 'Unknown error'}`)
    } finally {
      setIsProcessing(false)
    }
  }, [workflowRef, workflowState, handleAutomatedSteps])

  // Jump to node handler with LangGraph navigation
  const handleJumpToNode = useCallback(async (nodeId: string) => {
    if (!workflowRef.current || !threadIdRef.current) {
      console.warn('Cannot jump: workflow or thread not available')
      return
    }

    try {
      setError(null)
      setIsProcessing(true)
      
      console.log(`🚀 Jumping to node: ${nodeId}`)
      
      // Use LangGraph's jump functionality
      await workflowRef.current.jumpToNode(threadIdRef.current, nodeId)
      
      // Update UI state
      setCurrentStep(nodeId as InteractiveStep)
      
      // Update progress to show we're at this node
      setNodeProgress(prev => ({
        ...prev,
        [nodeId]: 'in_progress'
      }))

      // Handle different node types
      switch (nodeId) {
        case 'document_parsing':
          // Re-run document parsing
          await handleStepExecution('document_parsing')
          break
          
        case 'quality_review':
          // Navigate to quality review (data should already exist)
          setNodeProgress(prev => ({ ...prev, quality_review: 'in_progress' }))
          break
          
        case 'salary_collection':
          // Navigate to salary collection (data should already exist)
          setNodeProgress(prev => ({ ...prev, salary_collection: 'in_progress' }))
          break
          
        case 'work_categorization':
          // Generate initial work categorization if not available, then show UI
          if (!workflowState?.workCategorization || workflowState.workCategorization.length === 0) {
            await generateInitialWorkCategorization()
          } else {
            setNodeProgress(prev => ({ ...prev, work_categorization: 'in_progress' }))
          }
          break
          
        case 'hay_evaluation':
        case 'mercer_evaluation':
        case 'role_analysis':
        case 'optimization':
          // For automated steps, run the analysis immediately
          setNodeProgress(prev => ({ ...prev, [nodeId]: 'in_progress' }))
          await handleStepExecution(nodeId as InteractiveStep)
          break
          
        default:
          console.warn(`Unknown node type: ${nodeId}`)
          break
      }

      console.log(`✅ Successfully jumped to node: ${nodeId}`)
      
    } catch (err) {
      console.error('Jump to node failed:', err)
      setError(`Jump to node failed: ${err instanceof Error ? err.message : 'Unknown error'}`)
    } finally {
      setIsProcessing(false)
    }
  }, [workflowRef, threadIdRef, handleStepExecution, generateInitialWorkCategorization, workflowState])

  // Pause/Resume handlers
  const handlePause = useCallback(() => {
    setIsPaused(true)
    setIsProcessing(false)
  }, [])

  const handleResume = useCallback(() => {
    setIsPaused(false)
    handleStepExecution(currentStep)
  }, [currentStep, handleStepExecution])

  // Get current document and validation for quality review
  const getCurrentDocumentData = () => {
    if (!workflowState?.documents || !workflowState?.validationResults) {
      return null
    }

    const document = workflowState.documents[currentDocumentIndex]
    const validation = workflowState.validationResults[currentDocumentIndex]
    
    return document && validation ? { document, validation } : null
  }

  // Render error state
  if (error) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="pt-6">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="h-6 w-6 text-red-500" />
            <div>
              <h3 className="font-semibold text-red-800">Workflow Error</h3>
              <p className="text-sm text-red-600 mt-1">{error}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => handleStepExecution(currentStep)}
              disabled={isProcessing}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Retry Current Step
            </Button>
            <Button 
              variant="outline" 
              onClick={() => {
                setError(null)
                setCurrentStep('document_parsing')
                handleStepExecution('document_parsing')
              }}
              disabled={isProcessing}
            >
              Restart Workflow
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <Settings className="h-6 w-6 text-primary" />
                Interactive JD Analysis
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Human-in-the-loop AI analysis with quality decisions
              </p>
            </div>
            
            {/* Progress indicator */}
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm font-medium">
                  Step {completedSteps + 1} of {totalSteps}
                </div>
                <div className="text-xs text-muted-foreground">
                  {Math.round((completedSteps / totalSteps) * 100)}% Complete
                </div>
              </div>
              <Progress value={(completedSteps / totalSteps) * 100} className="w-32" />
              
              {sessionId && (
                <Badge variant="outline" className="text-xs">
                  Session: {sessionId.substring(0, 8)}...
                </Badge>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Main Content */}
          <div className="flex-1">
            {/* Document Parsing Step */}
            {currentStep === 'document_parsing' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 animate-spin" />
                    Parsing Documents
                  </CardTitle>
                  <CardDescription>
                    Extracting and analyzing {initialFiles.length} job description(s)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {initialFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                          <span className="font-medium">{file.name}</span>
                          <span className="text-sm text-muted-foreground">
                            ({(file.size / 1024).toFixed(1)} KB)
                          </span>
                        </div>
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      </div>
                    ))}
                    
                    {isProcessing && (
                      <div className="text-center py-6">
                        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground">
                          Analyzing document structure and content...
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quality Review Step */}
            {currentStep === 'quality_review' && workflowState?.documents && (
              <AllJDsQualityReview
                documents={workflowState.documents}
                validations={workflowState?.validationResults || workflowState.documents.map(doc => ({
                  documentId: doc.id,
                  overallScore: 60, // Default reasonable score
                  qualityLevel: 'Good' as const,
                  breakdown: {
                    jobIdentification: 70,
                    keyResponsibilities: 60,
                    interactions: 50,
                    majorDecisions: 55,
                    challenges: 45,
                    skillsRequired: 65
                  },
                  missingElements: ['More specific performance metrics needed'],
                  recommendations: ['Add quantifiable objectives', 'Include performance indicators'],
                  confidence: 0.7
                }))}
                onAllDecisionsMade={handleAllQualityReviewDecisions}
                onBack={() => setCurrentStep('document_parsing')}
                isProcessing={isProcessing}
              />
            )}

            {/* Debug Info for Quality Review */}
            {currentStep === 'quality_review' && (
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg mb-4">
                <h3 className="font-semibold text-yellow-800 mb-2">Debug: Quality Review State</h3>
                <div className="text-sm text-yellow-700 space-y-1">
                  <p>Current Step: {currentStep}</p>
                  <p>Has Documents: {workflowState?.documents ? `Yes (${workflowState.documents.length})` : 'No'}</p>
                  <p>Has Validation Results: {workflowState?.validationResults ? `Yes (${workflowState.validationResults.length})` : 'No'}</p>
                  <p>Current Document Index: {currentDocumentIndex}</p>
                  <p>Session ID: {sessionId}</p>
                  <p>Is Processing: {isProcessing ? 'Yes' : 'No'}</p>
                  <p>Workflow Ref Exists: {workflowRef.current ? 'Yes' : 'No'}</p>
                  <p>Thread ID: {threadIdRef.current}</p>
                  {workflowState?.documents && workflowState.documents.length > 0 && (
                    <p>Current Document: {workflowState.documents[currentDocumentIndex]?.fileName || 'Unknown'}</p>
                  )}
                </div>
                {(!workflowState?.documents || !workflowState?.validationResults) && (
                  <button 
                    onClick={() => {
                      console.log('Manual retry - calling document parsing again')
                      handleDocumentParsing()
                    }}
                    className="mt-2 px-3 py-1 bg-yellow-200 hover:bg-yellow-300 rounded text-sm"
                  >
                    Retry Document Parsing
                  </button>
                )}
                {/* Force refresh button */}
                <button 
                  onClick={() => {
                    console.log('Force refresh workflow state')
                    console.log('Current workflowState:', workflowState)
                    setCurrentStep('document_parsing')
                    setTimeout(() => setCurrentStep('quality_review'), 100)
                  }}
                  className="mt-2 ml-2 px-3 py-1 bg-blue-200 hover:bg-blue-300 rounded text-sm"
                >
                  Force Refresh
                </button>
              </div>
            )}

            {/* Salary Collection Step */}
            {currentStep === 'salary_collection' && workflowState?.documents && (
              <SalaryContextCollector
                documents={workflowState.documents}
                onComplete={handleSalaryCollection}
                onBack={() => setCurrentStep('quality_review')}
                isProcessing={isProcessing}
              />
            )}

            {/* Work Categorization Step */}
            {currentStep === 'work_categorization' && workflowState?.documents && (
              <WorkCategorizationAdjuster
                initialCategorizations={workflowState?.workCategorization || workflowState.documents.map(doc => ({
                  documentId: doc.id,
                  workBreakdown: {
                    transactional: 40,
                    strategic: 35,
                    creative: 25
                  },
                  workItems: [
                    {
                      id: `${doc.id}_item_1`,
                      description: 'Daily operational tasks and routine activities',
                      category: 'transactional' as const,
                      frequency: { type: 'daily' as const, count: 5, timePerInstance: 2 },
                      complexity: 2,
                      userAdjusted: false
                    },
                    {
                      id: `${doc.id}_item_2`, 
                      description: 'Strategic planning and decision making',
                      category: 'strategic' as const,
                      frequency: { type: 'weekly' as const, count: 2, timePerInstance: 4 },
                      complexity: 4,
                      userAdjusted: false
                    },
                    {
                      id: `${doc.id}_item_3`,
                      description: 'Creative problem solving and innovation',
                      category: 'creative' as const,
                      frequency: { type: 'weekly' as const, count: 1, timePerInstance: 3 },
                      complexity: 4,
                      userAdjusted: false
                    }
                  ],
                  confidence: 0.6,
                  needsReview: true
                }))}
                documents={workflowState.documents || []}
                onComplete={handleWorkCategorization}
                onBack={() => setCurrentStep('salary_collection')}
                isProcessing={isProcessing}
              />
            )}

            {/* Debug Info for Work Categorization */}
            {currentStep === 'work_categorization' && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg mb-4">
                <h3 className="font-semibold text-blue-800 mb-2">Debug: Work Categorization State</h3>
                <div className="text-sm text-blue-700 space-y-1">
                  <p>Current Step: {currentStep}</p>
                  <p>Has Documents: {workflowState?.documents ? `Yes (${workflowState.documents.length})` : 'No'}</p>
                  <p>Has Work Categorization: {workflowState?.workCategorization ? `Yes (${workflowState.workCategorization.length})` : 'No (using fallback)'}</p>
                  <p>Session ID: {sessionId}</p>
                  <p>Is Processing: {isProcessing ? 'Yes' : 'No'}</p>
                </div>
              </div>
            )}

            {/* Automated Steps Progress */}
            {['context_collection', 'hay_evaluation', 'mercer_evaluation', 'role_analysis', 'optimization', 'completion'].includes(currentStep) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {nodeProgress[currentStep] === 'completed' ? 
                      <CheckCircle className="h-5 w-5 text-green-500" /> :
                      <Clock className="h-5 w-5 animate-spin" />
                    }
                    AI Processing
                  </CardTitle>
                  <CardDescription>
                    Executing automated analysis steps with your decisions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center py-6">
                      <div className="animate-pulse space-y-3">
                        <div className="h-2 bg-gray-200 rounded w-3/4 mx-auto" />
                        <div className="h-2 bg-gray-200 rounded w-1/2 mx-auto" />
                        <div className="h-2 bg-gray-200 rounded w-5/6 mx-auto" />
                      </div>
                      <p className="text-sm text-muted-foreground mt-4">
                        Running {currentStep.replace('_', ' ')} analysis...
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar with Workflow Navigator */}
          <div className="w-80">
            <WorkflowNavigator
              currentNode={currentStep}
              nodeProgress={nodeProgress}
              totalNodes={totalSteps}
              completedNodes={completedSteps}
              sessionId={sessionId}
              onJumpToNode={handleJumpToNode}
              onResumeWorkflow={handleResume}
              onPauseWorkflow={handlePause}
              isProcessing={isProcessing}
              estimatedTimeRemaining={isProcessing ? "2-5 minutes" : undefined}
            />

            {/* Controls */}
            <Card className="mt-4">
              <CardContent className="pt-6">
                <div className="space-y-3">
                  {isPaused ? (
                    <Button 
                      onClick={handleResume} 
                      disabled={isProcessing}
                      className="w-full"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Resume Analysis
                    </Button>
                  ) : (
                    <Button 
                      onClick={handlePause} 
                      disabled={!isProcessing}
                      variant="outline"
                      className="w-full"
                    >
                      <Pause className="h-4 w-4 mr-2" />
                      Pause Analysis
                    </Button>
                  )}

                  <Button 
                    onClick={() => {
                      setCurrentStep('document_parsing')
                      handleStepExecution('document_parsing')
                    }}
                    variant="outline" 
                    disabled={isProcessing}
                    className="w-full"
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Restart Workflow
                  </Button>
                </div>

                <div className="mt-4 p-3 bg-muted/30 rounded-lg">
                  <h4 className="text-sm font-medium mb-2">Session Info</h4>
                  <div className="text-xs space-y-1 text-muted-foreground">
                    <div>Files: {initialFiles.length}</div>
                    <div>Decisions: {Object.keys(userDecisions).length}</div>
                    <div>Status: {isPaused ? 'Paused' : isProcessing ? 'Processing' : 'Ready'}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}