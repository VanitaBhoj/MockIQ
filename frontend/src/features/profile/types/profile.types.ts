export type CandidateProfile = {
  education: string | null;
  experienceLevel: string | null;
  skills: string[];
  resumeSummary: string | null;
  preferredRole: string | null;
  targetCompany: string | null;
  targetInterviewType: string | null;
  profileCompletion: number;
};

export type Profile = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  status: string;
  candidateProfile: CandidateProfile | null;
};

export type UpdateProfilePayload = {
  fullName?: string;
  education?: string | null;
  experienceLevel?: string | null;
  skills?: string[];
  resumeSummary?: string | null;
  preferredRole?: string | null;
  targetCompany?: string | null;
  targetInterviewType?: string | null;
};
