export type PlacementContentCategory =
  | 'APTITUDE'
  | 'TECHNICAL'
  | 'HR'
  | 'RESUME'
  | 'ROADMAP'
  | 'COMPANY_PREP'
  | 'ANNOUNCEMENT';

export type PlacementContentType = 'TEXT' | 'PDF' | 'VIDEO_LINK' | 'IMAGE' | 'LINK';

export type PlacementContent = {
  id: string;
  title: string;
  description: string;
  category: PlacementContentCategory;
  contentType: PlacementContentType;
  fileUrl: string | null;
  textContent: string | null;
  isActive: boolean;
  uploadedBy: { id: string; fullName: string };
  createdAt: string;
  updatedAt: string;
};

export type PlacementContentPayload = {
  title: string;
  description: string;
  category: PlacementContentCategory;
  contentType: PlacementContentType;
  fileUrl: string | null;
  textContent: string | null;
  isActive: boolean;
};
