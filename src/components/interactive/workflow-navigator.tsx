"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  CheckCircle, 
  Clock, 
  ArrowRight, 
  RotateCcw, 
  Play,
  Pause,
  FileText,
  Star,
  DollarSign,
  BarChart3,
  Users,
  Target,
  TrendingUp,
  Zap,
  Flag
} from 'lucide-react'

interface WorkflowNode {
  id: string
  name: string
  description: string
  icon: any
  status: 'pending' | 'in_progress' | 'completed' | 'skipped' | 'error'
  isInteractive: boolean
  canJumpTo: boolean
  estimatedTime: string
  dependencies?: string[]
}

interface WorkflowNavigatorProps {
  currentNode: string
  nodeProgress: Record<string, 'pending' | 'in_progress' | 'completed' | 'skipped'>
  totalNodes: number
  completedNodes: number
  sessionId?: string
  onJumpToNode?: (nodeId: string) => void
  onResumeWorkflow?: () => void
  onPauseWorkflow?: () => void
  isProcessing?: boolean
  estimatedTimeRemaining?: string
}

const WORKFLOW_NODES: WorkflowNode[] = [
  {
    id: 'document_parsing',
    name: 'Document Parsing',
    description: 'Extract and structure content from uploaded JDs',
    icon: FileText,
    status: 'pending',
    isInteractive: false,
    canJumpTo: false,
    estimatedTime: '30s',
  },
  {
    id: 'quality_review',
    name: 'Quality Review',
    description: 'AI analysis with your quality decision',
    icon: Star,
    status: 'pending',
    isInteractive: true,
    canJumpTo: true,
    estimatedTime: '2-5 min',
    dependencies: ['document_parsing']
  },
  {
    id: 'salary_collection',
    name: 'Salary & Context',
    description: 'Collect salary info and organizational context',
    icon: DollarSign,
    status: 'pending',
    isInteractive: true,
    canJumpTo: true,
    estimatedTime: '3-8 min',
    dependencies: ['quality_review']
  },
  {
    id: 'work_categorization',
    name: 'Work Categorization',
    description: 'Review and adjust work type distribution',
    icon: BarChart3,
    status: 'pending',
    isInteractive: true,
    canJumpTo: true,
    estimatedTime: '2-4 min per JD',
    dependencies: ['salary_collection']
  },
  {
    id: 'hay_evaluation',
    name: 'Hay Method Evaluation',
    description: 'Apply Hay Method job evaluation framework',
    icon: Target,
    status: 'pending',
    isInteractive: false,
    canJumpTo: true,
    estimatedTime: '1-2 min',
    dependencies: ['work_categorization']
  },
  {
    id: 'mercer_evaluation',
    name: 'Mercer IPE Evaluation',
    description: 'Apply Mercer IPE evaluation methodology',
    icon: Users,
    status: 'pending',
    isInteractive: false,
    canJumpTo: true,
    estimatedTime: '1-2 min',
    dependencies: ['hay_evaluation']
  },
  {
    id: 'role_analysis',
    name: 'Role Analysis',
    description: 'Detect overlaps and analyze relationships',
    icon: Users,
    status: 'pending',
    isInteractive: false,
    canJumpTo: true,
    estimatedTime: '30s',
    dependencies: ['mercer_evaluation']
  },
  {
    id: 'optimization',
    name: 'Optimization & Automation',
    description: 'Generate recommendations and automation opportunities',
    icon: TrendingUp,
    status: 'pending',
    isInteractive: false,
    canJumpTo: true,
    estimatedTime: '1 min',
    dependencies: ['role_analysis']
  },
  {
    id: 'completion',
    name: 'Results & Export',
    description: 'Final results dashboard and export options',
    icon: Flag,
    status: 'pending',
    isInteractive: false,
    canJumpTo: true,
    estimatedTime: '30s',
    dependencies: ['optimization']
  }
]

export function WorkflowNavigator({
  currentNode,
  nodeProgress,
  totalNodes,
  completedNodes,
  sessionId,
  onJumpToNode,
  onResumeWorkflow,
  onPauseWorkflow,
  isProcessing = false,
  estimatedTimeRemaining
}: WorkflowNavigatorProps) {
  const [expandedView, setExpandedView] = useState(false)
  const [showTimeEstimates, setShowTimeEstimates] = useState(true)

  // Update node status based on nodeProgress
  const nodes = WORKFLOW_NODES.map(node => ({
    ...node,
    status: nodeProgress[node.id] || 'pending'
  }))

  const currentNodeIndex = nodes.findIndex(node => node.id === currentNode)
  const progressPercentage = (completedNodes / totalNodes) * 100

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500 border-green-600 text-white'
      case 'in_progress': return 'bg-blue-500 border-blue-600 text-white animate-pulse'
      case 'error': return 'bg-red-500 border-red-600 text-white'
      case 'skipped': return 'bg-gray-400 border-gray-500 text-white'
      default: return 'bg-gray-200 border-gray-300 text-gray-600'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />
      case 'in_progress': return <Clock className="h-4 w-4" />
      case 'error': return <RotateCcw className="h-4 w-4" />
      default: return null
    }
  }

  const canJumpToNode = (node: WorkflowNode): boolean => {
    if (!node.canJumpTo || !onJumpToNode) return false
    
    // Check if all dependencies are completed
    if (node.dependencies) {
      return node.dependencies.every(depId => 
        nodeProgress[depId] === 'completed'
      )
    }
    
    return node.status === 'completed' || node.status === 'in_progress'
  }

  const getNodeEstimate = (node: WorkflowNode): string => {
    if (!showTimeEstimates) return ''
    
    if (node.status === 'completed') return 'Done'
    if (node.status === 'in_progress') return 'In progress...'
    if (node.status === 'skipped') return 'Skipped'
    
    return `~${node.estimatedTime}`
  }

  // Compact view for smaller screens
  if (!expandedView) {
    return (
      <Card className="sticky top-4">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Workflow Progress</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpandedView(true)}
            >
              View Details
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Overall Progress */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">
                Step {completedNodes + 1} of {totalNodes}
              </span>
              <span className="text-sm text-muted-foreground">
                {Math.round(progressPercentage)}% Complete
              </span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>

          {/* Current Step */}
          <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
            {currentNodeIndex >= 0 && (
              <>
                {React.createElement(nodes[currentNodeIndex].icon, { 
                  className: "h-5 w-5 text-blue-600" 
                })}
                <div className="flex-1">
                  <div className="font-medium text-blue-900">
                    {nodes[currentNodeIndex].name}
                  </div>
                  <div className="text-sm text-blue-700">
                    {nodes[currentNodeIndex].description}
                  </div>
                </div>
                {isProcessing && (
                  <div className="animate-spin h-5 w-5 border-2 border-blue-600 border-t-transparent rounded-full" />
                )}
              </>
            )}
          </div>

          {/* Estimated Time */}
          {estimatedTimeRemaining && (
            <div className="text-center text-sm text-muted-foreground">
              Estimated time remaining: {estimatedTimeRemaining}
            </div>
          )}

          {/* Quick Actions */}
          <div className="flex gap-2">
            {onPauseWorkflow && isProcessing && (
              <Button variant="outline" size="sm" onClick={onPauseWorkflow}>
                <Pause className="h-4 w-4 mr-2" />
                Pause
              </Button>
            )}
            {onResumeWorkflow && !isProcessing && (
              <Button variant="outline" size="sm" onClick={onResumeWorkflow}>
                <Play className="h-4 w-4 mr-2" />
                Resume
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  // Expanded detailed view
  return (
    <Card className="sticky top-4 max-h-[80vh] overflow-y-auto">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Interactive Workflow</CardTitle>
            {sessionId && (
              <p className="text-xs text-muted-foreground mt-1">
                Session: {sessionId.substring(0, 8)}...
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowTimeEstimates(!showTimeEstimates)}
            >
              {showTimeEstimates ? 'Hide' : 'Show'} Times
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpandedView(false)}
            >
              Minimize
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Overall Progress */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium">Overall Progress</span>
            <span className="text-sm text-muted-foreground">
              {completedNodes}/{totalNodes} steps • {Math.round(progressPercentage)}%
            </span>
          </div>
          <Progress value={progressPercentage} className="h-3" />
        </div>

        {/* Step-by-step Progress */}
        <div className="space-y-3">
          <h4 className="font-medium text-sm">Workflow Steps</h4>
          
          {nodes.map((node, index) => {
            const isCurrentStep = node.id === currentNode
            const canJump = canJumpToNode(node)
            const IconComponent = node.icon
            
            return (
              <div
                key={node.id}
                className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                  isCurrentStep 
                    ? 'bg-blue-50 border-blue-200' 
                    : 'hover:bg-gray-50'
                }`}
              >
                {/* Step Number & Status */}
                <div className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-medium ${
                      getStatusColor(node.status)
                    }`}
                  >
                    {getStatusIcon(node.status) || (index + 1)}
                  </div>
                </div>

                {/* Step Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <IconComponent className="h-4 w-4 text-gray-600" />
                    <span className={`font-medium ${
                      isCurrentStep ? 'text-blue-900' : ''
                    }`}>
                      {node.name}
                    </span>
                    {node.isInteractive && (
                      <Badge variant="outline" className="text-xs">
                        Interactive
                      </Badge>
                    )}
                  </div>
                  <p className={`text-sm mt-1 ${
                    isCurrentStep ? 'text-blue-700' : 'text-muted-foreground'
                  }`}>
                    {node.description}
                  </p>
                  
                  {showTimeEstimates && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {getNodeEstimate(node)}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  {canJump && node.id !== currentNode && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onJumpToNode?.(node.id)}
                      className="text-xs"
                    >
                      Jump Here
                      <ArrowRight className="h-3 w-3 ml-1" />
                    </Button>
                  )}
                  
                  {isCurrentStep && isProcessing && (
                    <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full" />
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Time Estimate */}
        {estimatedTimeRemaining && (
          <Alert>
            <Clock className="h-4 w-4" />
            <AlertDescription>
              <strong>Estimated completion time:</strong> {estimatedTimeRemaining}
            </AlertDescription>
          </Alert>
        )}

        {/* Workflow Controls */}
        <div className="flex gap-2 pt-3 border-t">
          {onPauseWorkflow && isProcessing && (
            <Button variant="outline" size="sm" onClick={onPauseWorkflow}>
              <Pause className="h-4 w-4 mr-2" />
              Pause Workflow
            </Button>
          )}
          {onResumeWorkflow && !isProcessing && (
            <Button variant="outline" size="sm" onClick={onResumeWorkflow}>
              <Play className="h-4 w-4 mr-2" />
              Resume Workflow
            </Button>
          )}
        </div>

        {/* Help Text */}
        <div className="text-xs text-muted-foreground pt-2 border-t">
          <p>
            • Interactive steps require your input and decisions
          </p>
          <p>
            • You can jump back to completed steps to modify inputs
          </p>
          <p>
            • Your progress is automatically saved
          </p>
        </div>
      </CardContent>
    </Card>
  )
}