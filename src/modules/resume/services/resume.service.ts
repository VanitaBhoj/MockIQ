import { createHash } from 'node:crypto';
import path from 'node:path';
import { AuditAction, UserRole } from '../../../generated/prisma/client.js';
import { hasUserAccess } from '../../../auth/role-access.js';
import { AuditRepository } from '../../../auth/repositories/audit.repository.js';
import type { AuthContext } from '../../../auth/types/auth.types.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { env } from '../../../config/env.js';
import { AIService } from '../../../ai/services/ai.service.js';
import { resumeAnalysisPrompt } from '../../../ai/prompts/resume-analysis.prompts.js';
import {
  resumeAnalysisInputSchema,
  resumeAnalysisOutputSchema,
  type ResumeAnalysisAIInput,
  type ResumeAnalysisAIOutput,
} from '../../../ai/schemas/resume-analysis.schema.js';
import type { ResumeAnalysisDto, ResumeInterviewAnalysisDto, ResumeUploadResponseDto } from '../dto/resume.dto.js';
import { allowedResumeExtensions, allowedResumeMimeTypes } from '../middleware/resume-upload.middleware.js';
import {
  ResumeRepository,
  type CandidateProfileForResumeRecord,
  type ResumeAnalysisRecord,
} from '../repositories/resume.repository.js';
import { ResumeStorageService } from './resume-storage.service.js';
import { ResumeTextExtractionService } from './resume-text-extraction.service.js';

const jsonToStrings = (value: unknown): string[] => (Array.isArray(value) ? value.map(String).filter(Boolean) : []);

const clampScore = (value: number): number => Math.min(100, Math.max(0, Math.round(value)));

const uniqueStrings = (items: string[]): string[] => [...new Set(items.map((item) => item.trim()).filter(Boolean))];

const normalizeClientResumeText = (value: string | undefined): string | null => {
  if (!value) return null;

  const normalized = value.replace(/\u0000/g, ' ').replace(/\s+/g, ' ').trim();
  return normalized.length >= 50 ? normalized.slice(0, 30_000) : null;
};

const jsonArray = <T>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

const toAnalysisDto = (record: ResumeAnalysisRecord): ResumeAnalysisDto => ({
  id: record.id,
  resumeUploadId: record.resumeUploadId,
  role: record.primaryRole ?? jsonToStrings(record.recommendedRoles)[0] ?? 'Software Engineer',
  interviewType: record.interviewType,
  experienceLevel: record.experienceLevel,
  experience: jsonArray<ResumeAnalysisDto['experience'][number]>(record.experience),
  projects: jsonArray<ResumeAnalysisDto['projects'][number]>(record.projects),
  skills: jsonToStrings(record.skills ?? record.detectedSkills),
  certifications: jsonToStrings(record.certifications),
  summary: record.summary,
  detectedSkills: jsonToStrings(record.detectedSkills),
  missingSkills: jsonToStrings(record.missingSkills),
  projectStrengths: jsonToStrings(record.projectStrengths),
  improvementSuggestions: jsonToStrings(record.improvementSuggestions),
  recommendedRoles: jsonToStrings(record.recommendedRoles),
  interviewFocusAreas: jsonToStrings(record.interviewFocusAreas),
  resumeScore: record.resumeScore,
  createdAt: record.createdAt.toISOString(),
  aiMetadata: {
    provider: record.provider,
    model: record.model,
    promptVersion: record.promptVersion,
    timestamp: record.createdAt.toISOString(),
    confidence: Number(record.confidence),
    correlationId: record.aiCorrelationId,
    fallbackUsed: record.fallbackUsed,
  },
});

export class ResumeService {
  constructor(
    private readonly resumeRepository = new ResumeRepository(),
    private readonly storageService = new ResumeStorageService(),
    private readonly textExtractionService = new ResumeTextExtractionService(),
    private readonly aiService = new AIService(),
    private readonly auditRepository = new AuditRepository(),
  ) {}

  async uploadAndAnalyzeResume(
    candidateId: string,
    role: UserRole,
    file: Express.Multer.File | undefined,
    clientResumeText: string | undefined,
    context: AuthContext,
  ): Promise<ResumeUploadResponseDto> {
    if (!hasUserAccess(role)) {
      throw new HttpError(httpStatus.FORBIDDEN, 'RESUME_UPLOAD_FORBIDDEN', 'Only candidates can upload resumes.');
    }

    if (!file) {
      throw new HttpError(httpStatus.BAD_REQUEST, 'RESUME_FILE_REQUIRED', 'Resume file is required.');
    }

    this.validateFile(file);

    const candidate = await this.resumeRepository.findCandidateProfile(candidateId);

    if (!candidate) {
      throw new HttpError(httpStatus.NOT_FOUND, 'CANDIDATE_NOT_FOUND', 'Candidate was not found.');
    }

    const rawResumeText = normalizeClientResumeText(clientResumeText) ?? (await this.textExtractionService.extractText(file));
    const extractedText = normalizeClientResumeText(rawResumeText);
    if (!extractedText) {
      throw new HttpError(httpStatus.UNPROCESSABLE_ENTITY, 'RESUME_TEXT_TOO_SHORT', 'Resume text extraction produced too little readable text.');
    }
    const storedFile = await this.storageService.storePrivateResume({
      candidateId,
      originalFileName: file.originalname,
      buffer: file.buffer,
      mimeType: file.mimetype,
    });
    const upload = await this.resumeRepository.createUpload({
      candidateId,
      originalFileName: file.originalname,
      mimeType: file.mimetype,
      fileSizeBytes: file.size,
      storageProvider: storedFile.storageProvider,
      storageBucket: storedFile.storageBucket,
      storageKey: storedFile.storageKey,
      fileHash: storedFile.fileHash,
      extractedTextHash: createHash('sha256').update(extractedText).digest('hex'),
      extractedTextLength: extractedText.length,
    });
    const analysis = await this.analyzeAndStore(candidateId, candidate, upload.id, extractedText);

    await this.auditRepository.create({
      actorId: candidateId,
      action: AuditAction.CREATE,
      entityType: 'ResumeUpload',
      entityId: upload.id,
      description: 'Candidate resume uploaded and analyzed for interview preparation',
      metadata: {
        resumeUploadId: upload.id,
        resumeAnalysisId: analysis.id,
        mimeType: file.mimetype,
        fileSizeBytes: file.size,
        storageProvider: storedFile.storageProvider,
      },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    const analysisDto = toAnalysisDto(analysis);

    return {
      resumeUpload: {
        id: upload.id,
        originalFileName: upload.originalFileName,
        mimeType: upload.mimeType,
        fileSizeBytes: upload.fileSizeBytes,
        uploadedAt: upload.uploadedAt.toISOString(),
      },
      analysis: analysisDto,
      extractedResume: {
        interviewType: analysisDto.interviewType,
        ...this.toInterviewAnalysis(analysisDto, extractedText),
      },
    };
  }

  async getAnalysis(
    candidateId: string,
    role: UserRole,
    resumeUploadId: string | undefined,
  ): Promise<ResumeAnalysisDto> {
    if (!hasUserAccess(role)) {
      throw new HttpError(httpStatus.FORBIDDEN, 'RESUME_ANALYSIS_FORBIDDEN', 'Only candidates can view resume analysis.');
    }

    const analysis = resumeUploadId
      ? await this.resumeRepository.findAnalysisByCandidateAndUpload({ candidateId, resumeUploadId })
      : await this.resumeRepository.findLatestAnalysisByCandidate(candidateId);

    if (!analysis) {
      throw new HttpError(httpStatus.NOT_FOUND, 'RESUME_ANALYSIS_NOT_FOUND', 'Resume analysis was not found.');
    }

    return toAnalysisDto(analysis);
  }

  async analyzeResumeText(
    candidateId: string,
    role: UserRole,
    rawResumeText: string,
  ): Promise<ResumeInterviewAnalysisDto> {
    if (!hasUserAccess(role)) {
      throw new HttpError(httpStatus.FORBIDDEN, 'RESUME_ANALYSIS_FORBIDDEN', 'Only candidates can analyze resumes.');
    }

    const cleanResumeText = normalizeClientResumeText(rawResumeText);
    if (!cleanResumeText) {
      throw new HttpError(httpStatus.UNPROCESSABLE_ENTITY, 'RESUME_TEXT_TOO_SHORT', 'Resume text must contain at least 50 readable characters.');
    }

    const candidate = await this.resumeRepository.findCandidateProfile(candidateId);
    if (!candidate) {
      throw new HttpError(httpStatus.NOT_FOUND, 'CANDIDATE_NOT_FOUND', 'Candidate was not found.');
    }

    const aiResult = await this.generateResumeAnalysis(candidateId, candidate, cleanResumeText);
    const output = this.keepOnlyResumeEvidence(aiResult.output, cleanResumeText);

    return this.toInterviewAnalysis(output, cleanResumeText);
  }

  private async analyzeAndStore(
    candidateId: string,
    candidate: CandidateProfileForResumeRecord,
    resumeUploadId: string,
    resumeText: string,
  ): Promise<ResumeAnalysisRecord> {
    const aiResult = await this.generateResumeAnalysis(candidateId, candidate, resumeText);
    const output = this.keepOnlyResumeEvidence(aiResult.output, resumeText);
    const confidence = aiResult.fallbackUsed ? 0.55 : this.estimateConfidence(output);

    return this.resumeRepository.createAnalysis({
      resumeUploadId,
      candidateId,
      aiCorrelationId: aiResult.correlationId,
      provider: aiResult.provider,
      model: aiResult.model,
      promptVersion: aiResult.promptVersion,
      summary: output.summary,
      primaryRole: output.role,
      interviewType: output.interviewType,
      experienceLevel: output.experienceLevel,
      experience: output.experience,
      projects: output.projects,
      skills: output.skills,
      certifications: output.certifications,
      detectedSkills: output.detectedSkills,
      missingSkills: output.missingSkills,
      projectStrengths: output.projectStrengths,
      improvementSuggestions: output.improvementSuggestions,
      recommendedRoles: output.recommendedRoles,
      interviewFocusAreas: output.interviewFocusAreas,
      resumeScore: output.resumeScore,
      confidence,
      fallbackUsed: aiResult.fallbackUsed,
    });
  }

  private generateResumeAnalysis(
    candidateId: string,
    candidate: CandidateProfileForResumeRecord,
    resumeText: string,
  ) {
    const input = this.buildAIInput(candidate, resumeText);

    return this.aiService.generateStructuredOutput({
      actorId: candidateId,
      feature: resumeAnalysisPrompt.feature,
      prompt: resumeAnalysisPrompt,
      input,
      inputSchema: resumeAnalysisInputSchema,
      outputSchema: resumeAnalysisOutputSchema,
      fallbackOutput: () => this.buildFallbackOutput(input),
      businessValidator: this.validateAIOutput,
      fallbackBusinessValidator: this.validateAIOutput,
      temperature: 0.2,
    });
  }

  private validateFile(file: Express.Multer.File): void {
    const extension = path.extname(file.originalname).toLowerCase();

    if (file.size > env.RESUME_MAX_FILE_SIZE_BYTES) {
      throw new HttpError(httpStatus.UNPROCESSABLE_ENTITY, 'RESUME_FILE_TOO_LARGE', 'Resume file exceeds the configured size limit.');
    }

    if (!allowedResumeMimeTypes.has(file.mimetype) || !allowedResumeExtensions.has(extension)) {
      throw new HttpError(httpStatus.UNPROCESSABLE_ENTITY, 'INVALID_RESUME_FILE_TYPE', 'Resume must be a PDF, DOC, or DOCX file.');
    }
  }

  private buildAIInput(candidate: CandidateProfileForResumeRecord, resumeText: string): ResumeAnalysisAIInput {
    return {
      resumeText,
      candidateProfile: {
        fullName: candidate.fullName,
        targetRole: null,
        targetInterviewType: null,
        education: null,
        experienceLevel: null,
        skills: [],
      },
    };
  }

  private buildFallbackOutput(input: ResumeAnalysisAIInput): ResumeAnalysisAIOutput {
    const detectedSkills = this.detectSkills(input.resumeText);
    const recommendedRoles = this.recommendRoles(input, detectedSkills);
    const role = recommendedRoles[0] ?? 'Professional';
    const missingSkills = this.inferMissingSkills(role, detectedSkills);
    const score = clampScore(45 + Math.min(detectedSkills.length, 10) * 4 + (input.resumeText.length > 1500 ? 10 : 0));

    return {
      role,
      interviewType: this.inferInterviewType(role),
      experienceLevel: this.estimateExperienceLevel(input.resumeText),
      experience: [],
      projects: this.extractProjects(input.resumeText),
      skills: detectedSkills,
      certifications: this.extractCertifications(input.resumeText),
      summary:
        'AI resume analysis was unavailable, so deterministic interview-preparation guidance was generated from extracted resume text and candidate profile signals.',
      detectedSkills,
      missingSkills,
      projectStrengths: this.detectProjectStrengths(input.resumeText),
      improvementSuggestions: [
        'Add measurable project outcomes where possible.',
        'Make technical contributions easy to connect to interview stories.',
        'Prepare concise explanations for the strongest listed projects.',
      ],
      recommendedRoles,
      interviewFocusAreas: uniqueStrings([
        ...missingSkills.slice(0, 4),
        'Project deep dives',
        'Behavioral examples from resume experience',
      ]).slice(0, 8),
      resumeScore: score,
    };
  }

  private detectSkills(resumeText: string): string[] {
    const knownSkills = [
      { label: 'JavaScript', aliases: ['javascript', 'js'] },
      { label: 'TypeScript', aliases: ['typescript', 'ts'] },
      { label: 'React', aliases: ['react', 'react.js', 'reactjs'] },
      { label: 'Node.js', aliases: ['node.js', 'nodejs', 'node js'] },
      { label: 'Express', aliases: ['express', 'express.js'] },
      { label: 'PostgreSQL', aliases: ['postgresql', 'postgres'] },
      { label: 'SQL', aliases: ['sql'] },
      { label: 'Prisma', aliases: ['prisma'] },
      { label: 'Python', aliases: ['python'] },
      { label: 'Java', aliases: ['java'] },
      { label: 'C++', aliases: ['c++', 'cpp'] },
      { label: 'C#', aliases: ['c#', 'c sharp'] },
      { label: 'Go', aliases: ['golang'] },
      { label: 'PHP', aliases: ['php'] },
      { label: 'Ruby', aliases: ['ruby'] },
      { label: 'Kotlin', aliases: ['kotlin'] },
      { label: 'Swift', aliases: ['swift'] },
      { label: 'AWS', aliases: ['aws', 'amazon web services'] },
      { label: 'Docker', aliases: ['docker'] },
      { label: 'REST APIs', aliases: ['rest api', 'rest apis', 'restful'] },
      { label: 'MongoDB', aliases: ['mongodb', 'mongo'] },
      { label: 'Git', aliases: ['git', 'github'] },
      { label: 'Data Analysis', aliases: ['data analysis', 'analytics'] },
      { label: 'Machine Learning', aliases: ['machine learning', 'ml'] },
      { label: 'Microsoft Excel', aliases: ['microsoft excel', 'ms excel', 'excel'] },
      { label: 'Power BI', aliases: ['power bi', 'powerbi'] },
      { label: 'Tableau', aliases: ['tableau'] },
      { label: 'Google Analytics', aliases: ['google analytics'] },
      { label: 'Digital Marketing', aliases: ['digital marketing'] },
      { label: 'SEO', aliases: ['search engine optimization', 'seo'] },
      { label: 'Content Marketing', aliases: ['content marketing'] },
      { label: 'Salesforce', aliases: ['salesforce'] },
      { label: 'CRM', aliases: ['customer relationship management', 'crm'] },
      { label: 'Market Research', aliases: ['market research'] },
      { label: 'Financial Analysis', aliases: ['financial analysis', 'financial modeling'] },
      { label: 'Accounting', aliases: ['accounting', 'bookkeeping'] },
      { label: 'Recruitment', aliases: ['recruitment', 'recruiting', 'talent acquisition'] },
      { label: 'Human Resources', aliases: ['human resources', 'hr operations'] },
      { label: 'Project Management', aliases: ['project management'] },
      { label: 'Product Management', aliases: ['product management'] },
      { label: 'Agile', aliases: ['agile'] },
      { label: 'Scrum', aliases: ['scrum'] },
      { label: 'Figma', aliases: ['figma'] },
      { label: 'Adobe Photoshop', aliases: ['photoshop', 'adobe photoshop'] },
      { label: 'AutoCAD', aliases: ['autocad'] },
      { label: 'Customer Service', aliases: ['customer service', 'customer support'] },
      { label: 'Communication', aliases: ['communication skills', 'communication'] },
      { label: 'Leadership', aliases: ['leadership', 'team leadership'] },
      { label: 'Next.js', aliases: ['next.js', 'nextjs', 'next js'] },
      { label: 'Angular', aliases: ['angular'] },
      { label: 'Vue.js', aliases: ['vue.js', 'vuejs', 'vue js'] },
      { label: 'Django', aliases: ['django'] },
      { label: 'Flask', aliases: ['flask'] },
      { label: 'Spring', aliases: ['spring boot', 'spring framework'] },
      { label: 'MySQL', aliases: ['mysql'] },
      { label: 'Redis', aliases: ['redis'] },
      { label: 'Firebase', aliases: ['firebase'] },
      { label: 'Kubernetes', aliases: ['kubernetes', 'k8s'] },
      { label: 'Postman', aliases: ['postman'] },
      { label: 'Jira', aliases: ['jira'] },
    ];
    const normalizedText = ` ${this.normalizeEvidence(resumeText)} `;
    const detected = knownSkills
      .filter((skill) => skill.aliases.some((alias) => normalizedText.includes(` ${this.normalizeEvidence(alias)} `)))
      .map((skill) => skill.label);

    return uniqueStrings(detected).slice(0, 20);
  }

  private inferMissingSkills(targetRole: string | null, detectedSkills: string[]): string[] {
    const detected = new Set(detectedSkills.map((skill) => skill.toLowerCase()));
    const role = targetRole?.toLowerCase() ?? '';
    const expected = role.includes('frontend')
      ? ['React fundamentals', 'JavaScript depth', 'UI system design']
      : role.includes('data')
        ? ['SQL case practice', 'Data storytelling', 'Statistics fundamentals']
        : role.includes('marketing')
          ? ['Campaign strategy', 'Analytics reporting', 'Audience research']
          : role.includes('sales')
            ? ['Discovery calls', 'Objection handling', 'Pipeline management']
            : role.includes('human resources')
              ? ['Behavioral interviewing', 'HR operations', 'Stakeholder communication']
              : role.includes('financial') || role.includes('accountant')
                ? ['Financial case practice', 'Excel modeling', 'Business communication']
                : role.includes('project') || role.includes('product')
                  ? ['Prioritization cases', 'Stakeholder management', 'Delivery metrics']
                  : role.includes('developer') || role.includes('engineer')
                    ? ['System design basics', 'Problem solving', 'Technical communication']
                    : ['Role-specific case practice', 'Behavioral examples', 'Clear communication'];

    return expected.filter((skill) => !detected.has(skill.toLowerCase())).slice(0, 6);
  }

  private recommendRoles(input: ResumeAnalysisAIInput, detectedSkills: string[]): string[] {
    const evidence = `${input.resumeText} ${detectedSkills.join(' ')}`.toLowerCase();
    const roleRules = [
      { role: 'Frontend Developer', terms: ['frontend developer', 'react', 'responsive design', 'html css'] },
      { role: 'Backend Developer', terms: ['backend developer', 'node.js', 'express', 'rest api', 'server-side'] },
      { role: 'Full Stack Developer', terms: ['full stack', 'fullstack', 'mern', 'mean stack'] },
      { role: 'Data Analyst', terms: ['data analyst', 'power bi', 'tableau', 'data analysis', 'dashboard'] },
      { role: 'Data Scientist', terms: ['data scientist', 'machine learning', 'predictive modeling', 'statistics'] },
      { role: 'UI/UX Designer', terms: ['ui/ux', 'ux designer', 'user experience', 'figma', 'wireframe'] },
      { role: 'Digital Marketing Specialist', terms: ['digital marketing', 'seo', 'content marketing', 'google analytics'] },
      { role: 'Sales Professional', terms: ['sales executive', 'business development', 'lead generation', 'salesforce', 'crm'] },
      { role: 'Human Resources Professional', terms: ['human resources', 'hr executive', 'recruitment', 'talent acquisition'] },
      { role: 'Product Manager', terms: ['product manager', 'product management', 'product roadmap', 'user stories'] },
      { role: 'Project Manager', terms: ['project manager', 'project management', 'pmp', 'scrum master'] },
      { role: 'Financial Analyst', terms: ['financial analyst', 'financial modeling', 'valuation', 'investment analysis'] },
      { role: 'Accountant', terms: ['accountant', 'accounting', 'bookkeeping', 'taxation', 'tally'] },
      { role: 'Mechanical Engineer', terms: ['mechanical engineer', 'solidworks', 'mechanical design', 'thermodynamics'] },
      { role: 'Civil Engineer', terms: ['civil engineer', 'structural design', 'construction management', 'autocad civil'] },
      { role: 'Electrical Engineer', terms: ['electrical engineer', 'circuit design', 'plc', 'power systems'] },
      { role: 'Customer Support Specialist', terms: ['customer support', 'customer service', 'help desk', 'client support'] },
      { role: 'Operations Executive', terms: ['operations executive', 'operations management', 'supply chain', 'logistics'] },
      { role: 'Teacher', terms: ['teacher', 'teaching', 'curriculum', 'classroom management'] },
      { role: 'Graphic Designer', terms: ['graphic designer', 'photoshop', 'illustrator', 'visual design'] },
    ];
    const ranked = roleRules
      .map((rule) => ({ role: rule.role, score: rule.terms.filter((term) => evidence.includes(term)).length }))
      .filter((result) => result.score > 0)
      .sort((left, right) => right.score - left.score)
      .map((result) => result.role);

    return uniqueStrings([
      ...ranked,
      'Professional',
    ]).slice(0, 5);
  }

  private inferInterviewType(role: string): string {
    const normalized = role.toLowerCase();

    if (/developer|engineer|data|designer|accountant/.test(normalized)) return 'Technical Interview';
    if (/product|project|financial|operations/.test(normalized)) return 'Case Study Interview';
    if (/sales|marketing|human resources|customer|teacher/.test(normalized)) return 'Behavioral Interview';
    return 'Mixed Interview';
  }

  private estimateExperienceLevel(resumeText: string): string {
    const explicit = resumeText.match(/(?:over\s+|more than\s+)?(\d+(?:\.\d+)?)\+?\s*(years?|yrs?)\s+(?:of\s+)?experience/i);
    if (explicit) {
      const years = Number(explicit[1]);
      return `${years}${resumeText.slice(explicit.index, (explicit.index ?? 0) + explicit[0].length).includes('+') ? '+' : ''} ${years === 1 ? 'year' : 'years'}`;
    }

    const workSection = resumeText.match(/(?:work\s+experience|professional\s+experience|employment|internship)([\s\S]{0,8000})/i)?.[1] ?? '';
    const currentYear = new Date().getFullYear();
    const ranges = [...workSection.matchAll(/\b((?:19|20)\d{2})\s*(?:-|–|—|to)\s*(present|current|(?:19|20)\d{2})\b/gi)];
    const longestMonths = ranges.reduce((longest, match) => {
      const start = Number(match[1]);
      const endValue = match[2] ?? '';
      const end = /present|current/i.test(endValue) ? currentYear : Number(endValue);
      return Math.max(longest, Math.max(0, end - start) * 12);
    }, 0);

    if (longestMonths >= 12) {
      const years = Math.floor(longestMonths / 12);
      return `${years}${years >= 5 ? '+' : ''} ${years === 1 ? 'year' : 'years'}`;
    }

    return /(intern|trainee|apprentice)/i.test(workSection) ? 'Entry level' : 'Fresher';
  }

  private extractProjects(resumeText: string): ResumeAnalysisAIOutput['projects'] {
    const patterns = [
      /(?:projects?|project name)\s*[:\-]?\s*([a-z0-9][a-z0-9 +#._\-/]{2,100}?)(?=\s+(?:built|developed|created|designed|implemented|using|technologies|tech stack)|[.;|])/gi,
      /(?:built|developed|created|designed|implemented)\s+(?:an?\s+)?([a-z0-9][a-z0-9 +#._\-/]{2,100}?)\s+using\b/gi,
    ];
    const names = patterns.flatMap((pattern) => [...resumeText.matchAll(pattern)].map((match) => match[1]))
      .filter((name): name is string => Boolean(name));

    return uniqueStrings(names)
      .slice(0, 8)
      .map((name) => ({ name, description: '', technologies: [] }));
  }

  private keepOnlyResumeEvidence(
    output: ResumeAnalysisAIOutput,
    resumeText: string,
  ): ResumeAnalysisAIOutput {
    const skills = uniqueStrings([...output.skills, ...output.detectedSkills])
      .filter((skill) => this.isSkillMentioned(resumeText, skill))
      .slice(0, 30);
    const normalizedResume = this.normalizeEvidence(resumeText);
    const projects = output.projects
      .filter((project) => {
        const normalizedName = this.normalizeEvidence(project.name);
        return normalizedName.length >= 3 && normalizedResume.includes(normalizedName);
      })
      .map((project) => ({
        ...project,
        technologies: project.technologies.filter((technology) => this.isSkillMentioned(resumeText, technology)),
      }));
    const certifications = output.certifications.filter((certification) => {
      const normalized = this.normalizeEvidence(certification);
      return normalized.length >= 2 && normalizedResume.includes(normalized);
    });

    return {
      ...output,
      experienceLevel: this.estimateExperienceLevel(resumeText),
      projects,
      skills,
      detectedSkills: skills,
      certifications,
    };
  }

  private toInterviewAnalysis(
    output: Pick<ResumeAnalysisAIOutput, 'role' | 'experienceLevel' | 'projects' | 'skills' | 'certifications'>,
    cleanResumeText: string,
  ): ResumeInterviewAnalysisDto {
    const categories = this.categorizeTechnicalSkills(output.skills);

    return {
      role: output.role,
      experience: output.experienceLevel,
      cleanResumeText,
      projects: output.projects.map((project) => ({
        name: project.name,
        description: project.description,
        techStack: project.technologies,
      })),
      skills: categories,
      certifications: output.certifications,
    };
  }

  private categorizeTechnicalSkills(skills: string[]): ResumeInterviewAnalysisDto['skills'] {
    const languageNames = new Set(['javascript', 'typescript', 'python', 'java', 'c', 'c++', 'c#', 'go', 'ruby', 'php', 'swift', 'kotlin', 'sql', 'html', 'css']);
    const frameworkNames = new Set(['react', 'angular', 'vue', 'next js', 'node js', 'express', 'django', 'flask', 'spring', 'laravel', 'prisma']);
    const databaseNames = new Set(['postgresql', 'mysql', 'mongodb', 'sqlite', 'oracle', 'redis', 'sql server', 'firebase']);
    const toolNames = new Set(['git', 'github', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'figma', 'tableau', 'power bi', 'jira', 'postman', 'autocad', 'adobe photoshop']);
    const result: ResumeInterviewAnalysisDto['skills'] = {
      languages: [],
      frameworks: [],
      databases: [],
      tools: [],
      otherSkills: [],
    };

    for (const skill of skills) {
      const normalized = this.normalizeEvidence(skill);
      if (languageNames.has(normalized)) result.languages.push(skill);
      else if (frameworkNames.has(normalized)) result.frameworks.push(skill);
      else if (databaseNames.has(normalized)) result.databases.push(skill);
      else if (toolNames.has(normalized)) result.tools.push(skill);
      else result.otherSkills.push(skill);
    }

    return result;
  }

  private extractCertifications(resumeText: string): string[] {
    const matches = [...resumeText.matchAll(/(?:certification|certified)\s*[:\-]?\s*([^.;|]{3,120})/gi)];
    return uniqueStrings(matches.map((match) => match[1]).filter((name): name is string => Boolean(name))).slice(0, 20);
  }

  private isSkillMentioned(resumeText: string, skill: string): boolean {
    const aliases: Record<string, string[]> = {
      javascript: ['javascript', 'js'],
      typescript: ['typescript'],
      react: ['react', 'reactjs', 'react js'],
      'node js': ['node js', 'nodejs'],
      'next js': ['next js', 'nextjs'],
      'vue js': ['vue js', 'vuejs'],
      go: ['go', 'golang'],
      'rest apis': ['rest api', 'restful'],
      postgresql: ['postgresql', 'postgres'],
      'microsoft excel': ['microsoft excel', 'ms excel', 'excel'],
      'power bi': ['power bi', 'powerbi'],
      seo: ['seo', 'search engine optimization'],
      crm: ['crm', 'customer relationship management'],
      recruitment: ['recruitment', 'recruiting', 'talent acquisition'],
      'human resources': ['human resources', 'hr operations'],
      'adobe photoshop': ['adobe photoshop', 'photoshop'],
    };
    const normalizedResume = ` ${this.normalizeEvidence(resumeText)} `;
    const normalizedSkill = this.normalizeEvidence(skill);
    const candidates = aliases[normalizedSkill] ?? [normalizedSkill];

    return candidates.some((alias) => normalizedResume.includes(` ${this.normalizeEvidence(alias)} `));
  }

  private normalizeEvidence(value: string): string {
    return value.toLowerCase().replace(/[^a-z0-9+#]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  private detectProjectStrengths(resumeText: string): string[] {
    const strengths: string[] = [];

    if (/\b(api|backend|server|database)\b/i.test(resumeText)) {
      strengths.push('Backend or API project experience is visible.');
    }

    if (/\b(react|frontend|ui|dashboard)\b/i.test(resumeText)) {
      strengths.push('Frontend or user-facing project work is visible.');
    }

    if (/\b(optimized|improved|reduced|increased|deployed|scaled)\b/i.test(resumeText)) {
      strengths.push('The resume includes impact-oriented project language.');
    }

    return strengths.length > 0 ? strengths.slice(0, 6) : ['The resume includes project material that can be prepared for interview discussion.'];
  }

  private validateAIOutput(output: ResumeAnalysisAIOutput): void {
    const restrictedDecisionLanguage =
      /\b(should|should not|must|must not|is|is not|looks|seems)\s+(be\s+)?(hired|rejected|shortlisted|selected|eligible|ineligible)\b|\b(pass|fail)\s+(the\s+)?(interview|candidate|screen|round)\b|\b(hiring|selection)\s+(decision|recommendation|eligibility)\b/i;
    const combined = [
      output.summary,
      output.role,
      output.interviewType,
      output.experienceLevel,
      ...output.skills,
      ...output.certifications,
      ...output.experience.flatMap((item) => [item.title, item.company, item.duration, ...item.responsibilities]),
      ...output.projects.flatMap((item) => [item.name, item.description, ...item.technologies]),
      ...output.detectedSkills,
      ...output.missingSkills,
      ...output.projectStrengths,
      ...output.improvementSuggestions,
      ...output.recommendedRoles,
      ...output.interviewFocusAreas,
    ].join(' ');

    if (restrictedDecisionLanguage.test(combined)) {
      throw new Error('Resume analysis must not include hiring eligibility language.');
    }
  }

  private estimateConfidence(output: ResumeAnalysisAIOutput): number {
    return Math.min(0.95, Math.round((0.65 + output.detectedSkills.length * 0.02) * 100) / 100);
  }
}
