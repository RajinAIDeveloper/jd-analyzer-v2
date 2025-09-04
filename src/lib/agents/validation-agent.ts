import { BaseAgent } from './base-agent'
import { WorkflowState, ValidationResult, QualityMetrics } from '@/types'

export class ValidationAgent extends BaseAgent {
  async execute(state: WorkflowState): Promise<Partial<WorkflowState>> {
    const validationResults: ValidationResult[] = []
    
    for (const document of state.documents) {
      try {
        const result = await this.validateDocument(document)
        validationResults.push(result)
      } catch (error) {
        console.error(`Error validating ${document.fileName}:`, error)
        
        // Create a failed validation result
        const failedResult: ValidationResult = {
          jdId: document.id,
          overallScore: 0,
          breakdown: {
            jobIdentification: 0,
            keyResponsibilities: 0,
            interactions: 0,
            majorDecisions: 0,
            challenges: 0,
            skillsRequired: 0
          },
          missingElements: ['Validation failed due to processing error'],
          recommendations: ['Review document format and content quality'],
          qualityLevel: 'Poor',
          isGarbage: true
        }
        
        validationResults.push(failedResult)
      }
    }
    
    // Calculate quality metrics
    const qualityMetrics = this.calculateQualityMetrics(validationResults)
    
    // Identify garbage JDs
    const garbageJDs = validationResults
      .map((result, index) => ({ result, index }))
      .filter(({ result }) => result.overallScore < state.analysisConfig.qualityThreshold)
      .map(({ index }) => index)
    
    return {
      validationResults,
      garbageJDs,
      qualityMetrics
    }
  }

  private async validateDocument(document: any): Promise<ValidationResult> {
    const prompt = `
    Analyze this job description against mandatory criteria and score each section 0-100:

    Job Description Content:
    Title: ${document.sections.jobTitle}
    Department: ${document.sections.department}
    Reporting: ${document.sections.reportingLine}
    Responsibilities: ${document.sections.responsibilities.join('; ')}
    Requirements: ${document.sections.requirements.join('; ')}
    Interactions: ${document.sections.interactions.join('; ')}
    Decisions: ${document.sections.decisions.join('; ')}
    Challenges: ${document.sections.challenges.join('; ')}

    SCORING CRITERIA:

    1. Job Identification (0-15 pts):
       - Clear job title (3 pts)
       - Department/function specified (3 pts)
       - Location/work arrangement (2 pts)
       - Reporting relationships (4 pts)
       - Job level indication (3 pts)

    2. Key Responsibilities (0-25 pts):
       - 6-10 specific duties listed (10 pts)
       - Clear action verbs used (5 pts)
       - Measurable outcomes where possible (5 pts)
       - Logical organization/priority (5 pts)

    3. Interactions (0-20 pts):
       - Internal stakeholders identified (8 pts)
       - External relationships specified (7 pts)
       - Collaboration requirements clear (5 pts)

    4. Major Decisions (0-20 pts):
       - Decision-making authority specified (10 pts)
       - Types of decisions described (5 pts)
       - Decision impact scope defined (5 pts)

    5. Challenges (0-15 pts):
       - Key problems/obstacles identified (8 pts)
       - Challenge complexity appropriate to level (4 pts)
       - Problem-solving requirements clear (3 pts)

    6. Skills Required (0-5 pts):
       - Technical skills listed (3 pts)
       - Soft skills identified (2 pts)

    QUALITY CLASSIFICATION:
    - 90-100: Excellent JD (comprehensive, well-structured)
    - 70-89: Good JD (minor improvements needed)
    - 50-69: Needs Work (significant gaps, requires revision)
    - 0-49: Poor JD (major restructuring needed)

    Return JSON with this exact structure:
    {
      "jdId": "${document.id}",
      "overallScore": number,
      "breakdown": {
        "jobIdentification": number,
        "keyResponsibilities": number,
        "interactions": number,
        "majorDecisions": number,
        "challenges": number,
        "skillsRequired": number
      },
      "missingElements": ["element1", "element2"],
      "recommendations": ["recommendation1", "recommendation2"],
      "qualityLevel": "Excellent|Good|Needs Work|Poor",
      "isGarbage": boolean
    }

    Provide specific, actionable recommendations for improvement.
    Mark as "garbage" (isGarbage: true) if overall score is below 50.
    `

    const response = await this.callGemini(prompt)
    return this.parseResponse(response) as ValidationResult
  }

  private calculateQualityMetrics(results: ValidationResult[]): QualityMetrics {
    const scores = results.map(r => r.overallScore)
    const averageScore = scores.reduce((sum, score) => sum + score, 0) / scores.length
    
    const scoreDistribution = {
      'Excellent (90-100)': results.filter(r => r.overallScore >= 90).length,
      'Good (70-89)': results.filter(r => r.overallScore >= 70 && r.overallScore < 90).length,
      'Needs Work (50-69)': results.filter(r => r.overallScore >= 50 && r.overallScore < 70).length,
      'Poor (0-49)': results.filter(r => r.overallScore < 50).length
    }
    
    const totalGarbageJDs = results.filter(r => r.isGarbage).length
    const improvementPotential = results
      .filter(r => r.overallScore < 90)
      .reduce((sum, r) => sum + (90 - r.overallScore), 0)
    
    return {
      averageScore: Math.round(averageScore * 100) / 100,
      scoreDistribution,
      totalGarbageJDs,
      improvementPotential
    }
  }
}