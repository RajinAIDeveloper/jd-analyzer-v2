"use client"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { AnalysisConfig } from '@/types'
import { ArrowLeft, Play, Settings2 } from 'lucide-react'

interface AnalysisConfigurationProps {
  initialConfig: AnalysisConfig
  uploadedFiles: File[]
  onConfigurationComplete: (config: AnalysisConfig) => void
  onBack: () => void
}

export function AnalysisConfiguration({
  initialConfig,
  uploadedFiles,
  onConfigurationComplete,
  onBack
}: AnalysisConfigurationProps) {
  const [config, setConfig] = useState<AnalysisConfig>(initialConfig)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onConfigurationComplete(config)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Upload
        </Button>
        <div>
          <h2 className="text-2xl font-bold">Analysis Configuration</h2>
          <p className="text-muted-foreground">
            Configure your analysis preferences for {uploadedFiles.length} uploaded files
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Evaluation Framework Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings2 className="w-5 h-5" />
              Evaluation Frameworks
            </CardTitle>
            <CardDescription>
              Choose which job evaluation methodologies to apply
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="hayEvaluation"
                checked={config.includeHayEvaluation}
                onChange={(e) => setConfig(prev => ({
                  ...prev,
                  includeHayEvaluation: e.target.checked
                }))}
                className="rounded border-input"
              />
              <div className="grid gap-1.5 leading-none">
                <Label
                  htmlFor="hayEvaluation"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Hay Method Evaluation
                </Label>
                <p className="text-xs text-muted-foreground">
                  Three-factor analysis: Know-How, Problem Solving, and Accountability
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="mercerEvaluation"
                checked={config.includeMercerIPE}
                onChange={(e) => setConfig(prev => ({
                  ...prev,
                  includeMercerIPE: e.target.checked
                }))}
                className="rounded border-input"
              />
              <div className="grid gap-1.5 leading-none">
                <Label
                  htmlFor="mercerEvaluation"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Mercer IPE Evaluation
                </Label>
                <p className="text-xs text-muted-foreground">
                  Five-factor weighted analysis: Impact, Knowledge, Innovation, Communication, Risk
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Work Categorization Info */}
        <Card>
          <CardHeader>
            <CardTitle>Work Categorization Analysis</CardTitle>
            <CardDescription>
              AI will analyze each job description individually to determine work distribution
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-3 h-3 rounded-full bg-blue-500 mt-1" />
                  <div>
                    <h4 className="font-medium">Transactional Work</h4>
                    <p className="text-sm text-muted-foreground">
                      Routine, repetitive operational tasks and standard procedures
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-3 h-3 rounded-full bg-green-500 mt-1" />
                  <div>
                    <h4 className="font-medium">Strategic Work</h4>
                    <p className="text-sm text-muted-foreground">
                      Planning, analysis, decision-making, and policy development
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-3 h-3 rounded-full bg-purple-500 mt-1" />
                  <div>
                    <h4 className="font-medium">Creative/Innovative Work</h4>
                    <p className="text-sm text-muted-foreground">
                      Problem-solving, innovation, design, and development activities
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> The AI will analyze each job description's responsibilities individually 
                  and calculate specific percentages based on the actual work content. You can review and 
                  adjust these percentages for each role in the results.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quality Threshold */}
        <Card>
          <CardHeader>
            <CardTitle>Quality Assessment</CardTitle>
            <CardDescription>
              Set the minimum quality threshold for job descriptions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="qualityThreshold">
                Quality Threshold ({config.qualityThreshold} points)
              </Label>
              <input
                type="range"
                id="qualityThreshold"
                min="0"
                max="100"
                value={config.qualityThreshold}
                onChange={(e) => setConfig(prev => ({
                  ...prev,
                  qualityThreshold: parseInt(e.target.value)
                }))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0 (Include all)</span>
                <span>50 (Moderate quality)</span>
                <span>100 (Perfect only)</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Job descriptions below this score will be flagged for improvement or regeneration
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="flex justify-end">
          <Button type="submit" size="lg" className="px-8">
            <Play className="w-4 h-4 mr-2" />
            Start Analysis
          </Button>
        </div>
      </form>
    </div>
  )
}