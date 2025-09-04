import { BaseAgent } from './base-agent'
import { WorkflowState, AutomationOpportunity } from '@/types'

export class AutomationAgent extends BaseAgent {
  async execute(state: WorkflowState): Promise<Partial<WorkflowState>> {
    const automationOpportunities: AutomationOpportunity[] = []
    
    // Process work categorization data to identify automation opportunities
    if (state.workCategorization) {
      for (const workCat of state.workCategorization) {
        try {
          const opportunities = await this.identifyAutomationOpportunities(workCat, state)
          automationOpportunities.push(...opportunities)
        } catch (error) {
          console.error(`Error identifying automation opportunities for ${workCat.jdId}:`, error)
        }
      }
    }
    
    // Sort by potential savings (highest first)
    automationOpportunities.sort((a, b) => b.annualTimeSavings - a.annualTimeSavings)
    
    return { automationOpportunities }
  }

  private async identifyAutomationOpportunities(workCategorization: any, state: WorkflowState): Promise<AutomationOpportunity[]> {
    // Find the corresponding document
    const document = state.documents.find(d => d.id === workCategorization.jdId)
    if (!document) return []

    const prompt = `
    Identify automation opportunities in job responsibilities:

    Job Description:
    Title: ${document.sections.jobTitle}
    Responsibilities: ${document.sections.responsibilities.join('; ')}
    Work Breakdown:
    - Transactional: ${workCategorization.percentages.transactional}%
    - Strategic: ${workCategorization.percentages.strategic}%
    - Creative: ${workCategorization.percentages.creative}%

    Detailed Responsibility Breakdown:
    ${workCategorization.responsibilities.map((r: any) => `- ${r.description} (${r.category}, ${r.timePercentage}%)`).join('\n')}

    AUTOMATION POTENTIAL ANALYSIS:

    HIGH AUTOMATION POTENTIAL (70-95% automatable):
    - Data entry and database updates
    - Standard report generation and distribution
    - File organization and document management
    - Basic calculations and data processing
    - Routine email responses and notifications
    - Calendar scheduling and meeting coordination
    - Invoice processing and expense tracking
    - Compliance checking against standard criteria

    MEDIUM AUTOMATION POTENTIAL (40-70% automatable):
    - Semi-structured decision making
    - Customer inquiry routing and initial response
    - Quality assurance checks and validation
    - Performance monitoring and basic analysis
    - Content moderation and review
    - Inventory management and ordering
    - Basic research and information gathering

    LOW AUTOMATION POTENTIAL (10-40% automatable):
    - Complex problem-solving and analysis
    - Strategic planning and decision making
    - Creative content development
    - Relationship building and networking
    - Negotiation and conflict resolution
    - Team leadership and mentoring
    - Innovation and ideation activities

    For each automatable task, analyze:

    1. TIME SAVINGS POTENTIAL:
       - Current time spent (hours/week)
       - Potential time reduction (percentage)
       - Annual time savings (hours/year)

    2. IMPLEMENTATION ANALYSIS:
       - Technical complexity (Low/Medium/High)
       - Available solutions (Off-shelf/Custom/SaaS)
       - Integration requirements
       - Training needs

    3. COST-BENEFIT ANALYSIS:
       - Implementation costs (one-time)
       - Ongoing operational costs
       - Salary cost savings (annual)
       - ROI timeline (months to break-even)

    4. RECOMMENDED SOLUTIONS:
       - RPA tools (UiPath, Blue Prism, Automation Anywhere)
       - Workflow automation (Zapier, Microsoft Power Automate)
       - AI/ML solutions (chatbots, document processing)
       - SaaS platforms (CRM, ERP, HRM systems)
       - Custom development opportunities

    Return JSON array with this structure:
    [
      {
        "jdId": "${workCategorization.jdId}",
        "taskDescription": "specific task or responsibility",
        "automationPotential": "High|Medium|Low",
        "currentTimeSpent": number (hours per week),
        "potentialTimeSavings": number (percentage 0-100),
        "annualTimeSavings": number (hours per year),
        "implementationAnalysis": {
          "technicalComplexity": "Low|Medium|High",
          "availableSolutions": ["solution1", "solution2"],
          "estimatedCost": number (USD),
          "roiTimeline": number (months to break-even)
        },
        "recommendedTools": ["tool1", "tool2"],
        "riskFactors": ["risk1", "risk2"]
      }
    ]

    Focus on tasks with >20% transactional work content.
    Provide realistic time savings and cost estimates.
    Consider implementation complexity and organizational readiness.
    Only include opportunities with meaningful impact (>10 hours annual savings).
    `

    const response = await this.callGemini(prompt)
    const opportunities = this.parseResponse(response) as AutomationOpportunity[]
    
    // Validate and enhance the opportunities
    return opportunities.map(opp => {
      // Calculate annual time savings if not provided
      if (!opp.annualTimeSavings && opp.currentTimeSpent && opp.potentialTimeSavings) {
        opp.annualTimeSavings = Math.round(
          opp.currentTimeSpent * 52 * (opp.potentialTimeSavings / 100)
        )
      }
      
      // Ensure all required fields are present
      return {
        jdId: workCategorization.jdId,
        taskDescription: opp.taskDescription || 'Automation opportunity',
        automationPotential: opp.automationPotential || 'Medium',
        currentTimeSpent: opp.currentTimeSpent || 5,
        potentialTimeSavings: opp.potentialTimeSavings || 50,
        annualTimeSavings: opp.annualTimeSavings || 130,
        implementationAnalysis: {
          technicalComplexity: opp.implementationAnalysis?.technicalComplexity || 'Medium',
          availableSolutions: opp.implementationAnalysis?.availableSolutions || ['Workflow Automation'],
          estimatedCost: opp.implementationAnalysis?.estimatedCost || 5000,
          roiTimeline: opp.implementationAnalysis?.roiTimeline || 12
        },
        recommendedTools: opp.recommendedTools || ['Workflow Automation Platform'],
        riskFactors: opp.riskFactors || ['Change Management', 'User Adoption']
      }
    }).filter(opp => opp.annualTimeSavings >= 10) // Filter out low-impact opportunities
  }
}