import { BaseAgent } from './base-agent'
import { WorkflowState, OptimizationPlan, OptimizationAction, CostBenefitAnalysis, ImplementationPhase } from '@/types'

export class OptimizationAgent extends BaseAgent {
  async execute(state: WorkflowState): Promise<Partial<WorkflowState>> {
    try {
      const optimizationPlan = await this.generateOptimizationPlan(state)
      return { optimizationPlan }
    } catch (error) {
      console.error('Error generating optimization plan:', error)
      
      // Return a basic optimization plan
      const basicPlan: OptimizationPlan = {
        quickWins: [],
        mediumTermChanges: [],
        longTermTransformations: [],
        costBenefitAnalysis: {
          totalImplementationCost: 0,
          annualSavings: 0,
          breakEvenPoint: 12,
          threeYearROI: 0,
          riskAdjustedROI: 0
        },
        implementationRoadmap: [],
        changeManagement: {
          communicationStrategy: ['Regular updates on optimization progress'],
          stakeholderEngagement: ['Involve key stakeholders in planning'],
          trainingRequirements: ['Training on new processes and tools'],
          riskMitigation: ['Gradual implementation approach'],
          monitoringPlan: ['Track metrics and KPIs regularly']
        }
      }
      
      return { optimizationPlan: basicPlan }
    }
  }

  private async generateOptimizationPlan(state: WorkflowState): Promise<OptimizationPlan> {
    const prompt = `
    Generate comprehensive organizational optimization recommendations:

    ANALYSIS SUMMARY:
    - Total JDs Analyzed: ${state.documents?.length || 0}
    - Average Quality Score: ${state.qualityMetrics?.averageScore || 'N/A'}
    - Role Overlaps Found: ${state.overlapAnalysis?.length || 0}
    - Automation Opportunities: ${state.automationOpportunities?.length || 0}
    
    HIGH-OVERLAP ROLES:
    ${state.overlapAnalysis?.filter(o => o.overlapScore >= 70).map(o => 
      `${o.jdId1} ↔ ${o.jdId2} (${o.overlapScore}% overlap, ${o.mergeRecommendation})`
    ).join('\n') || 'None identified'}

    TOP AUTOMATION OPPORTUNITIES:
    ${state.automationOpportunities?.slice(0, 5).map(a => 
      `${a.taskDescription} (${a.annualTimeSavings} hours/year savings, ${a.automationPotential} potential)`
    ).join('\n') || 'None identified'}

    WORK BALANCE ISSUES:
    ${state.workCategorization?.filter(w => w.percentages.transactional > 70).map(w => 
      `${w.jdId}: ${w.percentages.transactional}% transactional work`
    ).join('\n') || 'No significant imbalances'}

    GENERATE OPTIMIZATION PLAN:

    1. QUICK WINS (0-3 months):
    - Low-risk, high-impact changes
    - Process improvements
    - Technology implementations
    - Quick automation wins
    - JD quality improvements

    2. MEDIUM-TERM CHANGES (3-12 months):
    - Role consolidations with >70% overlap
    - Structure modifications
    - Major process changes
    - System integrations
    - Department reorganizations

    3. LONG-TERM TRANSFORMATIONS (1+ years):
    - Major organizational restructuring
    - Cultural change initiatives
    - Advanced automation implementations
    - Strategic capability development
    - New operating models

    4. COST-BENEFIT ANALYSIS:
    - Implementation costs for all phases
    - Annual savings projections
    - Break-even timeline
    - 3-year ROI projection
    - Risk-adjusted returns

    5. IMPLEMENTATION ROADMAP:
    - Phase dependencies and sequencing
    - Resource requirements
    - Timeline and milestones
    - Success criteria
    - Risk mitigation strategies

    Return JSON with this exact structure:
    {
      "quickWins": [
        {
          "id": "qw-1",
          "title": "optimization title",
          "description": "detailed description",
          "type": "Role Merge|Role Split|Role Elimination|Process Automation|Structure Change",
          "affectedRoles": ["roleId1"],
          "estimatedSavings": number (annual USD),
          "implementationCost": number (USD),
          "timeline": "time estimate",
          "priority": "High|Medium|Low",
          "riskLevel": "Low|Medium|High",
          "successMetrics": ["metric1", "metric2"]
        }
      ],
      "mediumTermChanges": [...],
      "longTermTransformations": [...],
      "costBenefitAnalysis": {
        "totalImplementationCost": number,
        "annualSavings": number,
        "breakEvenPoint": number (months),
        "threeYearROI": number (percentage),
        "riskAdjustedROI": number (percentage)
      },
      "implementationRoadmap": [
        {
          "phase": 1,
          "title": "Phase 1: Foundation",
          "duration": "3 months",
          "actions": ["action IDs from above"],
          "dependencies": ["dependency descriptions"],
          "milestones": ["milestone1", "milestone2"],
          "successCriteria": ["criteria1", "criteria2"]
        }
      ],
      "changeManagement": {
        "communicationStrategy": ["strategy1", "strategy2"],
        "stakeholderEngagement": ["engagement1", "engagement2"],
        "trainingRequirements": ["training1", "training2"],
        "riskMitigation": ["mitigation1", "mitigation2"],
        "monitoringPlan": ["monitoring1", "monitoring2"]
      }
    }

    Focus on:
    - Actionable, specific recommendations
    - Realistic cost and time estimates
    - Clear success metrics and KPIs
    - Risk-aware implementation approach
    - Stakeholder impact considerations
    - Change management needs
    `

    const response = await this.callGemini(prompt)
    const plan = this.parseResponse(response) as OptimizationPlan

    // Validate and enhance the optimization plan
    return this.validateAndEnhancePlan(plan, state)
  }

  private validateAndEnhancePlan(plan: OptimizationPlan, state: WorkflowState): OptimizationPlan {
    // Ensure all actions have unique IDs
    let actionCounter = 1
    
    const ensureActionIds = (actions: OptimizationAction[]) => {
      return actions.map(action => ({
        ...action,
        id: action.id || `opt-${actionCounter++}`
      }))
    }

    plan.quickWins = ensureActionIds(plan.quickWins || [])
    plan.mediumTermChanges = ensureActionIds(plan.mediumTermChanges || [])
    plan.longTermTransformations = ensureActionIds(plan.longTermTransformations || [])

    // Calculate total savings from automation opportunities
    const totalAutomationSavings = state.automationOpportunities?.reduce((sum, opp) => {
      // Estimate monetary savings (assuming $50/hour average cost)
      return sum + (opp.annualTimeSavings * 50)
    }, 0) || 0

    // Calculate total savings from role overlaps
    const totalOverlapSavings = state.overlapAnalysis?.filter(o => o.overlapScore >= 70)
      .reduce((sum, overlap) => sum + (overlap.potentialSavings?.totalSavings || 0), 0) || 0

    // Enhance cost-benefit analysis with actual data
    if (!plan.costBenefitAnalysis.annualSavings || plan.costBenefitAnalysis.annualSavings === 0) {
      plan.costBenefitAnalysis.annualSavings = totalAutomationSavings + totalOverlapSavings
    }

    if (!plan.costBenefitAnalysis.totalImplementationCost) {
      // Estimate implementation costs (typically 20-30% of annual savings)
      plan.costBenefitAnalysis.totalImplementationCost = Math.round(
        plan.costBenefitAnalysis.annualSavings * 0.25
      )
    }

    // Calculate ROI metrics
    if (plan.costBenefitAnalysis.annualSavings > 0) {
      plan.costBenefitAnalysis.breakEvenPoint = Math.ceil(
        plan.costBenefitAnalysis.totalImplementationCost / (plan.costBenefitAnalysis.annualSavings / 12)
      )
      
      plan.costBenefitAnalysis.threeYearROI = Math.round(
        ((plan.costBenefitAnalysis.annualSavings * 3 - plan.costBenefitAnalysis.totalImplementationCost) / 
         plan.costBenefitAnalysis.totalImplementationCost) * 100
      )
      
      // Apply risk adjustment (typically 20-30% reduction)
      plan.costBenefitAnalysis.riskAdjustedROI = Math.round(
        plan.costBenefitAnalysis.threeYearROI * 0.75
      )
    }

    // Ensure implementation roadmap is properly structured
    if (!plan.implementationRoadmap || plan.implementationRoadmap.length === 0) {
      plan.implementationRoadmap = this.createDefaultRoadmap(plan)
    }

    return plan
  }

  private createDefaultRoadmap(plan: OptimizationPlan): ImplementationPhase[] {
    const roadmap: ImplementationPhase[] = []

    if (plan.quickWins.length > 0) {
      roadmap.push({
        phase: 1,
        title: 'Phase 1: Quick Wins',
        duration: '3 months',
        actions: plan.quickWins,
        dependencies: ['Management approval', 'Team readiness'],
        milestones: ['Quick wins identified', '50% of quick wins implemented', 'All quick wins completed'],
        successCriteria: ['Measurable improvements in targeted areas', 'Positive team feedback', 'Cost savings achieved']
      })
    }

    if (plan.mediumTermChanges.length > 0) {
      roadmap.push({
        phase: 2,
        title: 'Phase 2: Medium-term Changes',
        duration: '9 months',
        actions: plan.mediumTermChanges,
        dependencies: ['Phase 1 completion', 'Stakeholder buy-in', 'Resource allocation'],
        milestones: ['Planning completed', '50% implementation', 'Full implementation', 'Results measurement'],
        successCriteria: ['Organizational improvements visible', 'Process efficiency gains', 'Employee adaptation successful']
      })
    }

    if (plan.longTermTransformations.length > 0) {
      roadmap.push({
        phase: 3,
        title: 'Phase 3: Long-term Transformation',
        duration: '18 months',
        actions: plan.longTermTransformations,
        dependencies: ['Phase 2 completion', 'Culture change readiness', 'Technology infrastructure'],
        milestones: ['Transformation plan approved', 'Pilot implementations', 'Full rollout', 'Optimization and refinement'],
        successCriteria: ['Cultural transformation evident', 'Significant operational improvements', 'Sustainable new operating model']
      })
    }

    return roadmap
  }
}