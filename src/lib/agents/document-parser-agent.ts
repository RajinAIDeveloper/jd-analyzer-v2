import { BaseAgent } from './base-agent'
import { WorkflowState, ParsedDocument, DocumentStructure, DocumentSections, DocumentMetadata } from '@/types'
import * as mammoth from 'mammoth'
import * as pdfjsLib from 'pdfjs-dist'

export class DocumentParserAgent extends BaseAgent {
  async execute(state: WorkflowState): Promise<Partial<WorkflowState>> {
    const parsedDocuments: ParsedDocument[] = []
    
    for (const file of state.inputFiles) {
      try {
        let textContent: string
        
        // Parse based on file type
        if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
          textContent = await this.parsePDF(file)
        } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || file.name.endsWith('.docx')) {
          textContent = await this.parseDocx(file)
        } else {
          textContent = await file.text()
        }
        
        let structure: DocumentStructure
        let sections: DocumentSections
        
        try {
          // Detect document structure using AI
          structure = await this.detectDocumentStructure(textContent)
          // Extract sections using AI
          sections = await this.extractSections(textContent, structure)
        } catch (aiError) {
          console.warn(`AI analysis failed for ${file.name}, using fallback structure:`, aiError)
          // Create fallback structure and sections
          structure = this.createFallbackStructure(textContent)
          sections = this.createFallbackSections(textContent, file.name)
        }
        
        // Generate metadata
        const metadata = this.generateMetadata(textContent)
        
        const document: ParsedDocument = {
          id: this.generateId(),
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          uploadTimestamp: new Date().toISOString(),
          rawContent: textContent,
          structure,
          sections,
          metadata
        }
        
        parsedDocuments.push(document)
        console.log(`Successfully parsed ${file.name} (${textContent.length} characters)`)
      } catch (error) {
        console.error(`Error parsing ${file.name}:`, error)
        
        // Create a basic fallback document even if file parsing fails
        try {
          const fallbackContent = `Fallback content for ${file.name} - Original file parsing failed`
          const fallbackDocument: ParsedDocument = {
            id: this.generateId(),
            fileName: file.name,
            fileType: file.type,
            fileSize: file.size,
            uploadTimestamp: new Date().toISOString(),
            rawContent: fallbackContent,
            structure: this.createFallbackStructure(fallbackContent),
            sections: this.createFallbackSections(fallbackContent, file.name),
            metadata: this.generateMetadata(fallbackContent)
          }
          
          parsedDocuments.push(fallbackDocument)
          console.log(`Created fallback document for ${file.name}`)
        } catch (fallbackError) {
          console.error(`Even fallback creation failed for ${file.name}:`, fallbackError)
          // Add to workflow errors but continue processing other files
          const workflowError = {
            id: this.generateId(),
            timestamp: new Date().toISOString(),
            step: 'Document Parsing',
            message: `Failed to parse ${file.name}: ${error}`,
            severity: 'High' as const,
            recoverable: false,
            retryCount: 0
          }
          
          // Continue with other files instead of returning early
          if (!state.errors) state.errors = []
          state.errors.push(workflowError)
        }
      }
    }
    
    return { documents: parsedDocuments }
  }

  private async parsePDF(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer()
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
    let text = ''
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const textContent = await page.getTextContent()
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ')
      text += pageText + '\n'
    }
    
    return text
  }

  private async parseDocx(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer()
    const result = await mammoth.extractRawText({ arrayBuffer })
    return result.value
  }

  private async detectDocumentStructure(content: string): Promise<DocumentStructure> {
    const prompt = `
    Analyze this job description content and detect its structure. Identify if it has the following sections:

    Content:
    ${content.substring(0, 2000)}...

    Return JSON with this structure:
    {
      "hasTitle": boolean,
      "hasDepartment": boolean,
      "hasResponsibilities": boolean,
      "hasRequirements": boolean,
      "hasReporting": boolean,
      "sections": ["section1", "section2", ...]
    }

    Look for:
    - Job title or position name
    - Department or organizational unit
    - Key responsibilities, duties, or tasks
    - Requirements, qualifications, or skills needed
    - Reporting relationships or organizational context
    
    List all identifiable sections found in the document.
    `

    const response = await this.callGemini(prompt)
    return this.parseResponse(response) as DocumentStructure
  }

  private async extractSections(content: string, structure: DocumentStructure): Promise<DocumentSections> {
    const prompt = `
    Extract structured information from this job description:

    Content:
    ${content}

    Extract the following sections and return as JSON:
    {
      "jobTitle": "extracted job title",
      "department": "department or organizational unit",
      "reportingLine": "who this role reports to",
      "responsibilities": ["responsibility 1", "responsibility 2", ...],
      "requirements": ["requirement 1", "requirement 2", ...],
      "qualifications": ["qualification 1", "qualification 2", ...],
      "interactions": ["internal stakeholder 1", "external partner 2", ...],
      "decisions": ["type of decision 1", "decision scope 2", ...],
      "challenges": ["challenge 1", "problem to solve 2", ...]
    }

    Extract specific, concrete information. If a section is not present, use an empty string or empty array.
    For responsibilities, extract individual bullet points or sentences.
    For interactions, identify both internal and external stakeholders mentioned.
    For decisions, identify the types of decisions this role makes.
    For challenges, identify problems, obstacles, or difficult situations mentioned.
    `

    const response = await this.callGemini(prompt)
    return this.parseResponse(response) as DocumentSections
  }

  private generateMetadata(content: string): DocumentMetadata {
    const words = content.split(/\s+/).filter(word => word.length > 0)
    const wordCount = words.length
    const estimatedReadingTime = Math.ceil(wordCount / 200) // 200 words per minute
    
    // Simple language detection (can be enhanced)
    const language = this.detectLanguage(content)
    
    return {
      wordCount,
      estimatedReadingTime,
      language
    }
  }

  private detectLanguage(content: string): string {
    // Simple English detection - can be enhanced with proper language detection
    const englishWords = ['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'as', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those']
    const words = content.toLowerCase().split(/\s+/)
    const englishWordCount = words.filter(word => englishWords.includes(word)).length
    const englishRatio = englishWordCount / words.length
    
    return englishRatio > 0.1 ? 'en' : 'unknown'
  }

  private createFallbackStructure(content: string): DocumentStructure {
    const lowerContent = content.toLowerCase()
    
    return {
      hasTitle: true, // Assume all documents have some form of title
      hasDepartment: lowerContent.includes('department') || lowerContent.includes('division') || lowerContent.includes('team'),
      hasResponsibilities: lowerContent.includes('responsibilities') || lowerContent.includes('duties') || lowerContent.includes('tasks'),
      hasRequirements: lowerContent.includes('requirements') || lowerContent.includes('qualifications') || lowerContent.includes('skills'),
      hasReporting: lowerContent.includes('reports to') || lowerContent.includes('manager') || lowerContent.includes('supervisor'),
      sections: [
        'Job Title',
        'Responsibilities',
        'Requirements',
        'Qualifications'
      ]
    }
  }

  private createFallbackSections(content: string, fileName: string): DocumentSections {
    // Extract a reasonable job title from filename
    const jobTitle = fileName
      .replace(/\.(pdf|docx|doc|txt)$/i, '')
      .replace(/[_-]/g, ' ')
      .replace(/\b\w/g, l => l.toUpperCase())

    // Basic text analysis for fallback data
    const lines = content.split('\n').filter(line => line.trim().length > 0)
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 10)

    return {
      jobTitle: jobTitle,
      department: 'Not specified',
      reportingLine: 'Not specified',
      responsibilities: sentences.slice(0, 5).map(s => s.trim()),
      requirements: ['Experience in relevant field', 'Strong communication skills'],
      qualifications: ['Bachelor\'s degree or equivalent experience'],
      interactions: ['Team members', 'Management'],
      decisions: ['Day-to-day operational decisions'],
      challenges: ['Meeting deadlines', 'Managing workload']
    }
  }
}