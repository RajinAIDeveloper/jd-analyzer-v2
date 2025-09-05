// Simplified interactive workflow without complex LangGraph types
import { WorkflowState, ProcessingProgress } from '@/types'

// Local type definitions to avoid conflicts
type LocalUserDecision = {
  nodeId: string
  decisionType: 'quality_review' | 'salary_input' | 'work_categorization' | 'context_input' | 'evaluation_review'
  decision: any
  timestamp: string
  confidence?: number
}

type LocalInteractionPoint = {
  id: string
  nodeId: string
  type: 'user_input' | 'user_confirmation' | 'user_review' | 'user_enhancement'
  message: string
  data?: any
  required: boolean
  completed: boolean
  userResponse?: any
}

// Enhanced state interface for interactive workflow
interface InteractiveWorkflowState extends WorkflowState {
  // Navigation and flow control
  currentNode: string
  availableActions: string[]
  navigationHistory: string[]
  userDecisions: Record<string, LocalUserDecision>
  
  // Interaction points
  pendingInteractions: LocalInteractionPoint[]
  completedInteractions: LocalInteractionPoint[]
  
  // Session management
  isInterrupted: boolean
  interruptReason: string
  resumeFromNode?: string
  
  // Progress tracking
  nodeProgress: Record<string, 'pending' | 'in_progress' | 'completed' | 'skipped'>
  totalNodes: number
  completedNodes: number
}

export class InteractiveJDWorkflow {
  private currentState: InteractiveWorkflowState | null = null
  private currentThreadId?: string
  
  constructor() {
    console.log('InteractiveJDWorkflow initialized (simplified version)')
  }

  // Public methods for workflow execution and management
  public async startWorkflow(initialState: Partial<WorkflowState>, threadId?: string): Promise<string> {
    this.currentThreadId = threadId || `thread_${Date.now()}`
    
    // Initialize simplified state
    this.currentState = {
      ...initialState as WorkflowState,
      currentNode: 'start',
      availableActions: ['document_parsing'],
      navigationHistory: ['start'],
      userDecisions: {},
      pendingInteractions: [],
      completedInteractions: [],
      isInterrupted: false,
      interruptReason: '',
      nodeProgress: {
        start: 'completed',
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
      },
      totalNodes: 11,
      completedNodes: 1
    }
    
    console.log('Interactive workflow started:', this.currentThreadId)
    return this.currentThreadId
  }

  public async resumeWorkflow(threadId: string, userInput?: any): Promise<void> {
    console.log('Resuming workflow:', threadId, userInput ? 'with user input' : 'without input')
    
    if (userInput?.userDecision) {
      this.currentState!.userDecisions[userInput.userDecision.nodeId] = userInput.userDecision
      this.currentState!.isInterrupted = false
    }
  }

  public async getWorkflowState(threadId: string): Promise<InteractiveWorkflowState | null> {
    console.log('Getting workflow state for thread:', threadId)
    return this.currentState
  }

  public async jumpToNode(threadId: string, nodeId: string): Promise<void> {
    console.log(`Jumping to node: ${nodeId} in thread: ${threadId}`)
    
    if (this.currentState) {
      this.currentState.currentNode = nodeId
      this.currentState.navigationHistory.push(nodeId)
    }
  }

  // Helper methods for generating final results
  private generateKeyInsights(state: InteractiveWorkflowState): string[] {
    const insights = [];
    const validationResults = state.validationResults || [];
    
    const avgQuality = state.qualityMetrics?.averageScore || 0;
    if (avgQuality > 80) {
      insights.push(`${Math.round(avgQuality)}% average quality score indicates high-quality job descriptions`);
    } else if (avgQuality < 60) {
      insights.push(`${Math.round(avgQuality)}% average quality score suggests significant improvement needed`);
    }
    
    if (state.overlapAnalysis?.length) {
      const highSimilarityPairs = state.overlapAnalysis.filter(overlap => overlap.overlapScore > 70);
      if (highSimilarityPairs.length > 0) {
        insights.push(`${highSimilarityPairs.length} role pairs identified with high similarity for potential consolidation`);
      }
    }
    
    if (state.automationOpportunities?.length) {
      const highPotential = state.automationOpportunities.filter(op => op.automationPotential === 'High').length;
      if (highPotential > 0) {
        insights.push(`${highPotential} high-potential automation opportunities identified`);
      }
    }
    
    // Interactive workflow insights
    const userDecisions = Object.keys(state.userDecisions || {}).length;
    if (userDecisions > 0) {
      insights.push(`Interactive analysis incorporated ${userDecisions} user decisions for enhanced accuracy`);
    }
    
    if (insights.length === 0) {
      insights.push('Interactive analysis completed successfully with comprehensive organizational assessment');
    }
    
    return insights;
  }

  private generateRecommendedActions(state: InteractiveWorkflowState): string[] {
    const actions = [];
    
    const garbageJDs = state.garbageJDs?.length || 0;
    if (garbageJDs > 0) {
      actions.push(`Regenerate ${garbageJDs} low-quality job descriptions`);
    }
    
    if (state.overlapAnalysis?.length > 0) {
      const highSimilarityPairs = state.overlapAnalysis.filter(overlap => overlap.overlapScore > 70);
      if (highSimilarityPairs.length > 0) {
        actions.push('Consider consolidating similar roles to reduce redundancy');
      }
    }
    
    const highAutoOps = state.automationOpportunities?.filter(op => op.automationPotential === 'High').length || 0;
    if (highAutoOps > 0) {
      actions.push('Implement automation for identified high-potential tasks');
    }
    
    if (state.optimizationPlan?.quickWins?.length > 0) {
      actions.push('Execute identified quick-win optimizations first');
    }
    
    if (actions.length === 0) {
      actions.push('Review organizational structure for efficiency improvements');
      actions.push('Continue interactive analysis approach for better insights');
    }
    
    return actions.slice(0, 8);
  }

  private calculateSavingsPercentage(state: InteractiveWorkflowState): number {
    const totalRoles = state.documents?.length || 1;
    const roleConsolidations = state.overlapAnalysis?.filter(overlap => overlap.overlapScore > 70).length || 0;
    const automationOps = state.automationOpportunities?.filter(op => op.automationPotential === 'High').length || 0;
    
    const consolidationSavings = (roleConsolidations * 0.05);
    const automationSavings = (automationOps * 0.03);
    
    return Math.min(Math.round((consolidationSavings + automationSavings) * 100), 30);
  }

  private calculateCustomizationLevel(state: InteractiveWorkflowState): 'Low' | 'Medium' | 'High' {
    const decisions = Object.keys(state.userDecisions || {}).length;
    const interactions = state.completedInteractions?.length || 0;
    
    const engagementScore = decisions + interactions;
    
    if (engagementScore >= 10) return 'High';
    if (engagementScore >= 5) return 'Medium';
    return 'Low';
  }

  // Generate final results using existing logic
  public generateFinalResults(state: InteractiveWorkflowState): any {
    const totalJDs = state.documents?.length || 0;
    const validationResults = state.validationResults || [];
    
    const excellentJDs = validationResults.filter(r => r.qualityLevel === 'Excellent').length;
    const goodJDs = validationResults.filter(r => r.qualityLevel === 'Good').length;
    const needsWorkJDs = validationResults.filter(r => r.qualityLevel === 'Needs Work').length;
    const poorJDs = validationResults.filter(r => r.qualityLevel === 'Poor').length;
    
    const keyInsights = this.generateKeyInsights(state);
    const recommendedActions = this.generateRecommendedActions(state);
    
    return {
      metadata: {
        analysisId: state.sessionId,
        timestamp: new Date().toISOString(),
        version: '3.0.0',
        analysisConfig: state.analysisConfig,
        processingTime: state.processingDuration,
        interactiveFeatures: true,
        userDecisions: Object.keys(state.userDecisions || {}).length
      },
      summary: {
        totalDocuments: totalJDs,
        qualityScore: state.qualityMetrics?.averageScore || 0,
        optimizations: state.optimizationPlan?.quickWins?.length || 0,
        confidence: state.confidenceScore
      },
      executiveSummary: {
        totalJDsAnalyzed: totalJDs,
        averageQualityScore: state.qualityMetrics?.averageScore || 0,
        qualityDistribution: {
          excellent: excellentJDs,
          good: goodJDs,
          needsWork: needsWorkJDs,
          poor: poorJDs
        },
        identifiedOptimizations: (state.optimizationPlan?.quickWins?.length || 0) + 
                                (state.optimizationPlan?.mediumTermChanges?.length || 0),
        potentialCostSavings: {
          annual: state.optimizationPlan?.costBenefitAnalysis?.annualSavings || 0,
          percentage: this.calculateSavingsPercentage(state)
        },
        keyInsights,
        recommendedActions,
        userEngagement: {
          decisionseMade: Object.keys(state.userDecisions || {}).length,
          interactionsCompleted: state.completedInteractions?.length || 0,
          customizationLevel: this.calculateCustomizationLevel(state)
        }
      }
    }
  }
}