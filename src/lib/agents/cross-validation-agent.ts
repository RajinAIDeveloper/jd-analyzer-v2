import { BaseAgent } from './base-agent'
import { WorkflowState, CrossValidationResult, Inconsistency } from '@/types'

export class CrossValidationAgent extends BaseAgent {
  async execute(state: WorkflowState): Promise<Partial<WorkflowState>> {
    try {
      const crossValidation = await this.performCrossValidation(state)
      return { crossValidation }
    } catch (error) {
      console.error('Error in cross-validation:', error)
      
      // Return a default cross-validation result
      const defaultResult: CrossValidationResult = {
        hayMercerCorrelation: 0.5,
        levelConsistency: 0.5,
        orgStructureValidity: 0.5,
        workBalanceScore: 0.5,
        overallConfidence: 0.5,
        inconsistencies: [{
          type: 'Processing Error',
          description: 'Cross-validation failed due to processing error',
          severity: 'High',
          affectedJDs: [],
          recommendation: 'Review input data and retry analysis'
        }],
        recommendations: ['Review analysis results manually due to cross-validation error']
      }
      
      return { crossValidation: defaultResult }
    }
  }

  private async performCrossValidation(state: WorkflowState): Promise<CrossValidationResult> {
    const inconsistencies: Inconsistency[] = []
    const validationMetrics = {
      hayMercerCorrelation: 0,
      levelConsistency: 0,
      orgStructureValidity: 0,
      workBalanceScore: 0
    }

    // 1. Validate Hay vs Mercer consistency
    if (state.hayAnalysis && state.mercerAnalysis) {
      validationMetrics.hayMercerCorrelation = this.validateHayMercerConsistency(
        state.hayAnalysis, 
        state.mercerAnalysis, 
        inconsistencies
      )
    }

    // 2. Validate role levels against evaluation scores
    if (state.roleLevels && (state.hayAnalysis || state.mercerAnalysis)) {
      validationMetrics.levelConsistency = this.validateLevelConsistency(
        state.roleLevels,
        state.hayAnalysis,
        state.mercerAnalysis,
        inconsistencies
      )
    }

    // 3. Validate work categorization balance
    if (state.workCategorization) {
      validationMetrics.workBalanceScore = this.validateWorkBalance(
        state.workCategorization,
        inconsistencies
      )
    }

    // 4. Overall structure validity (placeholder)
    validationMetrics.orgStructureValidity = 0.8 // Default good score

    // Calculate overall confidence
    const overallConfidence = Object.values(validationMetrics)
      .reduce((sum, score) => sum + score, 0) / Object.keys(validationMetrics).length

    // Generate recommendations
    const recommendations = this.generateValidationRecommendations(inconsistencies)

    return {
      hayMercerCorrelation: validationMetrics.hayMercerCorrelation,
      levelConsistency: validationMetrics.levelConsistency,
      orgStructureValidity: validationMetrics.orgStructureValidity,
      workBalanceScore: validationMetrics.workBalanceScore,
      overallConfidence: Math.round(overallConfidence * 100) / 100,
      inconsistencies,
      recommendations
    }
  }

  private validateHayMercerConsistency(
    hayAnalyses: any[], 
    mercerAnalyses: any[], 
    inconsistencies: Inconsistency[]
  ): number {
    let correlationScore = 0
    let totalComparisons = 0

    for (const hayAnalysis of hayAnalyses) {
      const mercerAnalysis = mercerAnalyses.find(m => m.jdId === hayAnalysis.jdId)
      if (!mercerAnalysis) continue

      totalComparisons++

      // Compare relative rankings
      const hayLevel = this.getHayLevelFromPoints(hayAnalysis.totalHayPoints)
      const mercerLevel = mercerAnalysis.jobLevel

      const consistency = this.compareLevels(hayLevel, mercerLevel)
      correlationScore += consistency

      if (consistency < 0.7) {
        inconsistencies.push({
          type: 'Hay-Mercer Inconsistency',
          description: `Hay evaluation (${hayLevel}) differs significantly from Mercer evaluation (${mercerLevel})`,
          severity: consistency < 0.5 ? 'High' : 'Medium',
          affectedJDs: [hayAnalysis.jdId],
          recommendation: 'Review job description complexity and organizational context'
        })
      }
    }

    return totalComparisons > 0 ? correlationScore / totalComparisons : 0.5
  }

  private validateLevelConsistency(
    roleLevels: any[],
    hayAnalyses?: any[],
    mercerAnalyses?: any[],
    inconsistencies?: Inconsistency[]
  ): number {
    let consistencyScore = 0
    let totalComparisons = 0

    for (const roleLevel of roleLevels) {
      const hayAnalysis = hayAnalyses?.find(h => h.jdId === roleLevel.jdId)
      const mercerAnalysis = mercerAnalyses?.find(m => m.jdId === roleLevel.jdId)

      if (hayAnalysis) {
        totalComparisons++
        const hayLevel = this.getHayLevelFromPoints(hayAnalysis.totalHayPoints)
        const consistency = this.compareLevels(roleLevel.level, hayLevel)
        consistencyScore += consistency

        if (consistency < 0.7 && inconsistencies) {
          inconsistencies.push({
            type: 'Role Level Inconsistency',
            description: `Role level classification (${roleLevel.level}) inconsistent with Hay evaluation (${hayLevel})`,
            severity: consistency < 0.5 ? 'High' : 'Medium',
            affectedJDs: [roleLevel.jdId],
            recommendation: 'Review role complexity and organizational positioning'
          })
        }
      }

      if (mercerAnalysis) {
        totalComparisons++
        const consistency = this.compareLevels(roleLevel.level, mercerAnalysis.jobLevel)
        consistencyScore += consistency
      }
    }

    return totalComparisons > 0 ? consistencyScore / totalComparisons : 0.5
  }

  private validateWorkBalance(workCategorizations: any[], inconsistencies: Inconsistency[]): number {
    let balanceScore = 0
    let totalJDs = workCategorizations.length

    for (const categorization of workCategorizations) {
      const { transactional, strategic, creative } = categorization.percentages
      
      // Check for concerning imbalances
      let jdBalanceScore = 1.0
      
      if (transactional > 80) {
        jdBalanceScore -= 0.3
        inconsistencies.push({
          type: 'Work Balance Issue',
          description: `High transactional work percentage (${transactional}%) - potential for automation`,
          severity: 'Medium',
          affectedJDs: [categorization.jdId],
          recommendation: 'Consider automation opportunities for routine tasks'
        })
      }
      
      if (strategic < 20) {
        jdBalanceScore -= 0.2
        inconsistencies.push({
          type: 'Work Balance Issue',
          description: `Low strategic work percentage (${strategic}%) - may limit growth`,
          severity: 'Medium',
          affectedJDs: [categorization.jdId],
          recommendation: 'Consider adding more strategic responsibilities'
        })
      }

      if (creative > 60) {
        jdBalanceScore -= 0.2
        inconsistencies.push({
          type: 'Work Balance Issue',
          description: `Very high creative work percentage (${creative}%) - may need support`,
          severity: 'Low',
          affectedJDs: [categorization.jdId],
          recommendation: 'Ensure adequate time and resources for creative work'
        })
      }

      balanceScore += Math.max(0, jdBalanceScore)
    }

    return totalJDs > 0 ? balanceScore / totalJDs : 0.5
  }

  private getHayLevelFromPoints(hayPoints: number): string {
    if (hayPoints >= 1500) return 'Executive/C-Level'
    if (hayPoints >= 1000) return 'Director/Head'
    if (hayPoints >= 700) return 'Lead/Manager'
    if (hayPoints >= 500) return 'Senior-Level'
    if (hayPoints >= 300) return 'Mid-Level'
    return 'Entry-Level'
  }

  private compareLevels(level1: string, level2: string): number {
    const levelHierarchy = [
      'Entry-Level',
      'Mid-Level',
      'Senior-Level',
      'Lead/Manager',
      'Director/Head',
      'Executive/C-Level'
    ]

    // Map Mercer levels to standard levels
    const mercerLevelMap: Record<string, string> = {
      'Junior/Entry-Level': 'Entry-Level',
      'Associate/Intermediate': 'Mid-Level',
      'Mid-Level Professional': 'Mid-Level',
      'Senior Professional/Specialist': 'Senior-Level',
      'Manager/Lead': 'Lead/Manager',
      'Senior Manager/Head': 'Director/Head',
      'Director/VP Level': 'Director/Head',
      'Executive/C-Level': 'Executive/C-Level'
    }

    const normalizedLevel1 = mercerLevelMap[level1] || level1
    const normalizedLevel2 = mercerLevelMap[level2] || level2

    const index1 = levelHierarchy.indexOf(normalizedLevel1)
    const index2 = levelHierarchy.indexOf(normalizedLevel2)

    if (index1 === -1 || index2 === -1) return 0.5 // Unknown levels

    const difference = Math.abs(index1 - index2)
    
    // Perfect match
    if (difference === 0) return 1.0
    // One level difference
    if (difference === 1) return 0.8
    // Two level difference
    if (difference === 2) return 0.6
    // Three or more levels difference
    return 0.4
  }

  private generateValidationRecommendations(inconsistencies: Inconsistency[]): string[] {
    const recommendations: string[] = []
    
    const highSeverityCount = inconsistencies.filter(i => i.severity === 'High').length
    const mediumSeverityCount = inconsistencies.filter(i => i.severity === 'Medium').length
    
    if (highSeverityCount > 0) {
      recommendations.push(`Address ${highSeverityCount} high-severity inconsistencies before proceeding`)
    }
    
    if (mediumSeverityCount > 2) {
      recommendations.push('Review job descriptions for clarity and completeness')
    }
    
    if (inconsistencies.some(i => i.type === 'Hay-Mercer Inconsistency')) {
      recommendations.push('Consider organizational context when evaluating framework differences')
    }
    
    if (inconsistencies.some(i => i.type === 'Work Balance Issue')) {
      recommendations.push('Review work distribution and consider optimization opportunities')
    }
    
    if (recommendations.length === 0) {
      recommendations.push('Analysis shows good consistency across evaluation frameworks')
    }
    
    return recommendations
  }
}