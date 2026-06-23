import 'dotenv/config';
import bcrypt from 'bcrypt';
import { disconnectDatabase } from '../src/database/prisma.js';
import { prismaService } from '../src/database/prisma.service.js';
import {
  AuditAction,
  DifficultyLevel,
  EvaluationStatus,
  InterviewTemplateStatus,
  InterviewSessionStatus,
  PracticeTaskPriority,
  QuestionCategory,
  QuestionStatus,
  QuestionType,
  UserRole,
  UserStatus,
  type PrismaClient,
} from '../src/generated/prisma/client.js';

const DEV_PASSWORD = 'Password123';

const seedUsers = [
  {
    email: 'candidate1@interviewiq.dev',
    fullName: 'Aarav Sharma',
    role: UserRole.CANDIDATE,
    profile: {
      education: 'B.Tech Computer Science',
      experienceLevel: 'Fresher',
      targetRole: 'Backend Developer',
      targetCompany: 'TCS',
      targetInterviewType: 'Technical',
      skills: ['TypeScript', 'Node.js', 'PostgreSQL'],
      resumeSummary: 'Backend-focused student developer with project experience in REST APIs.',
      profileCompletion: 100,
    },
  },
  {
    email: 'candidate2@interviewiq.dev',
    fullName: 'Isha Mehta',
    role: UserRole.CANDIDATE,
    profile: {
      education: 'B.E Information Technology',
      experienceLevel: 'Fresher',
      targetRole: 'Frontend Developer',
      targetCompany: 'Infosys',
      targetInterviewType: 'HR',
      skills: ['React', 'JavaScript', 'CSS'],
      resumeSummary: 'Frontend developer practicing UI and behavioral interview rounds.',
      profileCompletion: 100,
    },
  },
  {
    email: 'candidate3@interviewiq.dev',
    fullName: 'Rohan Patel',
    role: UserRole.CANDIDATE,
    profile: {
      education: 'BCA',
      experienceLevel: 'Entry Level',
      targetRole: 'Full Stack Developer',
      targetCompany: 'Wipro',
      targetInterviewType: 'Technical',
      skills: ['Node.js', 'React', 'SQL'],
      resumeSummary: 'Full stack learner preparing for campus placement interviews.',
      profileCompletion: 100,
    },
  },
  {
    email: 'candidate4@interviewiq.dev',
    fullName: 'Naina Rao',
    role: UserRole.CANDIDATE,
    profile: {
      education: 'MCA',
      experienceLevel: 'Internship',
      targetRole: 'Data Analyst',
      targetCompany: 'Accenture',
      targetInterviewType: 'Case Study',
      skills: ['SQL', 'Python', 'Excel'],
      resumeSummary: 'Data analyst candidate practicing SQL and business case questions.',
      profileCompletion: 100,
    },
  },
  {
    email: 'candidate5@interviewiq.dev',
    fullName: 'Kabir Singh',
    role: UserRole.CANDIDATE,
    profile: {
      education: 'B.Tech Electronics',
      experienceLevel: 'Fresher',
      targetRole: 'Software Engineer',
      targetCompany: 'Capgemini',
      targetInterviewType: 'Behavioral',
      skills: ['Java', 'DSA', 'OOP'],
      resumeSummary: 'Software engineering candidate preparing for DSA and HR interviews.',
      profileCompletion: 100,
    },
  },
  {
    email: 'coach1@interviewiq.dev',
    fullName: 'Meera Coach',
    role: UserRole.COACH,
  },
  {
    email: 'coach2@interviewiq.dev',
    fullName: 'Dev Mentor',
    role: UserRole.COACH,
  },
  {
    email: 'placement@interviewiq.dev',
    fullName: 'Priya Placement Officer',
    role: UserRole.PLACEMENT_OFFICER,
  },
];

const questionSeeds = [
  {
    title: 'Explain REST API fundamentals',
    questionText: 'Explain REST API fundamentals and how you would design a simple resource endpoint.',
    questionType: QuestionType.TEXT,
    category: QuestionCategory.TECHNICAL,
    subCategory: 'Backend',
    targetRole: 'Backend Developer',
    difficulty: DifficultyLevel.EASY,
    keywords: ['resource', 'HTTP methods', 'status codes', 'JSON'],
    tags: ['backend', 'api', 'rest'],
    expectedAnswer: 'A strong answer mentions HTTP methods, resources, JSON responses, and status codes.',
  },
  {
    title: 'Describe database indexing',
    questionText: 'What is database indexing, and when can an index hurt performance?',
    questionType: QuestionType.TEXT,
    category: QuestionCategory.TECHNICAL,
    subCategory: 'Database',
    targetRole: 'Backend Developer',
    difficulty: DifficultyLevel.MEDIUM,
    keywords: ['index', 'read performance', 'write overhead', 'query plan'],
    tags: ['database', 'backend', 'performance'],
    expectedAnswer: 'A strong answer explains faster reads, storage cost, write overhead, and practical query examples.',
  },
  {
    title: 'Tell me about yourself',
    questionText: 'Tell me about yourself in a concise and role-relevant way.',
    questionType: QuestionType.TEXT,
    category: QuestionCategory.HR,
    subCategory: 'Introduction',
    targetRole: 'Software Engineer',
    difficulty: DifficultyLevel.EASY,
    keywords: ['education', 'skills', 'projects', 'role'],
    tags: ['hr', 'introduction'],
    expectedAnswer: 'A strong answer gives a clear introduction, relevant skills, project context, and target role alignment.',
  },
  {
    title: 'Handle conflict in a team',
    questionText: 'Describe a time you handled conflict in a team project.',
    questionType: QuestionType.TEXT,
    category: QuestionCategory.BEHAVIORAL,
    subCategory: 'Teamwork',
    targetRole: 'Software Engineer',
    difficulty: DifficultyLevel.MEDIUM,
    keywords: ['situation', 'action', 'resolution', 'learning'],
    tags: ['behavioral', 'teamwork'],
    expectedAnswer: 'A strong answer uses a structured example, shows ownership, explains resolution, and states learning.',
  },
  {
    title: 'SQL aggregate query scenario',
    questionText: 'How would you write a query to find the average score by candidate role?',
    questionType: QuestionType.TEXT,
    category: QuestionCategory.APTITUDE,
    subCategory: 'SQL',
    targetRole: 'Data Analyst',
    difficulty: DifficultyLevel.MEDIUM,
    keywords: ['AVG', 'GROUP BY', 'role', 'aggregate'],
    tags: ['sql', 'aptitude', 'data-analysis'],
    expectedAnswer: 'A strong answer uses AVG with GROUP BY and explains the grouped result shape.',
  },
];

type SeededUsers = Record<string, { id: string; email: string; role: UserRole }>;

const seedDevelopmentUsers = async (prisma: PrismaClient): Promise<SeededUsers> => {
  const passwordHash = await bcrypt.hash(DEV_PASSWORD, 12);
  const users: SeededUsers = {};

  for (const seedUser of seedUsers) {
    const user = await prisma.user.upsert({
      where: { email: seedUser.email },
      create: {
        email: seedUser.email,
        fullName: seedUser.fullName,
        role: seedUser.role,
        status: UserStatus.ACTIVE,
        passwordHash,
      },
      update: {
        fullName: seedUser.fullName,
        role: seedUser.role,
        status: UserStatus.ACTIVE,
        deletedAt: null,
        passwordHash,
      },
      select: {
        id: true,
        email: true,
        role: true,
      },
    });

    if (seedUser.role === UserRole.CANDIDATE && 'profile' in seedUser) {
      await prisma.candidateProfile.upsert({
        where: { userId: user.id },
        create: {
          userId: user.id,
          ...seedUser.profile,
        },
        update: seedUser.profile,
      });
    }

    users[seedUser.email] = user;
  }

  return users;
};

const upsertQuestionByTitle = async (
  prisma: PrismaClient,
  createdById: string,
  seedQuestion: (typeof questionSeeds)[number],
): Promise<string> => {
  const existingQuestion = await prisma.question.findFirst({
    where: { title: seedQuestion.title },
    select: { id: true },
  });

  const data = {
    ...seedQuestion,
    status: QuestionStatus.ACTIVE,
    createdById,
    updatedById: createdById,
  };

  if (existingQuestion) {
    const question = await prisma.question.update({
      where: { id: existingQuestion.id },
      data,
      select: { id: true },
    });
    return question.id;
  }

  const question = await prisma.question.create({
    data,
    select: { id: true },
  });

  return question.id;
};

const seedQuestionBank = async (prisma: PrismaClient, contentAdminId: string): Promise<string[]> => {
  const questionIds: string[] = [];

  for (const seedQuestion of questionSeeds) {
    questionIds.push(await upsertQuestionByTitle(prisma, contentAdminId, seedQuestion));
  }

  const existingTemplate = await prisma.interviewTemplate.findFirst({
    where: { title: 'Backend Developer Technical Mock' },
    select: { id: true },
  });

  const templateData = {
    title: 'Backend Developer Technical Mock',
    description: 'Seeded backend technical interview template for development testing.',
    interviewType: 'Technical',
    targetRole: 'Backend Developer',
    difficulty: DifficultyLevel.MEDIUM,
    duration: 45,
    totalQuestions: Math.min(questionIds.length, 3),
    status: InterviewTemplateStatus.PUBLISHED,
    createdById: contentAdminId,
    deletedAt: null,
  };

  const templateQuestionIds = questionIds.slice(0, 3);

  if (existingTemplate) {
    await prisma.interviewTemplateQuestion.deleteMany({
      where: { templateId: existingTemplate.id },
    });
    const template = await prisma.interviewTemplate.update({
      where: { id: existingTemplate.id },
      data: {
        ...templateData,
        questions: {
          create: templateQuestionIds.map((questionId, index) => ({
            questionId,
            order: index + 1,
          })),
        },
      },
      select: { id: true },
    });
    void template;
  } else {
    await prisma.interviewTemplate.create({
      data: {
        ...templateData,
        questions: {
          create: templateQuestionIds.map((questionId, index) => ({
            questionId,
            order: index + 1,
          })),
        },
      },
    });
  }

  return questionIds;
};

const seedAssignedInterviewData = async (
  prisma: PrismaClient,
  users: SeededUsers,
  questionIds: string[],
): Promise<void> => {
  const candidate = users['candidate1@interviewiq.dev'];
  const coach = users['coach1@interviewiq.dev'];

  if (!candidate || !coach || questionIds.length < 2) {
    throw new Error('Required seed users or questions are missing.');
  }

  const existingSession = await prisma.interviewSession.findFirst({
    where: {
      candidateId: candidate.id,
      targetRole: 'Backend Developer',
      category: 'Backend',
      status: InterviewSessionStatus.COMPLETED,
    },
    select: { id: true },
  });

  const session =
    existingSession ??
    (await prisma.interviewSession.create({
      data: {
        candidateId: candidate.id,
        targetRole: 'Backend Developer',
        category: 'Backend',
        difficulty: DifficultyLevel.MEDIUM,
        status: InterviewSessionStatus.COMPLETED,
        language: 'English',
        startedAt: new Date(Date.now() - 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 45 * 60 * 1000),
        duration: 45,
        score: 78,
        currentQuestionOrder: 2,
        totalQuestions: 2,
      },
      select: { id: true },
    }));

  const answers = [
    {
      questionId: questionIds[0],
      answerText:
        'A REST API exposes resources through HTTP methods, returns JSON responses, and uses status codes to communicate outcomes.',
      timeSpentSeconds: 180,
    },
    {
      questionId: questionIds[1],
      answerText:
        'Indexes improve read lookups by maintaining searchable structures, but they add storage and can slow inserts or updates.',
      timeSpentSeconds: 220,
    },
  ];

  for (const answer of answers) {
    await prisma.response.upsert({
      where: {
        sessionId_questionId: {
          sessionId: session.id,
          questionId: answer.questionId,
        },
      },
      create: {
        sessionId: session.id,
        questionId: answer.questionId,
        candidateId: candidate.id,
        answerText: answer.answerText,
        status: 'SUBMITTED',
        timeTakenSeconds: answer.timeSpentSeconds,
      },
      update: {
        answerText: answer.answerText,
        status: 'SUBMITTED',
        timeTakenSeconds: answer.timeSpentSeconds,
      },
    });
  }

  const evaluation = await prisma.evaluation.upsert({
    where: { sessionId: session.id },
    create: {
      sessionId: session.id,
      candidateId: candidate.id,
      status: EvaluationStatus.FINALIZED,
      totalScore: 156,
      maxScore: 200,
      percentage: 78,
      overallScore: 78,
      ruleBasedScore: 78,
      scoringMethod: 'RULE_BASED',
      questionScores: [
        { questionId: questionIds[0], score: 82 },
        { questionId: questionIds[1], score: 74 },
      ],
      strengths: ['Clear explanation of REST resources', 'Understands indexing tradeoffs'],
      weaknesses: ['Add more examples', 'Explain query plans more confidently'],
      suggestions: ['Use concrete examples from projects', 'Mention tradeoffs earlier in technical answers'],
      improvementAreas: ['Add more examples', 'Explain query plans more confidently'],
      evaluatedAt: new Date(Date.now() - 40 * 60 * 1000),
      generatedAt: new Date(Date.now() - 40 * 60 * 1000),
      finalizedAt: new Date(Date.now() - 35 * 60 * 1000),
    },
    update: {
      status: EvaluationStatus.FINALIZED,
      totalScore: 156,
      maxScore: 200,
      percentage: 78,
      overallScore: 78,
      ruleBasedScore: 78,
      scoringMethod: 'RULE_BASED',
      weaknesses: ['Add more examples', 'Explain query plans more confidently'],
      suggestions: ['Use concrete examples from projects', 'Mention tradeoffs earlier in technical answers'],
      evaluatedAt: new Date(Date.now() - 40 * 60 * 1000),
      generatedAt: new Date(Date.now() - 40 * 60 * 1000),
      finalizedAt: new Date(Date.now() - 35 * 60 * 1000),
    },
    select: { id: true },
  });

  const existingReport = await prisma.feedbackReport.findFirst({
    where: {
      sessionId: session.id,
      evaluationId: evaluation.id,
      coachId: coach.id,
    },
    select: { id: true },
  });

  const reportData = {
    sessionId: session.id,
    evaluationId: evaluation.id,
    candidateId: candidate.id,
    coachId: coach.id,
    summary: 'Good baseline backend interview attempt with room to add concrete system examples.',
    strengthsText: 'Explained REST and indexing concepts clearly.',
    weaknessesText: 'Use more project-specific examples and mention tradeoffs earlier.',
    suggestionsText: 'Practice explaining query plans.\nReview API status code examples.',
    improvementText: 'Use more project-specific examples and mention tradeoffs earlier.',
    recommendedTopics: ['Query plans', 'API status codes', 'Pagination patterns'],
    questionFeedback: [
      {
        questionId: questionIds[0],
        questionTitle: 'Explain REST API fundamentals',
        order: 1,
        score: 82,
        maxScore: 100,
        feedback: 'Strong answer. Keep the structure and keyword coverage consistent.',
      },
      {
        questionId: questionIds[1],
        questionTitle: 'Describe database indexing',
        order: 2,
        score: 74,
        maxScore: 100,
        feedback: 'Partially effective answer. Add more expected points and clearer examples.',
      },
    ],
    coachFeedback: 'Practice giving one real project example for each technical answer.',
    reviewedAt: new Date(Date.now() - 20 * 60 * 1000),
  };

  if (existingReport) {
    await prisma.feedbackReport.update({
      where: { id: existingReport.id },
      data: reportData,
    });
  } else {
    await prisma.feedbackReport.create({
      data: reportData,
    });
  }

  await prisma.practiceTask.upsert({
    where: { id: '00000000-0000-0000-0000-000000000101' },
    create: {
      id: '00000000-0000-0000-0000-000000000101',
      candidateId: candidate.id,
      sessionId: session.id,
      evaluationId: evaluation.id,
      title: 'Practice explaining database indexes',
      description: 'Prepare a concise answer with one project example and one tradeoff.',
      category: 'Database',
      targetRole: 'Backend Developer',
      priority: PracticeTaskPriority.HIGH,
    },
    update: {
      candidateId: candidate.id,
      sessionId: session.id,
      evaluationId: evaluation.id,
      title: 'Practice explaining database indexes',
      description: 'Prepare a concise answer with one project example and one tradeoff.',
      category: 'Database',
      targetRole: 'Backend Developer',
      priority: PracticeTaskPriority.HIGH,
    },
  });
};

const seedAuditTrail = async (prisma: PrismaClient, users: SeededUsers): Promise<void> => {
  const seedOwner = users['placement@interviewiq.dev'];

  if (!seedOwner) {
    return;
  }

  const existingAudit = await prisma.auditLog.findFirst({
    where: {
      actorId: seedOwner.id,
      action: AuditAction.CREATE,
      entityType: 'SeedData',
    },
  });

  if (!existingAudit) {
    await prisma.auditLog.create({
      data: {
        actorId: seedOwner.id,
        action: AuditAction.CREATE,
        entityType: 'SeedData',
        description: 'Development seed data created',
        metadata: {
          users: seedUsers.length,
          questions: questionSeeds.length,
        },
      },
    });
  }
};

const printCredentials = (): void => {
  console.table(
    seedUsers.map((user) => ({
      role: user.role,
      email: user.email,
      password: DEV_PASSWORD,
    })),
  );
};

const ensureDatabaseIsMigrated = async (prisma: PrismaClient): Promise<void> => {
  try {
    await prisma.user.count();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    if (message.includes('does not exist') || message.includes('TableDoesNotExist')) {
      throw new Error(
        'Database tables do not exist yet. Run `npx prisma migrate dev --name init` before `npm run db:seed`.',
      );
    }

    throw error;
  }
};

const main = async (): Promise<void> => {
  await prismaService.connect();
  const prisma = prismaService.instance;

  await ensureDatabaseIsMigrated(prisma);

  const users = await seedDevelopmentUsers(prisma);
  const seedOwner = users['placement@interviewiq.dev'];

  if (!seedOwner) {
    throw new Error('Development seed owner was not created.');
  }

  const questionIds = await seedQuestionBank(prisma, seedOwner.id);
  await seedAssignedInterviewData(prisma, users, questionIds);
  await seedAuditTrail(prisma, users);

  printCredentials();
};

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
