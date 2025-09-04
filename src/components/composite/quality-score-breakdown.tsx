"use client"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { ValidationResult } from '@/types'
import { 
  ChevronDown, 
  ChevronUp, 
  CheckCircle, 
  AlertCircle, 
  XCircle,
  Info,
  Star
} from 'lucide-react'

interface QualityScoreBreakdownProps {
  validation: ValidationResult
  jobTitle: string
}

export function QualityScoreBreakdown({ validation, jobTitle }: QualityScoreBreakdownProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-green-600'
    if (score >= 70) return 'text-blue-600' 
    if (score >= 50) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreIcon = (score: number) => {
    if (score >= 85) return <CheckCircle className="h-4 w-4 text-green-500" />
    if (score >= 70) return <Info className="h-4 w-4 text-blue-500" />
    if (score >= 50) return <AlertCircle className="h-4 w-4 text-yellow-500" />
    return <XCircle className="h-4 w-4 text-red-500" />
  }

  const getQualityLevelBadge = (level: string) => {
    const colors = {
      'Excellent': 'bg-green-100 text-green-800',
      'Good': 'bg-blue-100 text-blue-800', 
      'Needs Work': 'bg-yellow-100 text-yellow-800',
      'Poor': 'bg-red-100 text-red-800'
    }
    return colors[level as keyof typeof colors] || colors['Poor']
  }

  const breakdownItems = [
    {
      name: 'Job Identification',
      score: validation.breakdown.jobIdentification,
      description: 'Clear job title, department, and organizational context',
      details: validation.breakdown.jobIdentification >= 85 
        ? 'Job title and department clearly specified with proper organizational context'
        : validation.breakdown.jobIdentification >= 70
        ? 'Job title clear but department or context could be more specific'  
        : validation.breakdown.jobIdentification >= 50
        ? 'Job title present but lacks departmental clarity'
        : 'Job identification is unclear or missing critical information'
    },
    {
      name: 'Key Responsibilities', 
      score: validation.breakdown.keyResponsibilities,
      description: 'Comprehensive list of primary duties and tasks',
      details: validation.breakdown.keyResponsibilities >= 85
        ? 'Comprehensive responsibilities clearly defined with specific deliverables'
        : validation.breakdown.keyResponsibilities >= 70
        ? 'Good coverage of responsibilities but some areas could be more detailed'
        : validation.breakdown.keyResponsibilities >= 50  
        ? 'Basic responsibilities listed but lacking detail or completeness'
        : 'Responsibilities are vague, incomplete, or poorly defined'
    },
    {
      name: 'Interactions',
      score: validation.breakdown.interactions, 
      description: 'Internal and external stakeholder relationships',
      details: validation.breakdown.interactions >= 85
        ? 'Clear definition of internal and external stakeholder interactions'
        : validation.breakdown.interactions >= 70
        ? 'Good stakeholder mapping but some relationships could be clearer'
        : validation.breakdown.interactions >= 50
        ? 'Basic interaction requirements mentioned but lack specificity'  
        : 'Stakeholder interactions poorly defined or missing'
    },
    {
      name: 'Major Decisions',
      score: validation.breakdown.majorDecisions,
      description: 'Decision-making authority and scope', 
      details: validation.breakdown.majorDecisions >= 85
        ? 'Decision authority clearly defined with specific scope and limitations'
        : validation.breakdown.majorDecisions >= 70
        ? 'Good decision scope definition but some boundaries unclear'
        : validation.breakdown.majorDecisions >= 50
        ? 'Basic decision authority mentioned but lacks clarity'
        : 'Decision-making responsibilities unclear or not specified'
    },
    {
      name: 'Challenges',
      score: validation.breakdown.challenges,
      description: 'Key obstacles and problem-solving requirements',
      details: validation.breakdown.challenges >= 85  
        ? 'Specific challenges identified with context and complexity levels'
        : validation.breakdown.challenges >= 70
        ? 'Some challenges mentioned but could provide more detail'
        : validation.breakdown.challenges >= 50
        ? 'Basic challenges listed but lack depth or context'
        : 'Challenges poorly described or completely missing'
    },
    {
      name: 'Skills Required',
      score: validation.breakdown.skillsRequired, 
      description: 'Technical and soft skills specifications',
      details: validation.breakdown.skillsRequired >= 85
        ? 'Comprehensive skill requirements with both technical and soft skills clearly defined'
        : validation.breakdown.skillsRequired >= 70  
        ? 'Good skill coverage but some requirements could be more specific'
        : validation.breakdown.skillsRequired >= 50
        ? 'Basic skills listed but lack detail or are too generic'
        : 'Skill requirements are vague, incomplete, or poorly specified'
    }
  ]

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              Quality Score Analysis
            </CardTitle>
            <CardDescription>
              AI evaluation breakdown for {jobTitle}
            </CardDescription>
          </div>
          <div className="flex items-center gap-3">
            <Badge className={getQualityLevelBadge(validation.qualityLevel)}>
              {validation.qualityLevel}
            </Badge>
            <div className="text-right">
              <div className={`text-2xl font-bold ${getScoreColor(validation.overallScore)}`}>
                {validation.overallScore}/100
              </div>
              <div className="text-sm text-muted-foreground">Overall Score</div>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {/* Overall Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Quality Assessment</span>
              <span className={getScoreColor(validation.overallScore)}>
                {validation.overallScore}%
              </span>
            </div>
            <Progress 
              value={validation.overallScore} 
              className="h-2" 
            />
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
                Hide Detailed Breakdown
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4 mr-2" />
                Show Detailed Breakdown
              </>
            )}
          </Button>

          {/* Detailed Breakdown */}
          {isExpanded && (
            <div className="space-y-4 pt-4 border-t">
              <h4 className="font-semibold text-sm">Component Analysis</h4>
              
              {breakdownItems.map((item, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getScoreIcon(item.score)}
                      <span className="font-medium text-sm">{item.name}</span>
                    </div>
                    <span className={`text-sm font-medium ${getScoreColor(item.score)}`}>
                      {item.score}/100
                    </span>
                  </div>
                  
                  <div className="ml-6">
                    <p className="text-xs text-muted-foreground mb-1">
                      {item.description}
                    </p>
                    <Progress value={item.score} className="h-1 mb-2" />
                    <p className="text-xs bg-muted/50 p-2 rounded">
                      <strong>Analysis:</strong> {item.details}
                    </p>
                  </div>
                </div>
              ))}

              {/* Improvement Suggestions */}
              {validation.improvements && validation.improvements.length > 0 && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <h5 className="font-medium text-sm text-blue-900 mb-2">
                    Improvement Suggestions
                  </h5>
                  <ul className="space-y-1">
                    {validation.improvements.map((improvement, idx) => (
                      <li key={idx} className="text-xs text-blue-800 flex items-start gap-1">
                        <div className="w-1 h-1 rounded-full bg-blue-600 mt-1.5 flex-shrink-0" />
                        {improvement}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Critical Issues */}
              {validation.criticalIssues && validation.criticalIssues.length > 0 && (
                <div className="mt-4 p-3 bg-red-50 rounded-lg">
                  <h5 className="font-medium text-sm text-red-900 mb-2">
                    Critical Issues
                  </h5>
                  <ul className="space-y-1">
                    {validation.criticalIssues.map((issue, idx) => (
                      <li key={idx} className="text-xs text-red-800 flex items-start gap-1">
                        <XCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                        {issue}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Confidence Score */}
              <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                <span>AI Confidence Level</span>
                <span className="font-medium">
                  {Math.round((validation.confidenceScore || 0.85) * 100)}%
                </span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}