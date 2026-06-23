import { z } from 'zod';

const feedbackListSchema = z.array(z.string().trim().min(2).max(180)).min(1).max(12);

const experienceSchema = z.object({
  title: z.string().trim().min(1).max(160),
  company: z.string().trim().max(160),
  duration: z.string().trim().max(100),
  responsibilities: z.array(z.string().trim().min(2).max(300)).max(8),
});

const projectSchema = z.object({
  name: z.string().trim().min(1).max(180),
  description: z.string().trim().max(600),
  technologies: z.array(z.string().trim().min(1).max(80)).max(15),
});

export const resumeAnalysisInputSchema = z
  .object({
    resumeText: z.string().trim().min(50).max(30000),
    candidateProfile: z.object({
      fullName: z.string().trim().min(1).max(150),
      targetRole: z.string().nullable(),
      targetInterviewType: z.string().nullable(),
      education: z.string().nullable(),
      experienceLevel: z.string().nullable(),
      skills: z.array(z.string()),
    }),
  })
  .strict();

export const resumeAnalysisOutputSchema = z
  .object({
    role: z.string().trim().min(2).max(160),
    interviewType: z.string().trim().min(2).max(80),
    experienceLevel: z.string().trim().min(2).max(80),
    experience: z.array(experienceSchema).max(12),
    projects: z.array(projectSchema).max(15),
    skills: z.array(z.string().trim().min(1).max(80)).max(30),
    certifications: z.array(z.string().trim().min(2).max(180)).max(20),
    summary: z.string().trim().min(20).max(1200),
    detectedSkills: z.array(z.string().trim().min(1).max(180)).max(30),
    missingSkills: feedbackListSchema,
    projectStrengths: feedbackListSchema,
    improvementSuggestions: feedbackListSchema,
    recommendedRoles: feedbackListSchema,
    interviewFocusAreas: feedbackListSchema,
    resumeScore: z.number().int().min(0).max(100),
  })
  .strict();

export type ResumeAnalysisAIInput = z.infer<typeof resumeAnalysisInputSchema>;
export type ResumeAnalysisAIOutput = z.infer<typeof resumeAnalysisOutputSchema>;
