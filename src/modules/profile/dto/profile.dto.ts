export type CandidateProfileDto = {
  education: string | null;
  experienceLevel: string | null;
  skills: string[];
  resumeSummary: string | null;
  preferredRole: string | null;
  targetCompany: string | null;
  targetInterviewType: string | null;
  profileCompletion: number;
};

export type ProfileDto = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  status: string;
  candidateProfile: CandidateProfileDto | null;
};

export type UpdateProfileDto = {
  fullName?: string;
  education?: string | null;
  experienceLevel?: string | null;
  skills?: string[];
  resumeSummary?: string | null;
  preferredRole?: string | null;
  targetCompany?: string | null;
  targetInterviewType?: string | null;
};
