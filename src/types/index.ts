// Core Types for JD Analyzer v2

export interface ParsedDocument {
  id: string
  fileName: string
  fileType: string
  fileSize: number
  uploadTimestamp: string
  rawContent: string
  structure: DocumentStructure
  sections: DocumentSections
  metadata: DocumentMetadata
  jobMetadata?: JobMetadata // User-provided job information
}

export interface DocumentStructure {
  hasTitle: boolean
  hasDepartment: boolean
  hasResponsibilities: boolean
  hasRequirements: boolean
  hasReporting: boolean
  sections: string[]
}

export interface DocumentSections {
  jobTitle: string
  department: string
  reportingLine: string
  responsibilities: string[]
  requirements: string[]
  qualifications: string[]
  interactions: string[]
  decisions: string[]
  challenges: string[]
}

export interface DocumentMetadata {
  wordCount: number
  estimatedReadingTime: number
  language: string
}

export interface JobMetadata {
  salary: {
    amount: number
    isAverage: boolean // true if this is an average salary for multiple people
    currency: string
  }
  headcount: number // number of people in this role
  additionalWorkScope?: string // any extra work beyond JD responsibilities
}

// Interactive workflow types
export interface UserDecision {
  nodeId: string
  decisionType: 'quality_review' | 'salary_input' | 'work_categorization' | 'context_input' | 'evaluation_review'
  decision: any
  timestamp: string
  confidence?: number
}

export interface InteractionPoint {
  id: string
  nodeId: string
  type: 'user_input' | 'user_confirmation' | 'user_review' | 'user_enhancement'
  message: string
  data?: any
  required: boolean
  completed: boolean
  userResponse?: any
}

export interface QualityReviewDecision {
  action: 'use' | 'enhance' | 'skip'
  enhancedJD?: string
  reason?: string
  confidence: number
}

export interface SalaryInputData {
  jdId: string
  salary: number
  headcount: number
  currency: string
  isAverage: boolean
  additionalWorkScope?: string
}

export interface WorkCategorizationAdjustment {
  jdId: string
  originalPercentages: {
    transactional: number
    strategic: number
    creative: number
  }
  adjustedPercentages: {
    transactional: number
    strategic: number
    creative: number
  }
  additionalWork?: string[]
  userNotes?: string
}

export interface ContextualInput {
  organizationContext: {
    industry: string
    size: 'Small' | 'Medium' | 'Large' | 'Enterprise'
    structure: 'Flat' | 'Hierarchical' | 'Matrix'
    culture: string[]
  }
  evaluationContext: {
    benchmarkRoles?: string[]
    specificFactors?: string[]
    priorityAreas?: string[]
  }
  customRequirements?: string
}

export interface ValidationResult {
  jdId: string
  overallScore: number
  breakdown: {
    jobIdentification: number
    keyResponsibilities: number
    interactions: number
    majorDecisions: number
    challenges: number
    skillsRequired: number
  }
  missingElements: string[]
  recommendations: string[]
  qualityLevel: 'Excellent' | 'Good' | 'Needs Work' | 'Poor'
  isGarbage: boolean
  improvements?: string[] // AI-generated improvement suggestions
  criticalIssues?: string[] // Critical problems that need addressing
  confidenceScore?: number // AI confidence in the analysis (0-1)
}

export interface HayAnalysis {
  jdId: string
  knowHow: {
    technical: number
    managerial: number
    humanRelations: number
    total: number
    reasoning: string
  }
  problemSolving: {
    environment: string
    challenge: string
    points: number // Renamed from total for clarity
    percentageOfKnowHow: number
    reasoning: string
  }
  accountability: {
    freedom: string // Renamed from freedomToAct for brevity
    impact: string // Renamed from jobImpact for brevity
    magnitude: string // Changed to string for description
    points: number // Renamed from total for clarity
    reasoning: string
  }
  profile: {
    classification: 'A' | 'P' | 'Level'
    stepDifference: number
    description: string
  }
  totalHayPoints: number
  confidenceScore: number
}

export interface MercerAnalysis {
  jdId: string
  factors: {
    impact: {
      score: number
      reasoning: string
      weight: number
    }
    knowledge: {
      score: number
      reasoning: string
      weight: number
    }
    innovation: {
      score: number
      reasoning: string
      weight: number
    }
    communication: {
      score: number
      reasoning: string
      weight: number
    }
    risk: {
      score: number
      reasoning: string
      weight: number
    }
  }
  totalScore: number
  jobLevel: string
  confidenceScore: number
  consistencyCheck?: {
    correlation: number
    levelAlignment: number
    notes?: string
  }
}

export interface WorkCategorization {
  jdId: string
  responsibilities: {
    description: string
    category: 'Transactional' | 'Strategic' | 'Creative'
    timePercentage: number
  }[]
  percentages: {
    transactional: number
    strategic: number
    creative: number
  }
  originalPercentages: {
    transactional: number
    strategic: number
    creative: number
  }
  userAdjustable: boolean
  balanceAssessment: string
  recommendations: string[]
}

export interface RoleLevel {
  jdId: string
  level: 'Entry-Level' | 'Mid-Level' | 'Senior-Level' | 'Lead/Manager' | 'Director/Head' | 'Executive/C-Level'
  experienceYears: string
  managementLevel: boolean
  budgetResponsibility: boolean
  teamSize: number
  reasoning: string
  confidenceScore: number
}

export interface OrganogramData {
  nodes: OrganogramNode[]
  edges: OrganogramEdge[]
  departments: Department[]
  metadata: {
    totalLevels: number
    totalRoles: number
    averageSpanOfControl: number
  }
}

export interface OrganogramNode {
  id: string
  jobTitle: string
  department: string
  level: number
  jdId?: string
  reportingTo?: string
  directReports: string[]
  coordinates?: { x: number; y: number }
}

export interface OrganogramEdge {
  id: string
  from: string
  to: string
  type: 'reporting' | 'collaboration' | 'dotted'
  weight?: number
}

export interface Department {
  id: string
  name: string
  headRole: string
  roleCount: number
  subDepartments: string[]
}

export interface OverlapAnalysis {
  jdId1: string
  jdId2: string
  overlapScore: number
  similarityBreakdown: {
    responsibilities: number
    skills: number
    decisionMaking: number
    stakeholders: number
  }
  mergeRecommendation: 'Strong' | 'Consider' | 'Review' | 'No'
  potentialSavings: {
    annualSalary: number
    overheadCosts: number
    totalSavings: number
  }
  implementationComplexity: 'Low' | 'Medium' | 'High'
  riskAssessment: string
}

export interface AutomationOpportunity {
  jdId: string
  taskDescription: string
  automationPotential: 'High' | 'Medium' | 'Low'
  currentTimeSpent: number // hours per week
  potentialTimeSavings: number // percentage
  annualTimeSavings: number // hours per year
  implementationAnalysis: {
    technicalComplexity: 'Low' | 'Medium' | 'High'
    availableSolutions: string[]
    estimatedCost: number
    roiTimeline: number // months
  }
  recommendedTools: string[]
  riskFactors: string[]
}

export interface OptimizationPlan {
  quickWins: OptimizationAction[]
  mediumTermChanges: OptimizationAction[]
  longTermTransformations: OptimizationAction[]
  costBenefitAnalysis: CostBenefitAnalysis
  implementationRoadmap: ImplementationPhase[]
  changeManagement: ChangeManagementPlan
}

export interface OptimizationAction {
  id: string
  title: string
  description: string
  type: 'Role Merge' | 'Role Split' | 'Role Elimination' | 'Process Automation' | 'Structure Change'
  affectedRoles: string[]
  estimatedSavings: number
  implementationCost: number
  timeline: string
  priority: 'High' | 'Medium' | 'Low'
  riskLevel: 'Low' | 'Medium' | 'High'
  successMetrics: string[]
}

export interface CostBenefitAnalysis {
  totalImplementationCost: number
  annualSavings: number
  breakEvenPoint: number // months
  threeYearROI: number
  riskAdjustedROI: number
}

export interface ImplementationPhase {
  phase: number
  title: string
  duration: string
  actions: OptimizationAction[]
  dependencies: string[]
  milestones: string[]
  successCriteria: string[]
}

export interface ChangeManagementPlan {
  communicationStrategy: string[]
  stakeholderEngagement: string[]
  trainingRequirements: string[]
  riskMitigation: string[]
  monitoringPlan: string[]
}

export interface WorkflowState {
  // Session Management
  sessionId: string
  userId?: string
  createdAt: string
  lastUpdated: string
  
  // Input Phase
  inputFiles: File[]
  uploadedOrganogram?: File
  customQuestions: string[]
  analysisConfig: AnalysisConfig
  userContext: UserContext
  
  // Processing Phase
  documents: ParsedDocument[]
  processingProgress: ProcessingProgress
  
  // Validation Phase
  validationResults: ValidationResult[]
  garbageJDs: number[]
  qualityMetrics: QualityMetrics
  qualityReviewDecisions?: Record<string, QualityReviewDecision>
  
  // Evaluation Phase
  hayAnalysis: HayAnalysis[]
  mercerAnalysis: MercerAnalysis[]
  workCategorization: WorkCategorization[]
  roleLevels: RoleLevel[]
  salaryData?: SalaryInputData[] // Salary and context data from user input
  
  // Organizational Phase
  generatedOrganogram?: OrganogramData
  organogramValidation?: OrganogramValidation
  organizationalInsights: OrganizationalInsights
  
  // Optimization Phase
  crossValidation: CrossValidationResult
  overlapAnalysis: OverlapAnalysis[]
  automationOpportunities: AutomationOpportunity[]
  optimizationPlan: OptimizationPlan
  
  // Output Phase
  finalResults: FinalAnalysisOutput
  userAdjustments: UserAdjustment[]
  exportHistory: ExportRecord[]
  
  // Workflow Control
  currentStep: number
  totalSteps: number
  errors: WorkflowError[]
  warnings: WorkflowWarning[]
  progress: number
  isComplete: boolean
  
  // Performance Metrics
  startTime: string
  endTime?: string
  processingDuration: number
  apiCallsUsed: number
  confidenceScore: number
}

export interface AnalysisConfig {
  includeHayEvaluation: boolean
  includeMercerIPE: boolean
  qualityThreshold: number
}

export interface UserContext {
  organizationSize?: string
  industry?: string
  analysisGoals: string[]
}

export interface ProcessingProgress {
  currentAgent: string
  currentStep: number
  totalSteps: number
  completedSteps: string[]
  eta: string
}

export interface QualityMetrics {
  averageScore: number
  scoreDistribution: Record<string, number>
  totalGarbageJDs: number
  improvementPotential: number
}

export interface OrganogramValidation {
  mismatches: ValidationMismatch[]
  missingRoles: string[]
  extraRoles: string[]
  structureRecommendations: string[]
  confidenceScore: number
}

export interface ValidationMismatch {
  type: 'Reporting' | 'Level' | 'Department' | 'Title'
  description: string
  jdId?: string
  severity: 'High' | 'Medium' | 'Low'
  recommendation: string
}

export interface OrganizationalInsights {
  structureAnalysis: {
    totalLevels: number
    averageSpanOfControl: number
    departmentDistribution: Record<string, number>
    levelDistribution: Record<string, number>
  }
  communicationFlows: CommunicationFlow[]
  bottlenecks: Bottleneck[]
  recommendations: string[]
}

export interface CommunicationFlow {
  from: string
  to: string
  frequency: 'High' | 'Medium' | 'Low'
  type: 'Reporting' | 'Collaboration' | 'Information'
  efficiency: number
}

export interface Bottleneck {
  nodeId: string
  type: 'Decision' | 'Information' | 'Approval'
  severity: 'High' | 'Medium' | 'Low'
  impact: string
  recommendation: string
}

export interface CrossValidationResult {
  hayMercerCorrelation: number
  levelConsistency: number
  orgStructureValidity: number
  workBalanceScore: number
  overallConfidence: number
  inconsistencies: Inconsistency[]
  recommendations: string[]
}

export interface Inconsistency {
  type: string
  description: string
  severity: 'High' | 'Medium' | 'Low'
  affectedJDs: string[]
  recommendation: string
}

export interface FinalAnalysisOutput {
  metadata: {
    analysisId: string
    timestamp: string
    version: string
    analysisConfig: AnalysisConfig
    processingTime: number
  }
  
  executiveSummary: ExecutiveSummary
  jdAnalysisResults: JDAnalysisResult[]
  organizationalInsights: OrganizationalInsights
  optimizationRecommendations: OptimizationPlan
  automationOpportunities: {
    highPotential: AutomationOpportunity[]
    mediumPotential: AutomationOpportunity[]
    totalTimeSavings: number
    estimatedROI: number
    recommendedTools: RecommendedTool[]
  }
  qualityMetrics: {
    overallConfidence: number
    validationResults: CrossValidationResult
    dataIntegrity: DataIntegrityReport
    recommendationReliability: number
  }
}

export interface ExecutiveSummary {
  totalJDsAnalyzed: number
  averageQualityScore: number
  qualityDistribution: {
    excellent: number
    good: number
    needsWork: number
    poor: number
  }
  identifiedOptimizations: number
  potentialCostSavings: {
    annual: number
    percentage: number
  }
  recommendedActions: string[]
  keyInsights: string[]
}

export interface JDAnalysisResult {
  jdId: string
  fileName: string
  jobTitle: string
  department: string
  qualityScore: number
  qualityLevel: 'Excellent' | 'Good' | 'Needs Work' | 'Poor'
  hayAnalysis?: {
    totalPoints: number
    profile: string
    level: string
  }
  mercerAnalysis?: {
    totalScore: number
    jobLevel: string
    topFactors: string[]
  }
  workBreakdown: {
    transactional: number
    strategic: number
    creative: number
  }
  roleLevel: string
  automationPotential: 'High' | 'Medium' | 'Low'
  overlapCandidates: string[]
  flagged: boolean
  flagReason?: string
  recommendations: string[]
}

export interface RecommendedTool {
  name: string
  category: string
  description: string
  estimatedCost: number
  complexity: 'Low' | 'Medium' | 'High'
  roiPotential: number
}

export interface DataIntegrityReport {
  completeness: number
  consistency: number
  accuracy: number
  reliability: number
  issues: string[]
}

export interface UserAdjustment {
  timestamp: string
  type: string
  field: string
  oldValue: any
  newValue: any
  reason?: string
}

export interface ExportRecord {
  timestamp: string
  format: string
  sections: string[]
  fileSize: number
  downloadUrl?: string
}

export interface WorkflowError {
  id: string
  timestamp: string
  step: string
  message: string
  severity: 'Critical' | 'High' | 'Medium' | 'Low'
  recoverable: boolean
  retryCount: number
}

export interface WorkflowWarning {
  id: string
  timestamp: string
  step: string
  message: string
  type: 'Data Quality' | 'Processing' | 'Validation' | 'Performance'
  resolved: boolean
}