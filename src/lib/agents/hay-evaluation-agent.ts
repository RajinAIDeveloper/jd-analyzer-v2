import { BaseAgent } from './base-agent'
import { WorkflowState, HayAnalysis } from '@/types'

export class HayEvaluationAgent extends BaseAgent {
  private readonly haySteps = [100, 115, 132, 152, 175, 200, 230, 264, 304, 350, 400, 460, 528, 608, 700, 805, 920, 1056, 1216, 1400, 1610, 1840, 2100]

  async execute(state: WorkflowState): Promise<Partial<WorkflowState>> {
    const hayAnalysis: HayAnalysis[] = []
    
    // Process only validated JDs (not garbage)
    const validDocuments = state.documents.filter(
      (_, index) => !state.garbageJDs.includes(index)
    )
    
    for (const document of validDocuments) {
      try {
        const analysis = await this.evaluateWithHayMethod(document)
        hayAnalysis.push(analysis)
      } catch (error) {
        console.error(`Error in Hay evaluation for ${document.fileName}:`, error)
        
        // Create a placeholder analysis with zero scores
        const placeholderAnalysis: HayAnalysis = {
          jdId: document.id,
          knowHow: {
            technical: 100,
            managerial: 100,
            humanRelations: 100,
            total: 100,
            reasoning: 'Evaluation failed due to processing error'
          },
          problemSolving: {
            environment: 'Unknown',
            challenge: 'Unknown',
            points: 15,
            percentageOfKnowHow: 15,
            reasoning: 'Evaluation failed due to processing error'
          },
          accountability: {
            freedom: 'Unknown',
            impact: 'Unknown',
            magnitude: 'Unknown',
            points: 100,
            reasoning: 'Evaluation failed due to processing error'
          },
          profile: {
            classification: 'Level',
            stepDifference: 0,
            description: 'Unable to determine profile due to evaluation error'
          },
          totalHayPoints: 215,
          confidenceScore: 0
        }
        
        hayAnalysis.push(placeholderAnalysis)
      }
    }
    
    return { hayAnalysis }
  }

  private async evaluateWithHayMethod(document: any): Promise<HayAnalysis> {
    const prompt = `
    Evaluate this job using the Hay Method's three interconnected factors:

    Job Description:
    Title: ${document.sections.jobTitle}
    Department: ${document.sections.department}
    Responsibilities: ${document.sections.responsibilities.slice(0, 10).join('; ')}
    Requirements: ${document.sections.requirements.slice(0, 8).join('; ')}
    Interactions: ${document.sections.interactions.slice(0, 8).join('; ')}
    Decisions: ${document.sections.decisions.slice(0, 8).join('; ')}
    Challenges: ${document.sections.challenges.slice(0, 8).join('; ')}

    HAY METHOD EVALUATION:

    1. KNOW-HOW EVALUATION:
    Technical Knowledge Dimension:
    - Breadth: General vs. specialized knowledge required
    - Depth: Surface vs. expert-level understanding needed
    
    Managerial Skills Dimension:
    - Planning and organizing requirements
    - Directing and controlling resources
    - Coordinating across functions
    - Staff supervision complexity
    
    Human Relations Dimension:
    - Interpersonal skills complexity
    - Communication requirements
    - Influence and persuasion needs
    - Stakeholder management demands

    Use 15% step progression: ${this.haySteps.join(', ')}
    Score each dimension and calculate total Know-How points.

    2. PROBLEM SOLVING EVALUATION:
    Thinking Environment:
    - Routine: Clear procedures, minimal thinking required
    - Semi-routine: Some interpretation required
    - Standardized: Precedents exist, some analysis needed
    - Clearly defined: New situations, established criteria
    - Broadly defined: Complex problems, general guidance
    - Generally defined: Unprecedented situations

    Thinking Challenge:
    - Analytical: Breaking down problems systematically
    - Interpolative: Finding patterns and connections
    - Interpretive: Creating new approaches from existing concepts
    - Creative: Innovative solutions and original thinking

    Express Problem Solving as percentage of Know-How (typically 10-87%).
    Calculate Problem Solving points = Know-How × percentage.

    3. ACCOUNTABILITY EVALUATION:
    Freedom to Act:
    - Prescribed: Detailed instructions, close supervision
    - Controlled: Standardized practices, regular oversight
    - Standardized: Established procedures with some discretion
    - Generally regulated: Broad policies, significant freedom
    - Directed: General goals, high autonomy
    - Uncharted: Minimal guidance, strategic freedom

    Job Impact:
    - Remote: Indirect influence on results
    - Contributory: Shared impact with others
    - Shared: Joint responsibility for outcomes
    - Primary: Direct control over results

    Magnitude:
    - Budget size, revenue impact, resources controlled
    - Number of people affected
    - Geographic scope of influence
    - Strategic importance to organization

    Use 15% step progression for Accountability points.

    PROFILE CALCULATION:
    Compare Problem Solving (PS) and Accountability (AC) scores:
    - If AC > PS by 2+ steps: Strong A-profile (Action/Results oriented)
    - If AC > PS by 1 step: Moderate A-profile
    - If PS = AC: Level profile (Balanced)
    - If PS > AC by 1 step: Moderate P-profile
    - If PS > AC by 2+ steps: Strong P-profile (Problem-solving/Technical)

    Return JSON with this exact structure:
    {
      "jdId": "${document.id}",
      "knowHow": {
        "technical": number,
        "managerial": number,
        "humanRelations": number,
        "total": number,
        "reasoning": "detailed explanation of scoring rationale"
      },
      "problemSolving": {
        "environment": "routine|semi-routine|standardized|clearly defined|broadly defined|generally defined",
        "challenge": "analytical|interpolative|interpretive|creative",
        "points": number,
        "percentageOfKnowHow": number,
        "reasoning": "detailed explanation of scoring rationale"
      },
      "accountability": {
        "freedom": "prescribed|controlled|standardized|generally regulated|directed|uncharted",
        "impact": "remote|contributory|shared|primary",
        "magnitude": "small|medium|large",
        "points": number,
        "reasoning": "detailed explanation of scoring rationale"
      },
      "profile": {
        "classification": "A|P|Level",
        "stepDifference": number,
        "description": "explanation of profile classification"
      },
      "totalHayPoints": number,
      "confidenceScore": number
    }

    Provide detailed reasoning for each factor score.
    Total Hay Points = Know-How + Problem Solving + Accountability.
    Confidence score (0-1) based on clarity of job description and evaluation certainty.
    `

    const response = await this.callGemini(prompt)
    const analysis = this.parseResponse(response) as HayAnalysis
    
    // Validate and adjust scores to ensure they follow 15% step progression
    analysis.knowHow.total = this.adjustToHayStep(analysis.knowHow.total)
    analysis.problemSolving.points = Math.round(analysis.knowHow.total * (analysis.problemSolving.percentageOfKnowHow / 100))
    analysis.accountability.points = this.adjustToHayStep(analysis.accountability.points)
    analysis.totalHayPoints = analysis.knowHow.total + analysis.problemSolving.points + analysis.accountability.points
    
    return analysis
  }

  private adjustToHayStep(score: number): number {
    // Find the closest Hay step to the given score
    let closest = this.haySteps[0]
    let minDiff = Math.abs(score - closest)
    
    for (const step of this.haySteps) {
      const diff = Math.abs(score - step)
      if (diff < minDiff) {
        minDiff = diff
        closest = step
      }
    }
    
    return closest
  }
}