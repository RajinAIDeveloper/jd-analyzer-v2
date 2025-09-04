"use client"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { WorkflowState } from '@/types'
import { 
  Users,
  ArrowRight,
  TrendingUp,
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle,
  Plus,
  Minus,
  Shuffle,
  Target
} from 'lucide-react'

interface RoleOverlapAnalysisProps {
  workflowState: WorkflowState
}

interface RoleOverlap {
  role1: string
  role2: string
  overallSimilarity: number
  breakdown: {
    responsibilities: number
    skills: number
    decisionMaking: number
    stakeholders: number
  }
  recommendation: 'Strong' | 'Consider' | 'Review' | 'No'
  costSavings: {
    annualSalary: number
    overheadCosts: number
    totalSavings: number
  }
  implementation: {
    complexity: 'Low' | 'Medium' | 'High'
    timeline: string
    riskLevel: 'Low' | 'Medium' | 'High'
  }
  details: string
}

interface MissingRole {
  suggestedTitle: string
  justification: string
  priority: 'High' | 'Medium' | 'Low'
  impactAreas: string[]
  estimatedSalary: number
  effectivenessGain: number
}

export function RoleOverlapAnalysis({ workflowState }: RoleOverlapAnalysisProps) {
  const [activeTab, setActiveTab] = useState<'overlaps' | 'missing' | 'matrix'>('overlaps')

  // Mock data - in real implementation, this would come from the overlap analysis agent
  const roleOverlaps: RoleOverlap[] = [
    {
      role1: 'Marketing Manager',
      role2: 'Digital Marketing Manager', 
      overallSimilarity: 78,
      breakdown: {
        responsibilities: 85,
        skills: 78,
        decisionMaking: 72,
        stakeholders: 76
      },
      recommendation: 'Strong',
      costSavings: {
        annualSalary: 85000,
        overheadCosts: 17000,
        totalSavings: 102000
      },
      implementation: {
        complexity: 'Low',
        timeline: '3-4 months',
        riskLevel: 'Low'
      },
      details: 'High overlap in campaign management, brand oversight, and stakeholder coordination. Digital-specific tasks can be consolidated under unified marketing leadership.'
    },
    {
      role1: 'HR Manager',
      role2: 'Talent Acquisition Manager',
      overallSimilarity: 65,
      breakdown: {
        responsibilities: 70,
        skills: 68,
        decisionMaking: 58,
        stakeholders: 64
      },
      recommendation: 'Consider',
      costSavings: {
        annualSalary: 78000,
        overheadCosts: 15600,
        totalSavings: 93600
      },
      implementation: {
        complexity: 'Medium',
        timeline: '4-6 months',
        riskLevel: 'Medium'
      },
      details: 'Significant overlap in recruitment processes and employee relations. Consider expanding HR Manager role to include specialized talent acquisition responsibilities.'
    },
    {
      role1: 'Operations Manager',
      role2: 'Project Manager',
      overallSimilarity: 52,
      breakdown: {
        responsibilities: 55,
        skills: 58,
        decisionMaking: 48,
        stakeholders: 47
      },
      recommendation: 'Review',
      costSavings: {
        annualSalary: 72000,
        overheadCosts: 14400,
        totalSavings: 86400
      },
      implementation: {
        complexity: 'High',
        timeline: '6-9 months',
        riskLevel: 'High'
      },
      details: 'Moderate overlap primarily in resource coordination and timeline management. Different core focus areas suggest maintaining separate roles.'
    }
  ]

  const missingRoles: MissingRole[] = [
    {
      suggestedTitle: 'Data Analyst',
      justification: 'Marketing and Operations managers need data support for decision-making. Current roles show high analytical workload that could be specialized.',
      priority: 'High',
      impactAreas: ['Marketing ROI Analysis', 'Operations Efficiency Metrics', 'Performance Reporting'],
      estimatedSalary: 65000,
      effectivenessGain: 25
    },
    {
      suggestedTitle: 'Junior Marketing Coordinator', 
      justification: 'High transactional work burden on marketing managers. A coordinator could handle routine tasks and campaign execution.',
      priority: 'Medium',
      impactAreas: ['Campaign Execution', 'Content Coordination', 'Social Media Management'],
      estimatedSalary: 45000,
      effectivenessGain: 18
    }
  ]

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case 'Strong': return 'bg-green-100 text-green-800'
      case 'Consider': return 'bg-blue-100 text-blue-800'
      case 'Review': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-red-100 text-red-800'
    }
  }

  const getComplexityIcon = (complexity: string) => {
    switch (complexity) {
      case 'Low': return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'Medium': return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case 'High': return <AlertTriangle className="h-4 w-4 text-red-500" />
      default: return <AlertTriangle className="h-4 w-4 text-gray-500" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-800'
      case 'Medium': return 'bg-yellow-100 text-yellow-800'
      case 'Low': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const renderOverlapMatrix = () => {
    const roles = workflowState.documents?.map(doc => doc.sections.jobTitle || doc.fileName) || []
    
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Role Similarity Matrix</CardTitle>
            <CardDescription>
              Visual representation of similarity percentages between all roles
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr>
                    <th className="border border-gray-300 p-2 bg-muted"></th>
                    {roles.map((role, idx) => (
                      <th key={idx} className="border border-gray-300 p-2 bg-muted text-xs font-medium">
                        {role.substring(0, 12)}...
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {roles.map((role1, idx1) => (
                    <tr key={idx1}>
                      <td className="border border-gray-300 p-2 bg-muted text-xs font-medium">
                        {role1.substring(0, 15)}...
                      </td>
                      {roles.map((role2, idx2) => {
                        if (idx1 === idx2) {
                          return <td key={idx2} className="border border-gray-300 p-2 bg-gray-200">100</td>
                        }
                        // Mock similarity calculation - in real app, this comes from analysis
                        const similarity = Math.max(20, Math.floor(Math.random() * 80))
                        const bgColor = similarity > 70 ? 'bg-red-100' : 
                                       similarity > 50 ? 'bg-yellow-100' : 'bg-green-100'
                        return (
                          <td key={idx2} className={`border border-gray-300 p-2 text-center text-xs ${bgColor}`}>
                            {similarity}%
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 bg-red-100 border"></div>
                <span>High Overlap (&gt;70%)</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 bg-yellow-100 border"></div>
                <span>Medium Overlap (50-70%)</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 bg-green-100 border"></div>
                <span>Low Overlap (&lt;50%)</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Role Overlap Analysis
          </CardTitle>
          <CardDescription>
            Identify opportunities to merge roles and optimize organizational structure
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as typeof activeTab)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overlaps" className="flex items-center gap-2">
            <Shuffle className="h-4 w-4" />
            Role Overlaps
          </TabsTrigger>
          <TabsTrigger value="missing" className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Missing Roles
          </TabsTrigger>
          <TabsTrigger value="matrix" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            Similarity Matrix
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overlaps" className="space-y-4">
          {roleOverlaps.map((overlap, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-sm font-medium">{overlap.role1}</div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    <div className="text-sm font-medium">{overlap.role2}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={getRecommendationColor(overlap.recommendation)}>
                      {overlap.recommendation} Merge
                    </Badge>
                    <div className="text-right">
                      <div className="text-lg font-bold">{overlap.overallSimilarity}%</div>
                      <div className="text-xs text-muted-foreground">Similarity</div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Similarity Breakdown */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-medium">Responsibilities</div>
                    <Progress value={overlap.breakdown.responsibilities} className="h-2" />
                    <div className="text-xs text-muted-foreground">{overlap.breakdown.responsibilities}%</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-medium">Skills</div>
                    <Progress value={overlap.breakdown.skills} className="h-2" />
                    <div className="text-xs text-muted-foreground">{overlap.breakdown.skills}%</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-medium">Decision Making</div>
                    <Progress value={overlap.breakdown.decisionMaking} className="h-2" />
                    <div className="text-xs text-muted-foreground">{overlap.breakdown.decisionMaking}%</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-medium">Stakeholders</div>
                    <Progress value={overlap.breakdown.stakeholders} className="h-2" />
                    <div className="text-xs text-muted-foreground">{overlap.breakdown.stakeholders}%</div>
                  </div>
                </div>

                {/* Analysis Details */}
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm">{overlap.details}</p>
                </div>

                {/* Cost Savings & Implementation */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <h4 className="font-medium text-sm flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-green-500" />
                      Potential Savings
                    </h4>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span>Annual Salary:</span>
                        <span className="font-medium">${overlap.costSavings.annualSalary.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Overhead Costs:</span>
                        <span className="font-medium">${overlap.costSavings.overheadCosts.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between border-t pt-1">
                        <span className="font-medium">Total Savings:</span>
                        <span className="font-bold text-green-600">${overlap.costSavings.totalSavings.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="font-medium text-sm flex items-center gap-2">
                      <Clock className="h-4 w-4 text-blue-500" />
                      Implementation
                    </h4>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span>Complexity:</span>
                        <div className="flex items-center gap-1">
                          {getComplexityIcon(overlap.implementation.complexity)}
                          <span className="font-medium">{overlap.implementation.complexity}</span>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span>Timeline:</span>
                        <span className="font-medium">{overlap.implementation.timeline}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Risk Level:</span>
                        <span className="font-medium">{overlap.implementation.riskLevel}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="missing" className="space-y-4">
          {missingRoles.map((role, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{role.suggestedTitle}</CardTitle>
                    <CardDescription className="mt-1">
                      Estimated Salary: ${role.estimatedSalary.toLocaleString()} • 
                      Effectiveness Gain: +{role.effectivenessGain}%
                    </CardDescription>
                  </div>
                  <Badge className={getPriorityColor(role.priority)}>
                    {role.priority} Priority
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm">{role.justification}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-sm mb-2">Key Impact Areas</h4>
                  <div className="flex flex-wrap gap-2">
                    {role.impactAreas.map((area, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {area}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <span>+{role.effectivenessGain}% Team Effectiveness</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-blue-500" />
                    <span>${role.estimatedSalary.toLocaleString()} Investment</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="matrix">
          {renderOverlapMatrix()}
        </TabsContent>
      </Tabs>
    </div>
  )
}