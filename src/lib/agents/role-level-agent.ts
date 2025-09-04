import { BaseAgent } from './base-agent'
import { WorkflowState, RoleLevel } from '@/types'

export class RoleLevelAgent extends BaseAgent {
  async execute(state: WorkflowState): Promise<Partial<WorkflowState>> {
    const roleLevels: RoleLevel[] = []
    
    // Process only validated JDs (not garbage)
    const validDocuments = state.documents.filter(
      (_, index) => !state.garbageJDs.includes(index)
    )
    
    for (const document of validDocuments) {
      try {
        const roleLevel = await this.classifyRoleLevel(document, state)
        roleLevels.push(roleLevel)
      } catch (error) {
        console.error(`Error in role level classification for ${document.fileName}:`, error)
        
        // Create a placeholder role level
        const placeholderRoleLevel: RoleLevel = {
          jdId: document.id,
          level: 'Mid-Level',
          experienceYears: '2-5',
          managementLevel: false,
          budgetResponsibility: false,
          teamSize: 0,
          reasoning: 'Classification failed due to processing error',
          confidenceScore: 0
        }
        
        roleLevels.push(placeholderRoleLevel)
      }
    }
    
    return { roleLevels }
  }

  private async classifyRoleLevel(document: any, state: WorkflowState): Promise<RoleLevel> {
    // Get related analyses for context
    const hayAnalysis = state.hayAnalysis?.find(h => h.jdId === document.id)
    const mercerAnalysis = state.mercerAnalysis?.find(m => m.jdId === document.id)
    
    const prompt = `
    Classify this role into appropriate experience and responsibility levels:

    Job Description:
    Title: ${document.sections.jobTitle}
    Department: ${document.sections.department}
    Reporting: ${document.sections.reportingLine}
    Responsibilities: ${document.sections.responsibilities.slice(0, 10).join('; ')}
    Requirements: ${document.sections.requirements.slice(0, 8).join('; ')}
    Interactions: ${document.sections.interactions.slice(0, 8).join('; ')}
    Decisions: ${document.sections.decisions.slice(0, 8).join('; ')}

    ${hayAnalysis ? `Hay Analysis: Total Points: ${hayAnalysis.totalHayPoints}, Profile: ${hayAnalysis.profile.classification}` : ''}
    ${mercerAnalysis ? `Mercer Analysis: Total Score: ${mercerAnalysis.totalScore}, Level: ${mercerAnalysis.jobLevel}` : ''}

    CLASSIFICATION CRITERIA:

    Entry-Level/Junior (0-2 years experience):
    Characteristics:
    - Learning-focused role with structured supervision
    - Basic responsibilities with clear guidance
    - Limited decision-making authority
    - Standard procedures and processes
    - Individual contributor focus
    
    Typical roles: Junior Analyst, Marketing Coordinator, Associate Developer, Customer Service Representative

    Mid-Level/Associate (2-5 years experience):  
    Characteristics:
    - Independent work with periodic supervision
    - Moderate complexity responsibilities
    - Some decision-making within defined scope
    - Project ownership and coordination
    - Cross-functional collaboration
    
    Typical roles: Business Analyst, Project Coordinator, Senior Associate, Account Manager

    Senior-Level/Experienced (5-10 years experience):
    Characteristics:
    - Expert-level work with minimal supervision
    - Complex problem-solving and analysis
    - Significant decision-making authority
    - Mentoring and knowledge sharing
    - Strategic contribution to team goals
    
    Typical roles: Senior Developer, Lead Analyst, Principal Consultant, Senior Manager

    Lead/Manager/Team Lead (3+ years management experience):
    Characteristics:
    - People management and team leadership
    - Resource allocation and budget responsibility
    - Performance management and development
    - Cross-functional coordination and influence
    - Team goal setting and achievement
    
    Typical roles: Team Lead, Project Manager, Department Manager, Program Manager

    Director/Head/Department Lead (5+ years senior management):
    Characteristics:
    - Strategic leadership and vision setting
    - Large team or department oversight
    - Significant budget and resource responsibility
    - Organizational impact and influence
    - Cross-departmental collaboration and leadership
    
    Typical roles: Director of Engineering, Head of Marketing, VP Operations, Department Head

    Executive/C-Level (10+ years executive experience):
    Characteristics:
    - Organizational leadership and strategic vision
    - Company-wide impact and decision-making
    - Board interaction and stakeholder management  
    - Ultimate accountability for major business results
    - Industry leadership and external representation
    
    Typical roles: CEO, CTO, CFO, COO, VP, President

    CLASSIFICATION FACTORS:
    Evaluate based on:
    1. Scope of responsibility and decision-making authority
    2. Team size and management requirements
    3. Budget/resource responsibility
    4. Complexity of problems solved
    5. Required experience and expertise
    6. Organizational impact and influence
    7. Stakeholder interaction level

    Return JSON with this exact structure:
    {
      "jdId": "${document.id}",
      "level": "Entry-Level|Mid-Level|Senior-Level|Lead/Manager|Director/Head|Executive/C-Level",
      "experienceYears": "experience range (e.g., '2-5 years')",
      "managementLevel": boolean,
      "budgetResponsibility": boolean,
      "teamSize": number,
      "reasoning": "detailed rationale for classification",
      "confidenceScore": number (0-1)
    }

    Provide detailed rationale for the classification.
    Consider consistency with Hay/Mercer analyses if available.
    `

    const response = await this.callGemini(prompt)
    return this.parseResponse(response) as RoleLevel
  }
}