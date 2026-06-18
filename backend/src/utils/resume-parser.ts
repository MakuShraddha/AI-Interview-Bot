import pdfParse from 'pdf-parse';

export interface ParsedResume {
  name: string;
  email: string | null;
  phone: string | null;
  skills: string[];
  experience: string[];
  education: string[];
  rawText: string;
}

export async function parseResumeFromPDF(buffer: Buffer): Promise<ParsedResume> {
  const { text } = await pdfParse(buffer);
  return extractResumeInfo(text || '');
}

function extractResumeInfo(text: string): ParsedResume {
  const email = extractEmail(text);
  const phone = extractPhone(text);
  const name = extractName(text);
  const skills = extractSkills(text);
  const experience = extractExperience(text);
  const education = extractEducation(text);

  return {
    name,
    email,
    phone,
    skills,
    experience,
    education,
    rawText: text
  };
}

function extractEmail(text: string): string | null {
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  const match = text.match(emailRegex);
  return match ? match[0] : null;
}

function extractPhone(text: string): string | null {
  const phoneRegex = /(\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
  const match = text.match(phoneRegex);
  return match ? match[0] : null;
}

function extractName(text: string): string {
  const lines = text
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);

  const firstUsefulLine = lines.find(line => !/resume\s*:\s*unknown/i.test(line));
  return firstUsefulLine || '';
}

function extractSkills(text: string): string[] {
  const skillKeywords = [
    'javascript', 'typescript', 'python', 'java', 'c\\+\\+', 'c#', 'golang', 'rust',
    'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask', 'spring',
    'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'git', 'sql', 'mongodb',
    'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'nlp',
    'rest', 'graphql', 'microservices', 'agile', 'scrum'
  ];

  const lowerText = text.toLowerCase();
  const skills: string[] = [];

  for (const skill of skillKeywords) {
    if (lowerText.includes(skill) && !skills.includes(skill)) {
      skills.push(skill);
    }
  }

  return skills;
}

function extractExperience(text: string): string[] {
  const experienceRegex = /(\d+)\s*(?:years?|yrs?)\s*(?:of\s*)?(?:experience|exp)/gi;
  const matches = [...text.matchAll(experienceRegex)];
  return matches.map(m => m[0]);
}

function extractEducation(text: string): string[] {
  const educationKeywords = [
    'Bachelor', 'Master', 'PhD', 'B.S.', 'B.A.', 'M.S.', 'M.B.A.',
    'Associate', 'Diploma', 'High School', 'High School Diploma'
  ];
  
  const education: string[] = [];
  const lowerText = text.toLowerCase();

  for (const edu of educationKeywords) {
    if (lowerText.includes(edu.toLowerCase())) {
      education.push(edu);
    }
  }

  return education;
}
