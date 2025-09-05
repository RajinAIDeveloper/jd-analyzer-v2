"use client"

import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { WorkCategorizationDetail } from './work-categorization-detail'
import { QualityScoreBreakdown } from './quality-score-breakdown'
import { HayMethodBreakdown } from './hay-method-breakdown'
import { MercerIPEBreakdown } from './mercer-ipe-breakdown'
import { RoleOverlapAnalysis } from './role-overlap-analysis'
import { JDDetailedAnalysis } from './jd-detailed-analysis'
import { 
  WorkflowState, 
  JDAnalysisResult, 
  OptimizationAction,
  AutomationOpportunity 
} from '@/types'
import { 
  BarChart3, 
  Download, 
  FileText, 
  Settings, 
  TrendingUp, 
  Users,
  Clock,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Star,
  Zap
} from 'lucide-react'

interface ResultsDashboardProps {
  workflowState: WorkflowState
  onStartNewAnalysis: () => void
}

export function ResultsDashboard({ workflowState, onStartNewAnalysis }: ResultsDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'jd-analysis' | 'work-categorization' | 'role-overlap' | 'optimization' | 'automation'>('overview')
  const [workCategorizations, setWorkCategorizations] = useState(workflowState.workCategorization || [])
  const [selectedJDForDetails, setSelectedJDForDetails] = useState<string | null>(null)

  const handleWorkCategorizationUpdate = (jdId: string, updated: any) => {
    setWorkCategorizations(prev => 
      prev.map(wc => wc.jdId === jdId ? updated : wc)
    )
  }

  // Calculate summary metrics
  const totalJDs = workflowState.documents?.length || 0
  const avgQualityScore = workflowState.validationResults?.reduce((sum, r) => sum + r.overallScore, 0) / Math.max(totalJDs, 1) || 0
  const excellentJDs = workflowState.validationResults?.filter(r => r.qualityLevel === 'Excellent').length || 0
  const garbageJDs = workflowState.validationResults?.filter(r => r.isGarbage).length || 0

  const optimizationActions = workflowState.optimizationPlan?.quickWins?.length || 0
  const automationOpportunities = workflowState.automationOpportunities?.length || 0
  const potentialSavings = workflowState.optimizationPlan?.costBenefitAnalysis?.annualSavings || 0

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Executive Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total JDs Analyzed</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalJDs}</div>
            <p className="text-xs text-muted-foreground">
              {excellentJDs} excellent, {garbageJDs} need regeneration
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Quality Score</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(avgQualityScore)}/100</div>
            <Progress value={avgQualityScore} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Optimization Actions</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{optimizationActions}</div>
            <p className="text-xs text-muted-foreground">
              Quick wins identified
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Potential Savings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${potentialSavings.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Annual cost reduction
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Key Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Executive Summary</CardTitle>
          <CardDescription>Key findings from your organizational analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {workflowState.finalResults?.executiveSummary ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-2">Quality Distribution</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          Excellent
                        </span>
                        <span>{workflowState.finalResults?.executiveSummary?.qualityDistribution?.excellent || 0}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-blue-500" />
                          Good
                        </span>
                        <span>{workflowState.finalResults?.executiveSummary?.qualityDistribution?.good || 0}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-yellow-500" />
                          Needs Work
                        </span>
                        <span>{workflowState.finalResults?.executiveSummary?.qualityDistribution?.needsWork || 0}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="flex items-center gap-2">
                          <XCircle className="h-4 w-4 text-red-500" />
                          Poor
                        </span>
                        <span>{workflowState.finalResults?.executiveSummary?.qualityDistribution?.poor || 0}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Key Insights</h4>
                    <ul className="space-y-1 text-sm">
                      {(workflowState.finalResults?.executiveSummary?.keyInsights || []).slice(0, 4).map((insight, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                          {insight}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Recommended Actions</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {(workflowState.finalResults?.executiveSummary?.recommendedActions || []).slice(0, 6).map((action, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm p-2 bg-muted/50 rounded">
                        <TrendingUp className="h-3 w-3 text-primary" />
                        {action}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Analysis results are being processed...</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Automation Highlights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Automation Opportunities
          </CardTitle>
          <CardDescription>High-impact automation recommendations</CardDescription>
        </CardHeader>
        <CardContent>
          {automationOpportunities > 0 ? (
            <div className="space-y-3">
              {workflowState.automationOpportunities?.slice(0, 3).map((opportunity, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium">{opportunity.taskDescription}</p>
                    <p className="text-sm text-muted-foreground">
                      {opportunity.annualTimeSavings} hours/year • {opportunity.automationPotential} potential
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-green-600">
                      ${opportunity.implementationAnalysis.estimatedCost.toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {opportunity.implementationAnalysis.roiTimeline}mo ROI
                    </div>
                  </div>
                </div>
              ))}
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => setActiveTab('automation')}
              >
                View All Automation Opportunities
              </Button>
            </div>
          ) : (
            <div className="text-center py-6 text-muted-foreground">
              <Zap className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No automation opportunities identified</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )

  const renderJDAnalysisTab = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Job Description Analysis Results</CardTitle>
          <CardDescription>Detailed analysis of each job description</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {workflowState.documents?.map((doc, idx) => {
              const validation = workflowState.validationResults?.find(v => v.jdId === doc.id)
              const hayAnalysis = workflowState.hayAnalysis?.find(h => h.jdId === doc.id)
              const mercerAnalysis = workflowState.mercerAnalysis?.find(m => m.jdId === doc.id)
              const workCat = workCategorizations?.find(w => w.jdId === doc.id)

              return (
                <div key={doc.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-semibold">{doc.sections.jobTitle || doc.fileName}</h4>
                      <p className="text-sm text-muted-foreground">{doc.sections.department}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                        validation?.qualityLevel === 'Excellent' ? 'bg-green-100 text-green-700' :
                        validation?.qualityLevel === 'Good' ? 'bg-blue-100 text-blue-700' :
                        validation?.qualityLevel === 'Needs Work' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {validation?.qualityLevel || 'Pending'}
                      </div>
                      {validation?.isGarbage && (
                        <div className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                          Needs Regeneration
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm flex-1">
                      <div>
                        <span className="font-medium">Quality Score:</span>
                        <div className="flex items-center gap-2 mt-1">
                          <Progress value={validation?.overallScore || 0} className="flex-1" />
                          <span>{validation?.overallScore || 0}/100</span>
                        </div>
                      </div>

                      {hayAnalysis && (
                        <div>
                          <span className="font-medium">Hay Points:</span>
                          <div className="mt-1">{hayAnalysis.totalHayPoints} ({hayAnalysis.profile.classification})</div>
                        </div>
                      )}

                      {mercerAnalysis && (
                        <div>
                          <span className="font-medium">Mercer Level:</span>
                          <div className="mt-1">{mercerAnalysis.jobLevel} ({mercerAnalysis.totalScore}/100)</div>
                        </div>
                      )}
                    </div>
                    
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => setSelectedJDForDetails(doc.id)}
                      className="ml-4"
                    >
                      View Details
                    </Button>
                  </div>

                  {workCat && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Work Distribution:</span>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          onClick={() => setActiveTab('work-categorization')}
                          className="text-xs h-6 px-2"
                        >
                          View Details
                        </Button>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-blue-500" />
                          <span>Trans: {workCat.percentages.transactional}%</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-green-500" />
                          <span>Strat: {workCat.percentages.strategic}%</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-purple-500" />
                          <span>Creative: {workCat.percentages.creative}%</span>
                        </div>
                      </div>
                      
                      {workCat.balanceAssessment && (
                        <div className="mt-2 text-xs text-muted-foreground">
                          <strong>Balance:</strong> {workCat.balanceAssessment.substring(0, 80)}
                          {workCat.balanceAssessment.length > 80 ? '...' : ''}
                        </div>
                      )}
                    </div>
                  )}

                  {validation?.recommendations && validation.recommendations.length > 0 && (
                    <div className="mt-3 pt-3 border-t">
                      <span className="text-sm font-medium">Recommendations:</span>
                      <ul className="mt-1 text-xs space-y-1">
                        {validation.recommendations.slice(0, 3).map((rec, recIdx) => (
                          <li key={recIdx} className="flex items-start gap-2">
                            <div className="w-1 h-1 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderWorkCategorizationTab = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Work Categorization Analysis</CardTitle>
          <CardDescription>AI-analyzed work distribution for each job description</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {workflowState.documents?.map((doc) => {
              const workCat = workCategorizations?.find(w => w.jdId === doc.id)
              
              if (!workCat) {
                return (
                  <Card key={doc.id} className="border-dashed">
                    <CardContent className="pt-6">
                      <div className="text-center py-4 text-muted-foreground">
                        <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p>Work categorization not available for {doc.sections.jobTitle || doc.fileName}</p>
                      </div>
                    </CardContent>
                  </Card>
                )
              }

              return (
                <div key={doc.id} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold">{doc.sections.jobTitle || doc.fileName}</h3>
                      <p className="text-sm text-muted-foreground">{doc.sections.department}</p>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {doc.fileName}
                    </div>
                  </div>
                  
                  <WorkCategorizationDetail
                    categorization={workCat}
                    onUpdate={(updated) => handleWorkCategorizationUpdate(doc.id, updated)}
                  />
                </div>
              )
            })}
            
            {workCategorizations.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No work categorization data available</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderOptimizationTab = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Optimization Recommendations</CardTitle>
          <CardDescription>Strategic actions to improve organizational efficiency</CardDescription>
        </CardHeader>
        <CardContent>
          {workflowState.optimizationPlan ? (
            <div className="space-y-6">
              {/* Quick Wins */}
              <div>
                <h4 className="font-semibold mb-3">Quick Wins (0-3 months)</h4>
                <div className="space-y-3">
                  {workflowState.optimizationPlan.quickWins?.map((action, idx) => (
                    <div key={idx} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h5 className="font-medium">{action.title}</h5>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            action.priority === 'High' ? 'bg-red-100 text-red-700' :
                            action.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {action.priority} Priority
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{action.description}</p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Savings:</span>
                          <div className="text-green-600">${action.estimatedSavings.toLocaleString()}/year</div>
                        </div>
                        <div>
                          <span className="font-medium">Implementation:</span>
                          <div>${action.implementationCost.toLocaleString()}</div>
                        </div>
                        <div>
                          <span className="font-medium">Timeline:</span>
                          <div>{action.timeline}</div>
                        </div>
                      </div>
                      {action.affectedRoles.length > 0 && (
                        <div className="mt-3 pt-3 border-t">
                          <span className="text-sm font-medium">Affected Roles:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {action.affectedRoles.map((role, roleIdx) => (
                              <span key={roleIdx} className="px-2 py-1 bg-muted rounded-full text-xs">
                                {role}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Cost-Benefit Summary */}
              {workflowState.optimizationPlan.costBenefitAnalysis && (
                <Card>
                  <CardHeader>
                    <CardTitle>Cost-Benefit Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">
                          ${(workflowState.optimizationPlan?.costBenefitAnalysis?.totalImplementationCost || 0).toLocaleString()}
                        </div>
                        <div className="text-sm text-muted-foreground">Implementation Cost</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          ${(workflowState.optimizationPlan?.costBenefitAnalysis?.annualSavings || 0).toLocaleString()}
                        </div>
                        <div className="text-sm text-muted-foreground">Annual Savings</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">
                          {workflowState.optimizationPlan?.costBenefitAnalysis?.breakEvenPoint || 0}
                        </div>
                        <div className="text-sm text-muted-foreground">Months to Break Even</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {Math.round(workflowState.optimizationPlan?.costBenefitAnalysis?.threeYearROI || 0)}%
                        </div>
                        <div className="text-sm text-muted-foreground">3-Year ROI</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Optimization analysis is being processed...</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )

  // Show detailed analysis if a JD is selected
  if (selectedJDForDetails) {
    const selectedDoc = workflowState.documents?.find(doc => doc.id === selectedJDForDetails)
    if (selectedDoc) {
      const validation = workflowState.validationResults?.find(v => v.jdId === selectedDoc.id)
      const hayAnalysis = workflowState.hayAnalysis?.find(h => h.jdId === selectedDoc.id)
      const mercerAnalysis = workflowState.mercerAnalysis?.find(m => m.jdId === selectedDoc.id)
      const workCat = workCategorizations?.find(w => w.jdId === selectedDoc.id)
      const roleLevel = workflowState.roleLevels?.find(r => r.jdId === selectedDoc.id)
      
      return (
        <JDDetailedAnalysis
          document={selectedDoc}
          validation={validation}
          hayAnalysis={hayAnalysis}
          mercerAnalysis={mercerAnalysis}
          workCategorization={workCat}
          roleLevel={roleLevel}
          onBack={() => setSelectedJDForDetails(null)}
        />
      )
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Analysis Complete</h2>
          <p className="text-muted-foreground">
            Analysis completed on {new Date(workflowState.lastUpdated).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
          <Button onClick={onStartNewAnalysis}>
            <Settings className="w-4 h-4 mr-2" />
            New Analysis
          </Button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'jd-analysis', label: 'JD Analysis', icon: FileText },
            { id: 'work-categorization', label: 'Work Categorization', icon: Users },
            { id: 'role-overlap', label: 'Role Overlap Analysis', icon: Users },
            { id: 'optimization', label: 'Optimization', icon: TrendingUp },
            { id: 'automation', label: 'Automation', icon: Zap }
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverviewTab()}
      {activeTab === 'jd-analysis' && renderJDAnalysisTab()}
      {activeTab === 'work-categorization' && renderWorkCategorizationTab()}
      {activeTab === 'role-overlap' && (
        <div className="space-y-6">
          <RoleOverlapAnalysis workflowState={workflowState} />
        </div>
      )}
      {activeTab === 'optimization' && renderOptimizationTab()}
      {activeTab === 'automation' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Automation Opportunities</CardTitle>
              <CardDescription>AI-identified opportunities to automate manual tasks</CardDescription>
            </CardHeader>
            <CardContent>
              {workflowState.automationOpportunities?.length > 0 ? (
                <div className="space-y-4">
                  {/* Automation Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <Card>
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {(workflowState.automationOpportunities || []).filter(op => op.automationPotential === 'High').length}
                        </div>
                        <div className="text-sm text-muted-foreground">High-Potential Tasks</div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {(workflowState.automationOpportunities || []).reduce((sum, op) => sum + op.annualTimeSavings, 0)}
                        </div>
                        <div className="text-sm text-muted-foreground">Hours Saved/Year</div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-purple-600">
                          ${(workflowState.automationOpportunities || []).reduce((sum, op) => sum + (op.implementationAnalysis?.estimatedCost || 0), 0).toLocaleString()}
                        </div>
                        <div className="text-sm text-muted-foreground">Total Investment</div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Automation Opportunities List */}
                  <div className="space-y-4">
                    {workflowState.automationOpportunities.map((opportunity, idx) => (
                      <Card key={idx} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h4 className="font-semibold">{opportunity.taskDescription}</h4>
                                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  opportunity.automationPotential === 'High' ? 'bg-red-100 text-red-700' :
                                  opportunity.automationPotential === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                  'bg-green-100 text-green-700'
                                }`}>
                                  {opportunity.automationPotential} Potential
                                </div>
                              </div>
                              
                              {opportunity.recommendedTools && opportunity.recommendedTools.length > 0 && (
                                <p className="text-sm text-muted-foreground mb-2">
                                  <span className="font-medium">Tools:</span> {opportunity.recommendedTools.join(', ')}
                                </p>
                              )}
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                                <div>
                                  <span className="font-medium">Time Savings:</span>
                                  <div className="text-green-600">{opportunity.annualTimeSavings} hrs/year</div>
                                </div>
                                
                                {opportunity.implementationAnalysis?.estimatedCost && (
                                  <div>
                                    <span className="font-medium">Implementation:</span>
                                    <div className="text-blue-600">${opportunity.implementationAnalysis.estimatedCost.toLocaleString()}</div>
                                  </div>
                                )}
                                
                                {opportunity.implementationAnalysis?.technicalComplexity && (
                                  <div>
                                    <span className="font-medium">Complexity:</span>
                                    <div>{opportunity.implementationAnalysis.technicalComplexity}</div>
                                  </div>
                                )}
                                
                                {opportunity.implementationAnalysis?.roiTimeline && (
                                  <div>
                                    <span className="font-medium">ROI Timeline:</span>
                                    <div className="text-purple-600">{opportunity.implementationAnalysis.roiTimeline} months</div>
                                  </div>
                                )}
                              </div>

                              {opportunity.implementationAnalysis?.availableSolutions && (
                                <div className="mt-3 pt-3 border-t">
                                  <span className="text-sm font-medium">Available Solutions:</span>
                                  <ul className="mt-1 text-xs space-y-1">
                                    {opportunity.implementationAnalysis.availableSolutions.slice(0, 3).map((solution: string, solIdx: number) => (
                                      <li key={solIdx} className="flex items-start gap-2">
                                        <div className="w-1 h-1 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                                        {solution}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No automation opportunities identified</p>
                  <p className="text-sm mt-2">This may indicate highly strategic or creative roles with limited automation potential</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}