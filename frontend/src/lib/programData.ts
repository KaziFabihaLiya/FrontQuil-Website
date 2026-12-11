export interface VolunteerTeamInfo {
  id: string;
  name: string;
  overviewNote?: string;
  responsibilities: string[];
}

export const VOLUNTEER_TEAMS: VolunteerTeamInfo[] = [
  {
    id: "graphics-design",
    name: "Graphics Design Team",
    responsibilities: [
      "Create social media posts, banners and promotional materials.",
      "Design educational and awareness-based graphics.",
      "Maintain visual consistency across FrontQuil platforms.",
    ],
  },
  {
    id: "content-research",
    name: "Content Research Team",
    responsibilities: [
      "Research educational, career and professional topics.",
      "Collect useful information and relevant resources.",
      "Verify information before publication.",
    ],
  },
  {
    id: "content-creation",
    name: "Content Creation Team",
    responsibilities: [
      "Write social media captions and educational content.",
      "Develop articles, short posts and creative content.",
      "Assist with content planning.",
    ],
  },
  {
    id: "social-media",
    name: "Social Media Management Team",
    responsibilities: [
      "Assist in managing Facebook, Instagram, TikTok and YouTube.",
      "Support audience engagement.",
      "Help schedule and organise content.",
    ],
  },
  {
    id: "video-creative-media",
    name: "Video and Creative Media Team",
    overviewNote: "Referred to as Content Creator Team in the program overview.",
    responsibilities: [
      "Create short videos and reels.",
      "Assist with video editing and production.",
      "Develop creative educational video ideas.",
    ],
  },
  {
    id: "story-collection",
    name: "Story Collection and Community Engagement Team",
    responsibilities: [
      "Collect inspiring stories from students and professionals.",
      "Conduct interviews and collect experiences.",
      "Identify interesting career journeys and success stories.",
    ],
  },
  {
    id: "research-development",
    name: "Research and Development Team",
    responsibilities: [
      "Explore new ideas and opportunities for FrontQuil.",
      "Research student needs and career development topics.",
      "Suggest improvements for the platform.",
    ],
  },
];

export const VOLUNTEER_RECRUITMENT_STEPS = [
  "Recruitment announcement",
  "Application submission",
  "Application screening",
  "Short online interview for shortlisted applicants (may be invited)",
  "Final selection and confirmation",
  "Orientation session",
];

export const CONTRIBUTOR_TYPES = [
  "Professional Contributors",
  "Educational Contributors",
  "Industry Experts",
  "Retired Professionals",
  "Entrepreneurial Contributors",
];

export interface ContributorActivityInfo {
  id: string;
  title: string;
  description: string;
}

export const CONTRIBUTOR_ACTIVITIES: ContributorActivityInfo[] = [
  {
    id: "knowledge-sharing",
    title: "Online Knowledge-Sharing Sessions",
    description:
      "Lead focused online sessions sharing real-world industry practices and lessons learned.",
  },
  {
    id: "career-talks",
    title: "Career Talks",
    description:
      "Speak with students about career paths, industry realities, and growth trajectories.",
  },
  {
    id: "mentorship",
    title: "Mentorship Sessions",
    description:
      "Guide students individually or in small groups on academic and early-career decisions.",
  },
  {
    id: "experience-sharing",
    title: "Experience Sharing",
    description:
      "Share candid reflections on professional transitions, challenges, and milestones.",
  },
  {
    id: "cv-guidance",
    title: "CV Guidance",
    description:
      "Help students structure CVs, highlight projects, and prepare for interviews.",
  },
  {
    id: "industry-insights",
    title: "Industry Insights",
    description:
      "Contribute practical perspectives on emerging trends, tools, and hiring expectations.",
  },
  {
    id: "student-qa",
    title: "Student Q&A",
    description:
      "Answer direct questions from school, college, and university learners.",
  },
  {
    id: "inspirational-stories",
    title: "Inspirational Stories",
    description:
      "Share journeys that help students build confidence and long-term perspective.",
  },
  {
    id: "educational-media",
    title: "Educational Articles and Videos",
    description:
      "Co-create written guides, explainers, or short educational videos for FrontQuil.",
  },
  {
    id: "career-guidance-discussions",
    title: "Career Guidance Discussions",
    description:
      "Participate in structured discussions on internships, skills, and workplace readiness.",
  },
];

export const CONTRIBUTOR_RECOGNITION = [
  "Official Contributor Recognition Certificates, where appropriate.",
  "Recognition posts on FrontQuil social media.",
  "Contributor introduction features.",
  "Opportunities to connect with students.",
  "Appreciation messages and acknowledgements.",
  "Opportunities to participate in future FrontQuil events.",
];

export const CONTRIBUTOR_SELECTION_STEPS = [
  "Contributor recruitment announcement",
  "Contributor application",
  "Profile review",
  "Short online discussion, if needed",
  "Final approval and welcome information",
];
