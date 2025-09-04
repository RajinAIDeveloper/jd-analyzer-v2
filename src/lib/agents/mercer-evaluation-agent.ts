import { BaseAgent } from './base-agent'
import { WorkflowState, MercerAnalysis } from '@/types'

export class MercerEvaluationAgent extends BaseAgent {
  private readonly factorWeights = {
    impact: 0.57,
    knowledge: 0.21,
    innovation: 0.10,
    communication: 0.09,
    risk: 0.03
  }

  private readonly jobLevels = [
    { min: 85, max: 100, level: 'Executive/C-Level' },
    { min: 75, max: 84, level: 'Director/VP Level' },
    { min: 65, max: 74, level: 'Senior Manager/Head' },
    { min: 55, max: 64, level: 'Manager/Lead' },
    { min: 45, max: 54, level: 'Senior Professional/Specialist' },
    { min: 35, max: 44, level: 'Mid-Level Professional' },
    { min: 25, max: 34, level: 'Associate/Intermediate' },
    { min: 15, max: 24, level: 'Junior/Entry-Level' }
  ]

  async execute(state: WorkflowState): Promise<Partial<WorkflowState>> {
    const mercerAnalysis: MercerAnalysis[] = []
    
    // Process only validated JDs (not garbage)
    const validDocuments = state.documents.filter(
      (_, index) => !state.garbageJDs.includes(index)
    )
    
    for (const document of validDocuments) {
      try {
        const analysis = await this.evaluateWithMercerIPE(document)
        mercerAnalysis.push(analysis)
      } catch (error) {
        console.error(`Error in Mercer evaluation for ${document.fileName}:`, error)
        
        // Create a placeholder analysis
        const placeholderAnalysis: MercerAnalysis = {
          jdId: document.id,
          factors: {
            impact: { score: 3, reasoning: 'Evaluation failed', weight: this.factorWeights.impact },
            knowledge: { score: 3, reasoning: 'Evaluation failed', weight: this.factorWeights.knowledge },
            innovation: { score: 3, reasoning: 'Evaluation failed', weight: this.factorWeights.innovation },
            communication: { score: 3, reasoning: 'Evaluation failed', weight: this.factorWeights.communication },
            risk: { score: 3, reasoning: 'Evaluation failed', weight: this.factorWeights.risk }
          },
          totalScore: 30,
          jobLevel: 'Associate/Intermediate',
          confidenceScore: 0
        }
        
        mercerAnalysis.push(placeholderAnalysis)
      }
    }
    
    return { mercerAnalysis }
  }

  private async evaluateWithMercerIPE(document: any): Promise<MercerAnalysis> {
    const prompt = `
    Evaluate this job using Mercer IPE's five weighted factors:

    Job Description:
    Title: ${document.sections.jobTitle}
    Department: ${document.sections.department}
    Responsibilities: ${document.sections.responsibilities.slice(0, 10).join('; ')}
    Requirements: ${document.sections.requirements.slice(0, 8).join('; ')}
    Interactions: ${document.sections.interactions.slice(0, 8).join('; ')}
    Decisions: ${document.sections.decisions.slice(0, 8).join('; ')}
    Challenges: ${document.sections.challenges.slice(0, 8).join('; ')}

    MERCER IPE EVALUATION:

    1. IMPACT (Weight: 57% - Highest Importance)
    Assess depth and breadth of organizational influence:
    - Business Results Impact: Direct effect on company performance
    - Resource Responsibility: Budget, assets, people managed
    - Decision Consequences: Financial and strategic impact
    - Organizational Reach: Department, division, or company-wide effect
    - External Impact: Customer, market, or industry influence
    
    Rate 1-10:
    1-2: Individual contributor, minimal business impact
    3-4: Team-level impact, limited resource responsibility
    5-6: Department-level impact, moderate resource management
    7-8: Division-level impact, significant resource/budget responsibility
    9-10: Enterprise-level impact, major strategic influence

    2. KNOWLEDGE (Weight: 21%)
    Technical and professional expertise required:
    - Educational Requirements: Degree level, specialized training
    - Professional Experience: Years and depth of experience
    - Technical Competency: Specialized skills and expertise
    - Certification Requirements: Professional credentials needed
    - People Management: Team leadership and development skills
    - Cross-functional Knowledge: Breadth of organizational understanding
    
    Rate 1-10 based on expertise depth and breadth requirements.

    3. INNOVATION (Weight: 10%)
    Problem-solving and creative thinking demands:
    - Problem Complexity: Routine to highly complex challenges
    - Creative Requirements: Standard solutions vs. innovative approaches
    - Analytical Thinking: Data analysis and interpretation needs
    - Design/Development: Creating new processes, products, or strategies
    - Research Requirements: Investigation and discovery activities
    - Change Management: Leading transformation initiatives
    
    Rate 1-10 based on innovation and creativity requirements.

    4. COMMUNICATION (Weight: 9%)
    Interaction and influence requirements:
    - Stakeholder Complexity: Number and seniority of contacts
    - Internal Relationships: Cross-functional collaboration needs
    - External Relationships: Customer, vendor, partner interactions
    - Presentation Requirements: Formal presentation frequency/complexity
    - Written Communication: Documentation, reporting, correspondence
    - Influence/Persuasion: Ability to gain buy-in and drive action
    
    Rate 1-10 based on communication complexity and influence needs.

    5. RISK (Weight: 3%)
    Exposure to various types of risk:
    - Decision Risk: Consequences of poor decisions
    - Financial Risk: Potential for financial loss
    - Safety Risk: Physical or environmental hazards
    - Reputation Risk: Impact on organizational reputation
    - Legal/Compliance Risk: Regulatory and legal exposure
    - Operational Risk: Business continuity and operational stability
    
    Rate 1-10 based on overall risk exposure and consequences.

    WEIGHTED SCORING CALCULATION:
    Total Score = (Impact × 5.7) + (Knowledge × 2.1) + (Innovation × 1.0) + (Communication × 0.9) + (Risk × 0.3)
    Maximum Possible: 100 points

    JOB LEVEL CLASSIFICATION:
    85-100: Executive/C-Level (Strategic leadership, enterprise impact)
    75-84: Director/VP Level (Divisional leadership, major responsibility)
    65-74: Senior Manager/Head (Department leadership, significant impact)
    55-64: Manager/Lead (Team leadership, moderate impact)
    45-54: Senior Professional/Specialist (Expert-level, individual contributor)
    35-44: Mid-Level Professional (Experienced, some specialization)
    25-34: Associate/Intermediate (Developing skills, guided work)
    15-24: Junior/Entry-Level (Learning role, close supervision)

    Return JSON with this exact structure:
    {
      "jdId": "${document.id}",
      "factors": {
        "impact": {
          "score": number (1-10),
          "reasoning": "detailed explanation of scoring rationale",
          "weight": ${this.factorWeights.impact}
        },
        "knowledge": {
          "score": number (1-10),
          "reasoning": "detailed explanation of scoring rationale",
          "weight": ${this.factorWeights.knowledge}
        },
        "innovation": {
          "score": number (1-10),
          "reasoning": "detailed explanation of scoring rationale",
          "weight": ${this.factorWeights.innovation}
        },
        "communication": {
          "score": number (1-10),
          "reasoning": "detailed explanation of scoring rationale",
          "weight": ${this.factorWeights.communication}
        },
        "risk": {
          "score": number (1-10),
          "reasoning": "detailed explanation of scoring rationale",
          "weight": ${this.factorWeights.risk}
        }
      },
      "totalScore": number,
      "jobLevel": "job level classification",
      "confidenceScore": number (0-1)
    }

    Provide detailed scoring justification for each factor.
    Calculate total score using weighted formula.
    Confidence score (0-1) based on clarity of job description and evaluation certainty.
    `

    const response = await this.callGemini(prompt)
    const analysis = this.parseResponse(response) as MercerAnalysis
    
    // Validate and calculate total score
    analysis.totalScore = this.calculateWeightedScore(analysis.factors)
    analysis.jobLevel = this.determineJobLevel(analysis.totalScore)
    
    return analysis
  }

  private calculateWeightedScore(factors: any): number {
    const score = (
      (factors.impact.score * this.factorWeights.impact * 10) +
      (factors.knowledge.score * this.factorWeights.knowledge * 10) +
      (factors.innovation.score * this.factorWeights.innovation * 10) +
      (factors.communication.score * this.factorWeights.communication * 10) +
      (factors.risk.score * this.factorWeights.risk * 10)
    )
    
    return Math.round(score * 100) / 100
  }

  private determineJobLevel(totalScore: number): string {
    for (const level of this.jobLevels) {
      if (totalScore >= level.min && totalScore <= level.max) {
        return level.level
      }
    }
    
    // Fallback for edge cases
    if (totalScore > 100) return 'Executive/C-Level'
    if (totalScore < 15) return 'Junior/Entry-Level'
    
    return 'Mid-Level Professional'
  }
}