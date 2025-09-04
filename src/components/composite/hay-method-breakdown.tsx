"use client"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { HayAnalysis } from '@/types'
import { 
  ChevronDown, 
  ChevronUp,
  Brain,
  Target,
  Users,
  Lightbulb,
  Shield,
  TrendingUp
} from 'lucide-react'

interface HayMethodBreakdownProps {
  hayAnalysis: HayAnalysis
  jobTitle: string
}

export function HayMethodBreakdown({ hayAnalysis, jobTitle }: HayMethodBreakdownProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const getProfileColor = (profile: string) => {
    if (profile.includes('A')) return 'bg-blue-100 text-blue-800'
    if (profile.includes('P')) return 'bg-purple-100 text-purple-800'  
    return 'bg-green-100 text-green-800'
  }

  const getProfileDescription = (classification: string) => {
    if (classification.includes('A')) {
      return 'Action-oriented role with high accountability and implementation focus'
    }
    if (classification.includes('P')) {
      return 'Problem-solving focused role requiring analytical and creative thinking'
    }
    return 'Balanced role combining both problem-solving and accountability elements'
  }

  const calculatePercentage = (value: number, total: number) => {
    return Math.round((value / total) * 100)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              Hay Method Analysis
            </CardTitle>
            <CardDescription>
              Three-factor evaluation for {jobTitle}
            </CardDescription>
          </div>
          <div className="flex items-center gap-3">
            <Badge className={getProfileColor(hayAnalysis.profile.classification)}>
              Profile {hayAnalysis.profile.classification}
            </Badge>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary">
                {hayAnalysis.totalHayPoints}
              </div>
              <div className="text-sm text-muted-foreground">Hay Points</div>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {/* Profile Description */}
          <div className="p-3 bg-muted/50 rounded-lg">
            <p className="text-sm">
              <strong>Profile Interpretation:</strong> {getProfileDescription(hayAnalysis.profile.classification)}
            </p>
          </div>

          {/* Three Factor Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-3 border rounded-lg">
              <Target className="h-6 w-6 mx-auto mb-2 text-blue-500" />
              <div className="font-semibold text-lg">{hayAnalysis.knowHow.total}</div>
              <div className="text-sm text-muted-foreground">Know-How Points</div>
              <div className="text-xs text-muted-foreground mt-1">
                {calculatePercentage(hayAnalysis.knowHow.total, hayAnalysis.totalHayPoints)}% of total
              </div>
            </div>
            
            <div className="text-center p-3 border rounded-lg">
              <Lightbulb className="h-6 w-6 mx-auto mb-2 text-purple-500" />
              <div className="font-semibold text-lg">{hayAnalysis.problemSolving.points}</div>
              <div className="text-sm text-muted-foreground">Problem Solving</div>
              <div className="text-xs text-muted-foreground mt-1">
                {hayAnalysis.problemSolving.percentageOfKnowHow}% of Know-How
              </div>
            </div>
            
            <div className="text-center p-3 border rounded-lg">
              <Shield className="h-6 w-6 mx-auto mb-2 text-green-500" />
              <div className="font-semibold text-lg">{hayAnalysis.accountability.points}</div>
              <div className="text-sm text-muted-foreground">Accountability</div>
              <div className="text-xs text-muted-foreground mt-1">
                {calculatePercentage(hayAnalysis.accountability.points, hayAnalysis.totalHayPoints)}% of total
              </div>
            </div>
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
              
              {/* Know-How Detailed Breakdown */}
              <div className="space-y-3">
                <h4 className="font-semibold flex items-center gap-2">
                  <Target className="h-4 w-4 text-blue-500" />
                  Know-How Analysis ({hayAnalysis.knowHow.total} points)
                </h4>
                
                <div className="grid gap-3 ml-6">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Technical/Specialized Knowledge</span>
                      <span className="font-medium">{hayAnalysis.knowHow.technical} pts</span>
                    </div>
                    <Progress 
                      value={(hayAnalysis.knowHow.technical / hayAnalysis.knowHow.total) * 100} 
                      className="h-2" 
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Managerial Skills</span>
                      <span className="font-medium">{hayAnalysis.knowHow.managerial} pts</span>
                    </div>
                    <Progress 
                      value={(hayAnalysis.knowHow.managerial / hayAnalysis.knowHow.total) * 100} 
                      className="h-2" 
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Human Relations Skills</span>
                      <span className="font-medium">{hayAnalysis.knowHow.humanRelations} pts</span>
                    </div>
                    <Progress 
                      value={(hayAnalysis.knowHow.humanRelations / hayAnalysis.knowHow.total) * 100} 
                      className="h-2" 
                    />
                  </div>
                </div>
                
                <div className="bg-blue-50 p-3 rounded ml-6">
                  <p className="text-sm text-blue-900">
                    <strong>Analysis:</strong> {hayAnalysis.knowHow.reasoning}
                  </p>
                </div>
              </div>

              {/* Problem Solving Analysis */}
              <div className="space-y-3">
                <h4 className="font-semibold flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-purple-500" />
                  Problem Solving Analysis ({hayAnalysis.problemSolving.points} points)
                </h4>
                
                <div className="ml-6 space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Thinking Environment:</span>
                      <div className="font-medium">{hayAnalysis.problemSolving.environment}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Challenge Level:</span>
                      <div className="font-medium">{hayAnalysis.problemSolving.challenge}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Percentage of Know-How:</span>
                    <Badge variant="outline">{hayAnalysis.problemSolving.percentageOfKnowHow}%</Badge>
                  </div>
                  
                  <div className="bg-purple-50 p-3 rounded">
                    <p className="text-sm text-purple-900">
                      <strong>Analysis:</strong> {hayAnalysis.problemSolving.reasoning}
                    </p>
                  </div>
                </div>
              </div>

              {/* Accountability Analysis */}
              <div className="space-y-3">
                <h4 className="font-semibold flex items-center gap-2">
                  <Shield className="h-4 w-4 text-green-500" />
                  Accountability Analysis ({hayAnalysis.accountability.points} points)
                </h4>
                
                <div className="ml-6 space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Freedom to Act:</span>
                      <div className="font-medium">{hayAnalysis.accountability.freedom}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Job Impact:</span>
                      <div className="font-medium">{hayAnalysis.accountability.impact}</div>
                    </div>
                  </div>
                  
                  <div>
                    <span className="text-sm text-muted-foreground">Magnitude:</span>
                    <div className="font-medium text-sm">{hayAnalysis.accountability.magnitude}</div>
                  </div>
                  
                  <div className="bg-green-50 p-3 rounded">
                    <p className="text-sm text-green-900">
                      <strong>Analysis:</strong> {hayAnalysis.accountability.reasoning}
                    </p>
                  </div>
                </div>
              </div>

              {/* Step Progression Context */}
              <div className="bg-muted/30 p-4 rounded-lg">
                <h5 className="font-medium mb-2 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  15% Step Progression Context
                </h5>
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>• Current level: {hayAnalysis.totalHayPoints} points</p>
                  <p>• Next level: {Math.round(hayAnalysis.totalHayPoints * 1.15)} points (+15%)</p>
                  <p>• Previous level: {Math.round(hayAnalysis.totalHayPoints / 1.15)} points (-13%)</p>
                </div>
              </div>

              {/* Confidence Score */}
              <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                <span>Analysis Confidence</span>
                <span className="font-medium">
                  {Math.round((hayAnalysis.confidenceScore || 0.88) * 100)}%
                </span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}