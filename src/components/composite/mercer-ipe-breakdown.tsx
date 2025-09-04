"use client"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { MercerAnalysis } from '@/types'
import { 
  ChevronDown, 
  ChevronUp,
  Target,
  Brain,
  Lightbulb,
  MessageSquare,
  AlertTriangle,
  Award,
  BarChart3
} from 'lucide-react'

interface MercerIPEBreakdownProps {
  mercerAnalysis: MercerAnalysis
  jobTitle: string
}

export function MercerIPEBreakdown({ mercerAnalysis, jobTitle }: MercerIPEBreakdownProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const getJobLevelColor = (level: string) => {
    if (level.includes('Executive') || level.includes('C-Level')) return 'bg-purple-100 text-purple-800'
    if (level.includes('Director') || level.includes('Head')) return 'bg-blue-100 text-blue-800'
    if (level.includes('Senior') || level.includes('Lead')) return 'bg-green-100 text-green-800'
    if (level.includes('Mid') || level.includes('Manager')) return 'bg-yellow-100 text-yellow-800'
    return 'bg-gray-100 text-gray-800'
  }

  const getJobLevelDescription = (level: string, score: number) => {
    if (score >= 80) return 'Executive level position with strategic organizational impact'
    if (score >= 70) return 'Senior management role with significant departmental responsibility'
    if (score >= 60) return 'Management position with team leadership and operational oversight'
    if (score >= 50) return 'Professional role with specialized expertise and some supervisory duties'
    if (score >= 40) return 'Mid-level position with established competencies and growing responsibility'
    return 'Entry to associate level position focusing on skill development'
  }

  const factors = [
    {
      name: 'Impact',
      icon: Target,
      score: mercerAnalysis.factors.impact.score,
      weight: mercerAnalysis.factors.impact.weight,
      weightedScore: (mercerAnalysis.factors.impact.score * mercerAnalysis.factors.impact.weight / 100),
      reasoning: mercerAnalysis.factors.impact.reasoning,
      color: 'blue',
      description: 'Business influence and organizational effect'
    },
    {
      name: 'Knowledge', 
      icon: Brain,
      score: mercerAnalysis.factors.knowledge.score,
      weight: mercerAnalysis.factors.knowledge.weight,
      weightedScore: (mercerAnalysis.factors.knowledge.score * mercerAnalysis.factors.knowledge.weight / 100),
      reasoning: mercerAnalysis.factors.knowledge.reasoning,
      color: 'green',
      description: 'Technical expertise and specialization required'
    },
    {
      name: 'Innovation',
      icon: Lightbulb, 
      score: mercerAnalysis.factors.innovation.score,
      weight: mercerAnalysis.factors.innovation.weight,
      weightedScore: (mercerAnalysis.factors.innovation.score * mercerAnalysis.factors.innovation.weight / 100),
      reasoning: mercerAnalysis.factors.innovation.reasoning,
      color: 'purple',
      description: 'Problem-solving complexity and creative thinking'
    },
    {
      name: 'Communication',
      icon: MessageSquare,
      score: mercerAnalysis.factors.communication.score, 
      weight: mercerAnalysis.factors.communication.weight,
      weightedScore: (mercerAnalysis.factors.communication.score * mercerAnalysis.factors.communication.weight / 100),
      reasoning: mercerAnalysis.factors.communication.reasoning,
      color: 'orange',
      description: 'Stakeholder interaction and influence requirements'
    },
    {
      name: 'Risk',
      icon: AlertTriangle,
      score: mercerAnalysis.factors.risk.score,
      weight: mercerAnalysis.factors.risk.weight, 
      weightedScore: (mercerAnalysis.factors.risk.score * mercerAnalysis.factors.risk.weight / 100),
      reasoning: mercerAnalysis.factors.risk.reasoning,
      color: 'red',
      description: 'Decision consequences and working conditions'
    }
  ]

  const getColorClasses = (color: string) => {
    const colors = {
      blue: { bg: 'bg-blue-50', text: 'text-blue-900', icon: 'text-blue-500' },
      green: { bg: 'bg-green-50', text: 'text-green-900', icon: 'text-green-500' },
      purple: { bg: 'bg-purple-50', text: 'text-purple-900', icon: 'text-purple-500' },
      orange: { bg: 'bg-orange-50', text: 'text-orange-900', icon: 'text-orange-500' },
      red: { bg: 'bg-red-50', text: 'text-red-900', icon: 'text-red-500' }
    }
    return colors[color as keyof typeof colors] || colors.blue
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Mercer IPE Analysis
            </CardTitle>
            <CardDescription>
              Five-factor evaluation for {jobTitle}
            </CardDescription>
          </div>
          <div className="flex items-center gap-3">
            <Badge className={getJobLevelColor(mercerAnalysis.jobLevel)}>
              {mercerAnalysis.jobLevel}
            </Badge>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary">
                {mercerAnalysis.totalScore}/100
              </div>
              <div className="text-sm text-muted-foreground">IPE Score</div>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {/* Job Level Description */}
          <div className="p-3 bg-muted/50 rounded-lg">
            <p className="text-sm">
              <strong>Level Interpretation:</strong> {getJobLevelDescription(mercerAnalysis.jobLevel, mercerAnalysis.totalScore)}
            </p>
          </div>

          {/* Factor Overview Chart */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm">Weighted Factor Scores</h4>
            {factors.map((factor, index) => {
              const colorClasses = getColorClasses(factor.color)
              return (
                <div key={index} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <factor.icon className={`h-4 w-4 ${colorClasses.icon}`} />
                      <span>{factor.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {factor.weight}% weight
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">{factor.score}/10</span>
                      <span className="font-medium">
                        {factor.weightedScore.toFixed(1)} pts
                      </span>
                    </div>
                  </div>
                  <Progress 
                    value={(factor.weightedScore / (factor.weight / 10)) * 100} 
                    className="h-2" 
                  />
                </div>
              )
            })}
          </div>

          {/* Show/Hide Details Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full justify-center"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="h-4 w-4 mr-2" />
                Hide Detailed Analysis
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4 mr-2" />
                Show Detailed Analysis
              </>
            )}
          </Button>

          {/* Detailed Breakdown */}
          {isExpanded && (
            <div className="space-y-6 pt-4 border-t">
              
              {factors.map((factor, index) => {
                const colorClasses = getColorClasses(factor.color)
                return (
                  <div key={index} className="space-y-3">
                    <h4 className="font-semibold flex items-center gap-2">
                      <factor.icon className={`h-4 w-4 ${colorClasses.icon}`} />
                      {factor.name} Factor
                    </h4>
                    
                    <div className="ml-6 space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Raw Score:</span>
                          <div className="font-medium">{factor.score}/10</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Weight:</span>
                          <div className="font-medium">{factor.weight}%</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Weighted Points:</span>
                          <div className="font-medium">{factor.weightedScore.toFixed(1)}</div>
                        </div>
                      </div>
                      
                      <div className="text-xs text-muted-foreground">
                        {factor.description}
                      </div>
                      
                      <div className={`${colorClasses.bg} p-3 rounded`}>
                        <p className={`text-sm ${colorClasses.text}`}>
                          <strong>Analysis:</strong> {factor.reasoning}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}

              {/* Scoring Methodology */}
              <div className="bg-muted/30 p-4 rounded-lg">
                <h5 className="font-medium mb-3 flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  IPE Scoring Methodology
                </h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium mb-2">Calculation Formula:</p>
                    <ul className="space-y-1 text-xs text-muted-foreground">
                      <li>• Impact: {mercerAnalysis.factors.impact.score} × 5.7 = {(mercerAnalysis.factors.impact.score * 5.7).toFixed(1)}</li>
                      <li>• Knowledge: {mercerAnalysis.factors.knowledge.score} × 2.1 = {(mercerAnalysis.factors.knowledge.score * 2.1).toFixed(1)}</li>
                      <li>• Innovation: {mercerAnalysis.factors.innovation.score} × 1.0 = {(mercerAnalysis.factors.innovation.score * 1.0).toFixed(1)}</li>
                      <li>• Communication: {mercerAnalysis.factors.communication.score} × 0.9 = {(mercerAnalysis.factors.communication.score * 0.9).toFixed(1)}</li>
                      <li>• Risk: {mercerAnalysis.factors.risk.score} × 0.3 = {(mercerAnalysis.factors.risk.score * 0.3).toFixed(1)}</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-medium mb-2">Level Thresholds:</p>
                    <ul className="space-y-1 text-xs text-muted-foreground">
                      <li>• 80-100: Executive/C-Level</li>
                      <li>• 70-79: Director/Head</li>
                      <li>• 60-69: Senior/Lead</li>
                      <li>• 50-59: Mid-Level</li>
                      <li>• 40-49: Associate</li>
                      <li>• 30-39: Entry-Level</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Consistency Check */}
              {mercerAnalysis.consistencyCheck && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h5 className="font-medium mb-2 text-blue-900">Consistency Analysis</h5>
                  <div className="text-sm text-blue-800 space-y-1">
                    <p>• Cross-factor correlation: {Math.round(mercerAnalysis.consistencyCheck.correlation * 100)}%</p>
                    <p>• Level alignment confidence: {Math.round(mercerAnalysis.consistencyCheck.levelAlignment * 100)}%</p>
                    {mercerAnalysis.consistencyCheck.notes && (
                      <p>• Notes: {mercerAnalysis.consistencyCheck.notes}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Confidence Score */}
              <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                <span>Analysis Confidence</span>
                <span className="font-medium">
                  {Math.round((mercerAnalysis.confidenceScore || 0.86) * 100)}%
                </span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}