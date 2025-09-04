"use client"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { QualityScoreBreakdown } from './quality-score-breakdown'
import { HayMethodBreakdown } from './hay-method-breakdown'
import { MercerIPEBreakdown } from './mercer-ipe-breakdown'
import { WorkCategorizationDetail } from './work-categorization-detail'
import { 
  ParsedDocument, 
  ValidationResult, 
  HayAnalysis, 
  MercerAnalysis, 
  WorkCategorization,
  RoleLevel 
} from '@/types'
import { 
  ArrowLeft,
  FileText,
  Award,
  BarChart3,
  Users,
  Target,
  CheckCircle
} from 'lucide-react'

interface JDDetailedAnalysisProps {
  document: ParsedDocument
  validation?: ValidationResult
  hayAnalysis?: HayAnalysis
  mercerAnalysis?: MercerAnalysis
  workCategorization?: WorkCategorization
  roleLevel?: RoleLevel
  onBack: () => void
}

export function JDDetailedAnalysis({
  document,
  validation,
  hayAnalysis,
  mercerAnalysis,
  workCategorization,
  roleLevel,
  onBack
}: JDDetailedAnalysisProps) {
  const [activeTab, setActiveTab] = useState('overview')

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Document Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Document Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium mb-2">Basic Information</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">File Name:</span>
                  <span className="font-medium">{document.fileName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Job Title:</span>
                  <span className="font-medium">{document.sections.jobTitle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Department:</span>
                  <span className="font-medium">{document.sections.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Reporting Line:</span>
                  <span className="font-medium">{document.sections.reportingLine}</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-medium mb-2">Document Metrics</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Word Count:</span>
                  <span className="font-medium">{document.metadata.wordCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">File Size:</span>
                  <span className="font-medium">{Math.round(document.fileSize / 1024)} KB</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Reading Time:</span>
                  <span className="font-medium">{document.metadata.estimatedReadingTime} min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Language:</span>
                  <span className="font-medium">{document.metadata.language}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Elements Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Document Structure Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: 'Title', value: document.structure.hasTitle },
              { label: 'Department', value: document.structure.hasDepartment },
              { label: 'Responsibilities', value: document.structure.hasResponsibilities },
              { label: 'Requirements', value: document.structure.hasRequirements },
              { label: 'Reporting', value: document.structure.hasReporting }
            ].map((item, idx) => (
              <div key={idx} className="text-center">
                <div className={`w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center ${
                  item.value ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  <CheckCircle className={`h-4 w-4 ${
                    item.value ? 'text-green-600' : 'text-red-600'
                  }`} />
                </div>
                <div className="text-xs font-medium">{item.label}</div>
              </div>
            ))}
          </div>
          
          <div className="mt-4 pt-4 border-t">
            <h5 className="font-medium mb-2">Identified Sections</h5>
            <div className="flex flex-wrap gap-2">
              {document.structure.sections.map((section, idx) => (
                <Badge key={idx} variant="outline" className="text-xs">
                  {section}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Content Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {document.sections.responsibilities.length > 0 && (
            <div>
              <h5 className="font-medium mb-2">Key Responsibilities ({document.sections.responsibilities.length})</h5>
              <ul className="text-sm space-y-1">
                {document.sections.responsibilities.slice(0, 5).map((resp, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                    {resp}
                  </li>
                ))}
                {document.sections.responsibilities.length > 5 && (
                  <li className="text-xs text-muted-foreground pl-4">
                    ... and {document.sections.responsibilities.length - 5} more
                  </li>
                )}
              </ul>
            </div>
          )}

          {document.sections.requirements.length > 0 && (
            <div>
              <h5 className="font-medium mb-2">Key Requirements ({document.sections.requirements.length})</h5>
              <ul className="text-sm space-y-1">
                {document.sections.requirements.slice(0, 3).map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                    {req}
                  </li>
                ))}
                {document.sections.requirements.length > 3 && (
                  <li className="text-xs text-muted-foreground pl-4">
                    ... and {document.sections.requirements.length - 3} more
                  </li>
                )}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Analysis List
        </Button>
        <div>
          <h2 className="text-2xl font-bold">{document.sections.jobTitle}</h2>
          <p className="text-muted-foreground">{document.sections.department} • {document.fileName}</p>
        </div>
      </div>

      {/* Status Indicators */}
      <div className="flex items-center gap-4">
        {validation && (
          <Badge className={
            validation.qualityLevel === 'Excellent' ? 'bg-green-100 text-green-800' :
            validation.qualityLevel === 'Good' ? 'bg-blue-100 text-blue-800' :
            validation.qualityLevel === 'Needs Work' ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }>
            {validation.qualityLevel} Quality
          </Badge>
        )}
        {validation?.isGarbage && (
          <Badge variant="destructive">
            Needs Regeneration
          </Badge>
        )}
        {roleLevel && (
          <Badge variant="outline">
            {roleLevel.level}
          </Badge>
        )}
      </div>

      {/* Detailed Analysis Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="quality" className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            Quality
          </TabsTrigger>
          <TabsTrigger value="hay" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Hay Method
          </TabsTrigger>
          <TabsTrigger value="mercer" className="flex items-center gap-2">
            <Award className="h-4 w-4" />
            Mercer IPE
          </TabsTrigger>
          <TabsTrigger value="work" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Work Categories
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {renderOverviewTab()}
        </TabsContent>

        <TabsContent value="quality" className="space-y-6">
          {validation ? (
            <QualityScoreBreakdown 
              validation={validation}
              jobTitle={document.sections.jobTitle}
            />
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Quality analysis not available</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="hay" className="space-y-6">
          {hayAnalysis ? (
            <HayMethodBreakdown 
              hayAnalysis={hayAnalysis}
              jobTitle={document.sections.jobTitle}
            />
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8 text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Hay Method analysis not available</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="mercer" className="space-y-6">
          {mercerAnalysis ? (
            <MercerIPEBreakdown 
              mercerAnalysis={mercerAnalysis}
              jobTitle={document.sections.jobTitle}
            />
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8 text-muted-foreground">
                  <Award className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Mercer IPE analysis not available</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="work" className="space-y-6">
          {workCategorization ? (
            <WorkCategorizationDetail
              categorization={workCategorization}
              onUpdate={() => {}} // Read-only in detailed view
            />
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Work categorization not available</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}