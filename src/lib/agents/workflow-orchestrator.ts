import { WorkflowState, ProcessingProgress } from '@/types'
import { DocumentParserAgent } from './document-parser-agent'
import { ValidationAgent } from './validation-agent'
import { HayEvaluationAgent } from './hay-evaluation-agent'
import { MercerEvaluationAgent } from './mercer-evaluation-agent'
import { WorkCategorizationAgent } from './work-categorization-agent'
import { RoleLevelAgent } from './role-level-agent'
import { CrossValidationAgent } from './cross-validation-agent'
import { OverlapDetectionAgent } from './overlap-detection-agent'
import { AutomationAgent } from './automation-agent'
import { OptimizationAgent } from './optimization-agent'
import { initializeApiKeyManager } from '@/lib/utils/api-key-manager'
import { getClientGeminiApiKeys } from '@/lib/utils/client-env-config'

export class WorkflowOrchestrator {
  private agents: Map<string, any> = new Map()
  private readonly totalSteps = 10
  
  constructor() {
    // Initialize API Key Manager with all available keys
    const apiKeys = getClientGeminiApiKeys()
    const apiKeyManager = initializeApiKeyManager(apiKeys)
    
    console.log(`🔑 Initialized API Key Manager with ${apiKeys.length} keys`)
    console.log('API Key Status:', apiKeyManager.getStatus())
    
    // Initialize all agents (they will use the global API key manager)
    this.agents.set('documentParser', new DocumentParserAgent())
    this.agents.set('validation', new ValidationAgent())
    this.agents.set('hayEvaluation', new HayEvaluationAgent())
    this.agents.set('mercerEvaluation', new MercerEvaluationAgent())
    this.agents.set('workCategorization', new WorkCategorizationAgent())
    this.agents.set('roleLevel', new RoleLevelAgent())
    this.agents.set('crossValidation', new CrossValidationAgent())
    this.agents.set('overlapDetection', new OverlapDetectionAgent())
    this.agents.set('automation', new AutomationAgent())
    this.agents.set('optimization', new OptimizationAgent())
  }

  async executeWorkflow(
    initialState: Partial<WorkflowState>,
    progressCallback?: (progress: ProcessingProgress) => void
  ): Promise<WorkflowState> {
    const state: WorkflowState = {
      sessionId: this.generateId(),
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      startTime: new Date().toISOString(),
      currentStep: 0,
      totalSteps: this.totalSteps,
      progress: 0,
      isComplete: false,
      processingDuration: 0,
      apiCallsUsed: 0,
      confidenceScore: 0,
      errors: [],
      warnings: [],
      ...initialState
    } as WorkflowState

    const workflowSteps = [
      { name: 'documentParser', description: 'Parsing uploaded documents' },
      { name: 'validation', description: 'Validating job description quality' },
      { name: 'hayEvaluation', description: 'Applying Hay Method evaluation' },
      { name: 'mercerEvaluation', description: 'Applying Mercer IPE evaluation' },
      { name: 'workCategorization', description: 'Categorizing work types' },
      { name: 'roleLevel', description: 'Classifying role levels' },
      { name: 'crossValidation', description: 'Cross-validating analyses' },
      { name: 'overlapDetection', description: 'Detecting role overlaps' },
      { name: 'automation', description: 'Identifying automation opportunities' },
      { name: 'optimization', description: 'Generating optimization recommendations' }
    ]

    try {
      for (let i = 0; i < workflowSteps.length; i++) {
        const step = workflowSteps[i]
        
        // Update progress
        state.currentStep = i + 1
        state.progress = Math.round((i / this.totalSteps) * 100)
        state.lastUpdated = new Date().toISOString()
        
        const processingProgress: ProcessingProgress = {
          currentAgent: step.description,
          currentStep: i + 1,
          totalSteps: this.totalSteps,
          completedSteps: workflowSteps.slice(0, i).map(s => s.description),
          eta: this.calculateETA(i, this.totalSteps, state.startTime)
        }

        if (progressCallback) {
          progressCallback(processingProgress)
        }

        // Execute agent
        const agent = this.agents.get(step.name)
        if (agent) {
          try {
            console.log(`Executing ${step.description}...`)
            const agentResult = await agent.execute(state)
            Object.assign(state, agentResult)
            state.apiCallsUsed += 1 // Track API usage
          } catch (error) {
            console.error(`Error in ${step.name}:`, error)
            
            // Add error to state
            const workflowError = {
              id: this.generateId(),
              timestamp: new Date().toISOString(),
              step: step.name,
              message: `${step.description} failed: ${error}`,
              severity: 'High' as const,
              recoverable: true,
              retryCount: 0
            }
            
            state.errors.push(workflowError)
            
            // Continue with partial results for non-critical steps
            if (!this.isCriticalStep(step.name)) {
              console.log(`Continuing workflow despite error in ${step.name}`)
              continue
            } else {
              throw error
            }
          }
        }
      }

      // Finalize workflow
      state.endTime = new Date().toISOString()
      state.processingDuration = Date.now() - new Date(state.startTime).getTime()
      state.progress = 100
      state.isComplete = true
      state.lastUpdated = new Date().toISOString()

      // Calculate overall confidence score
      state.confidenceScore = this.calculateOverallConfidence(state)

      // Generate final results
      state.finalResults = this.generateFinalResults(state)

      console.log('Workflow completed successfully')
      return state

    } catch (error) {
      console.error('Workflow execution failed:', error)
      
      // Update state with failure information
      state.endTime = new Date().toISOString()
      state.processingDuration = Date.now() - new Date(state.startTime).getTime()
      state.isComplete = false
      state.lastUpdated = new Date().toISOString()
      
      const criticalError = {
        id: this.generateId(),
        timestamp: new Date().toISOString(),
        step: 'workflow',
        message: `Workflow execution failed: ${error}`,
        severity: 'Critical' as const,
        recoverable: false,
        retryCount: 0
      }
      
      state.errors.push(criticalError)
      
      throw new Error(`Workflow execution failed: ${error}`)
    }
  }

  private isCriticalStep(stepName: string): boolean {
    // Define which steps are critical for workflow continuation
    const criticalSteps = ['documentParser', 'validation']
    return criticalSteps.includes(stepName)
  }

  private calculateETA(currentStep: number, totalSteps: number, startTime: string): string {
    const elapsedMs = Date.now() - new Date(startTime).getTime()
    const avgTimePerStep = elapsedMs / Math.max(currentStep, 1)
    const remainingSteps = totalSteps - currentStep
    const etaMs = remainingSteps * avgTimePerStep
    
    const etaMinutes = Math.ceil(etaMs / 60000)
    return `${etaMinutes} minutes`
  }

  private calculateOverallConfidence(state: WorkflowState): number {
    const confidenceFactors: number[] = []
    
    // Quality metrics confidence
    if (state.qualityMetrics) {
      confidenceFactors.push(state.qualityMetrics.averageScore / 100)
    }
    
    // Hay analysis confidence
    if (state.hayAnalysis?.length > 0) {
      const hayConfidence = state.hayAnalysis.reduce((sum, analysis) => 
        sum + analysis.confidenceScore, 0) / state.hayAnalysis.length
      confidenceFactors.push(hayConfidence)
    }
    
    // Mercer analysis confidence
    if (state.mercerAnalysis?.length > 0) {
      const mercerConfidence = state.mercerAnalysis.reduce((sum, analysis) => 
        sum + analysis.confidenceScore, 0) / state.mercerAnalysis.length
      confidenceFactors.push(mercerConfidence)
    }
    
    // Cross-validation confidence
    if (state.crossValidation) {
      confidenceFactors.push(state.crossValidation.overallConfidence)
    }
    
    // Error penalty
    const errorPenalty = Math.max(0, 0.1 * state.errors.length)
    
    const averageConfidence = confidenceFactors.length > 0 
      ? confidenceFactors.reduce((sum, factor) => sum + factor, 0) / confidenceFactors.length
      : 0.5
    
    return Math.max(0, Math.min(1, averageConfidence - errorPenalty))
  }

  private generateFinalResults(state: WorkflowState): any {
    // This would generate the comprehensive final results
    // Implementation depends on the specific requirements
    return {
      metadata: {
        analysisId: state.sessionId,
        timestamp: new Date().toISOString(),
        version: '2.0.0',
        analysisConfig: state.analysisConfig,
        processingTime: state.processingDuration
      },
      summary: {
        totalDocuments: state.documents?.length || 0,
        qualityScore: state.qualityMetrics?.averageScore || 0,
        optimizations: state.optimizationPlan?.quickWins?.length || 0,
        confidence: state.confidenceScore
      }
    }
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9)
  }
}