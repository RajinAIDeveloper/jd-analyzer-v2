import { BaseAgent } from './base-agent'
import { WorkflowState, WorkCategorization } from '@/types'

export class WorkCategorizationAgent extends BaseAgent {
  async execute(state: WorkflowState): Promise<Partial<WorkflowState>> {
    const workCategorization: WorkCategorization[] = []
    
    // Process only validated JDs (not garbage)
    const validDocuments = state.documents.filter(
      (_, index) => !state.garbageJDs.includes(index)
    )
    
    for (const document of validDocuments) {
      try {
        const categorization = await this.categorizeWork(document)
        workCategorization.push(categorization)
      } catch (error) {
        console.error(`Error in work categorization for ${document.fileName}:`, error)
        
        // Create a placeholder categorization with default percentages
        const placeholderCategorization: WorkCategorization = {
          jdId: document.id,
          responsibilities: [],
          percentages: {
            transactional: 40,
            strategic: 40,
            creative: 20
          },
          originalPercentages: {
            transactional: 40,
            strategic: 40,
            creative: 20
          },
          userAdjustable: true,
          balanceAssessment: 'Unable to assess due to processing error',
          recommendations: ['Review document for proper work categorization']
        }
        
        workCategorization.push(placeholderCategorization)
      }
    }
    
    return { workCategorization }
  }

  private async categorizeWork(document: any): Promise<WorkCategorization> {
    const prompt = `
    Analyze all responsibilities and tasks in this job description. Categorize into three types:

    Job Description:
    Title: ${document.sections.jobTitle}
    Responsibilities: ${document.sections.responsibilities.join('; ')}
    Requirements: ${document.sections.requirements.join('; ')}
    Decisions: ${document.sections.decisions.join('; ')}
    Challenges: ${document.sections.challenges.join('; ')}

    WORK CATEGORIZATION:

    TRANSACTIONAL WORK (Typical Range: 20-50%):
    Characteristics:
    - Routine, repetitive operational tasks
    - Standard procedures and processes
    - Data entry, processing, and basic reporting
    - Administrative activities and documentation
    - Compliance and regulatory activities
    - Customer service (routine inquiries)
    
    Examples:
    - Processing invoices, expense reports
    - Data entry and database maintenance  
    - Standard report generation
    - Filing, documentation, record-keeping
    - Routine email responses and communications
    - Basic quality checks and reviews

    STRATEGIC WORK (Typical Range: 30-60%):
    Characteristics:
    - Planning, analysis, and decision-making
    - Policy development and implementation
    - Budget planning and resource allocation
    - Performance analysis and improvement
    - Stakeholder management and coordination
    - Project management and oversight
    
    Examples:
    - Strategic planning and goal setting
    - Budget preparation and financial analysis
    - Market research and competitive analysis
    - Process improvement initiatives
    - Team coordination and project management
    - Vendor evaluation and contract negotiation

    CREATIVE/INNOVATIVE WORK (Typical Range: 10-40%):
    Characteristics:
    - Problem-solving and innovation
    - Design and development activities
    - Research and experimentation
    - Creative content development
    - Process innovation and optimization
    - New solution development
    
    Examples:
    - Product design and development
    - Marketing campaign creation
    - Process innovation and optimization
    - Research and development activities
    - Creative problem-solving for unique challenges
    - Training program development

    ANALYSIS PROCESS:
    1. Extract all responsibilities and tasks from the JD
    2. Classify each responsibility into one of the three categories
    3. Estimate time allocation percentage for each category
    4. Ensure percentages total 100%
    5. Flag any concerning imbalances:
       - >70% Transactional: Potential for automation
       - >80% Strategic: May need operational support
       - >50% Creative: Ensure adequate creative time allocation

    Return JSON with this exact structure:
    {
      "jdId": "${document.id}",
      "responsibilities": [
        {
          "description": "responsibility description",
          "category": "Transactional|Strategic|Creative",
          "timePercentage": number
        }
      ],
      "percentages": {
        "transactional": number,
        "strategic": number,
        "creative": number
      },
      "originalPercentages": {
        "transactional": number,
        "strategic": number,
        "creative": number
      },
      "userAdjustable": true,
      "balanceAssessment": "assessment of work balance and potential issues",
      "recommendations": ["recommendation1", "recommendation2"]
    }

    For each job description:
    - Detailed breakdown of responsibilities by category
    - Percentage allocation (must sum to 100%)
    - Specific examples from the JD for each category
    - Balance assessment and recommendations
    - Suggested optimizations for work distribution
    `

    const response = await this.callGemini(prompt)
    const categorization = this.parseResponse(response) as WorkCategorization
    
    // Validate percentages sum to 100
    const total = categorization.percentages.transactional + 
                  categorization.percentages.strategic + 
                  categorization.percentages.creative
    
    if (Math.abs(total - 100) > 1) {
      // Normalize percentages to sum to 100
      const factor = 100 / total
      categorization.percentages.transactional = Math.round(categorization.percentages.transactional * factor)
      categorization.percentages.strategic = Math.round(categorization.percentages.strategic * factor)
      categorization.percentages.creative = 100 - categorization.percentages.transactional - categorization.percentages.strategic
    }
    
    // Set original percentages
    categorization.originalPercentages = { ...categorization.percentages }
    categorization.userAdjustable = true
    
    return categorization
  }
}