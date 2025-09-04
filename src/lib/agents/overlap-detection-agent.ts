import { BaseAgent } from './base-agent'
import { WorkflowState, OverlapAnalysis } from '@/types'

export class OverlapDetectionAgent extends BaseAgent {
  async execute(state: WorkflowState): Promise<Partial<WorkflowState>> {
    const overlapAnalysis: OverlapAnalysis[] = []
    
    // Process only validated JDs (not garbage)
    const validDocuments = state.documents.filter(
      (_, index) => !state.garbageJDs.includes(index)
    )
    
    try {
      // Compare each pair of documents for overlap
      for (let i = 0; i < validDocuments.length; i++) {
        for (let j = i + 1; j < validDocuments.length; j++) {
          const overlap = await this.analyzeOverlap(
            validDocuments[i], 
            validDocuments[j],
            state
          )
          
          if (overlap.overlapScore >= 30) { // Only include meaningful overlaps
            overlapAnalysis.push(overlap)
          }
        }
      }
      
      // Sort by overlap score (highest first)
      overlapAnalysis.sort((a, b) => b.overlapScore - a.overlapScore)
      
    } catch (error) {
      console.error('Error in overlap detection:', error)
    }
    
    return { overlapAnalysis }
  }

  private async analyzeOverlap(doc1: any, doc2: any, state: WorkflowState): Promise<OverlapAnalysis> {
    const prompt = `
    Analyze role similarities and overlaps between these two job descriptions:

    JOB DESCRIPTION 1:
    Title: ${doc1.sections.jobTitle}
    Department: ${doc1.sections.department}
    Responsibilities: ${doc1.sections.responsibilities.slice(0, 8).join('; ')}
    Requirements: ${doc1.sections.requirements.slice(0, 6).join('; ')}
    Interactions: ${doc1.sections.interactions.slice(0, 6).join('; ')}
    Decisions: ${doc1.sections.decisions.slice(0, 6).join('; ')}

    JOB DESCRIPTION 2:
    Title: ${doc2.sections.jobTitle}
    Department: ${doc2.sections.department}
    Responsibilities: ${doc2.sections.responsibilities.slice(0, 8).join('; ')}
    Requirements: ${doc2.sections.requirements.slice(0, 6).join('; ')}
    Interactions: ${doc2.sections.interactions.slice(0, 6).join('; ')}
    Decisions: ${doc2.sections.decisions.slice(0, 6).join('; ')}

    SIMILARITY ANALYSIS CRITERIA:

    1. Responsibilities Overlap (40% weight):
       - Common tasks and duties
       - Shared deliverables and outcomes
       - Similar work processes

    2. Skills Requirements (25% weight):
       - Technical skill overlap
       - Educational background similarity
       - Experience requirements alignment

    3. Decision-Making Scope (20% weight):
       - Similar decision authority levels
       - Comparable decision complexity
       - Overlapping decision domains

    4. Stakeholder Interactions (15% weight):
       - Common internal contacts
       - Similar external relationships
       - Shared collaboration patterns

    SIMILARITY SCORING:
    For each criteria, calculate percentage similarity (0-100%):
    - 80-100%: Extremely similar - Strong merge candidate
    - 70-79%: Very similar - Consider consolidation
    - 50-69%: Moderately similar - Review for efficiency
    - 30-49%: Some overlap - Monitor for optimization
    - 0-29%: Distinct roles - Maintain separation

    Calculate weighted overall similarity score.

    MERGE ANALYSIS:
    For high-similarity pairs (>50%), analyze:
    - Potential efficiency gains
    - Cost savings estimation
    - Skills gap analysis
    - Implementation complexity
    - Risk assessment

    Return JSON with this exact structure:
    {
      "jdId1": "${doc1.id}",
      "jdId2": "${doc2.id}",
      "overlapScore": number (0-100),
      "similarityBreakdown": {
        "responsibilities": number (0-100),
        "skills": number (0-100),
        "decisionMaking": number (0-100),
        "stakeholders": number (0-100)
      },
      "mergeRecommendation": "Strong|Consider|Review|No",
      "potentialSavings": {
        "annualSalary": number,
        "overheadCosts": number,
        "totalSavings": number
      },
      "implementationComplexity": "Low|Medium|High",
      "riskAssessment": "detailed risk analysis"
    }

    Calculate overall overlap score using weighted criteria.
    Provide realistic cost savings estimates.
    Assess implementation complexity and risks.
    `

    const response = await this.callGemini(prompt)
    const analysis = this.parseResponse(response) as OverlapAnalysis
    
    // Validate and calculate weighted overlap score
    const weights = { responsibilities: 0.4, skills: 0.25, decisionMaking: 0.2, stakeholders: 0.15 }
    
    analysis.overlapScore = Math.round(
      (analysis.similarityBreakdown.responsibilities * weights.responsibilities) +
      (analysis.similarityBreakdown.skills * weights.skills) +
      (analysis.similarityBreakdown.decisionMaking * weights.decisionMaking) +
      (analysis.similarityBreakdown.stakeholders * weights.stakeholders)
    )
    
    // Determine merge recommendation based on overlap score
    if (analysis.overlapScore >= 80) {
      analysis.mergeRecommendation = 'Strong'
    } else if (analysis.overlapScore >= 70) {
      analysis.mergeRecommendation = 'Consider'
    } else if (analysis.overlapScore >= 50) {
      analysis.mergeRecommendation = 'Review'
    } else {
      analysis.mergeRecommendation = 'No'
    }
    
    return analysis
  }
}