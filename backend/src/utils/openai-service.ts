import { OpenAI } from 'openai';

let openai: OpenAI | null = null;

function getOpenAIClient(): OpenAI | null {
  if (!process.env.OPENAI_API_KEY) {
    return null;
  }

  if (!openai) {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }

  return openai;
}

export interface InterviewQuestion {
  question: string;
  category: string;
  difficulty: string;
  expectedKeywords?: string[];
}

export interface EvaluationResult {
  isCorrect: boolean;
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
}

const INTERVIEW_PROMPTS = {
  coding: {
    easy: "Generate an easy coding interview question for a {skill} developer. Ask about {topic}.",
    medium: "Generate a medium-level coding interview question for a {skill} developer. Ask about {topic}.",
    hard: "Generate a hard coding interview question for a {skill} developer. Ask about {topic}."
  },
  theory: {
    easy: "Generate an easy theory/conceptual question about {topic} for a {skill} professional.",
    medium: "Generate a medium-level theory/conceptual question about {topic} for a {skill} professional.",
    hard: "Generate a hard theory/conceptual question about {topic} for a {skill} professional."
  },
  behavioral: {
    easy: "Generate an easy behavioral interview question about {topic}.",
    medium: "Generate a medium-level behavioral interview question about {topic}.",
    hard: "Generate a hard behavioral interview question about {topic}."
  },
  systemdesign: {
    easy: "Generate an easy system design question about {topic}.",
    medium: "Generate a medium-level system design question about {topic}.",
    hard: "Generate a hard system design question about {topic}."
  },
  conceptbased: {
    easy: "Generate an easy concept-based question about {topic} in {skill}.",
    medium: "Generate a medium-level concept-based question about {topic} in {skill}.",
    hard: "Generate a hard concept-based question about {topic} in {skill}."
  }
};

type InterviewType = keyof typeof INTERVIEW_PROMPTS;
type Difficulty = 'easy' | 'medium' | 'hard';

const TOPICS = {
  coding: ['arrays', 'strings', 'linked lists', 'trees', 'graphs', 'sorting', 'searching', 'dynamic programming', 'algorithms', 'data structures'],
  theory: ['design patterns', 'SOLID principles', 'architecture', 'best practices', 'protocols', 'standards'],
  behavioral: ['conflict resolution', 'teamwork', 'problem-solving', 'leadership', 'learning', 'challenges'],
  systemdesign: ['scalability', 'database design', 'API design', 'caching', 'load balancing', 'microservices'],
  conceptbased: ['fundamentals', 'core concepts', 'advanced topics', 'best practices', 'trade-offs']
};

const FALLBACK_SKILLS = ['problem solving', 'projects', 'technical fundamentals', 'communication'];

function cleanKeyword(value: string): string {
  return value
    .replace(/^resume\s*:\s*/i, '')
    .replace(/[^a-zA-Z0-9+#.\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeSkills(skills: string[]): string[] {
  const cleaned = skills
    .map(skill => cleanKeyword(String(skill || '')))
    .filter(skill => skill.length > 2 && !/^unknown$/i.test(skill));

  return [...new Set(cleaned)].slice(0, 12);
}

function buildFallbackQuestion(
  interviewType: string,
  difficulty: string,
  skill: string,
  topic: string,
  previousQuestions: string[]
): InterviewQuestion {
  const prompts: Record<string, string> = {
    coding: `Using ${skill}, solve a ${difficulty} coding problem that focuses on ${topic}. Explain your approach, edge cases, and time complexity.`,
    theory: `Explain ${topic} as it relates to your experience with ${skill}. Include one practical example from a project or coursework.`,
    behavioral: `Tell me about a time you used ${skill} to solve a problem. What was your role, what did you do, and what changed because of it?`,
    systemdesign: `Design a small system that uses ${skill} and must handle growth over time. Discuss the main components, data flow, and trade-offs.`,
    conceptbased: `Walk me through an important ${topic} concept in ${skill}. How would you apply it in a real project?`
  };

  let question = prompts[interviewType] || prompts.coding;

  if (previousQuestions.some(q => q.toLowerCase() === question.toLowerCase())) {
    question = `What is a challenging ${skill} problem from your resume, and how would you improve your solution if you rebuilt it today?`;
  }

  return {
    question,
    category: topic,
    difficulty,
    expectedKeywords: extractKeywords(question, topic)
  };
}

export async function generateQuestion(
  interviewType: string,
  difficulty: string,
  skills: string[],
  previousQuestions: string[] = []
): Promise<InterviewQuestion> {
  const resumeSkills = normalizeSkills(skills);
  const availableSkills = resumeSkills.length > 0 ? resumeSkills : FALLBACK_SKILLS;
  const skillIndex = previousQuestions.length % availableSkills.length;
  const skill = availableSkills[skillIndex] || 'general';
  const topicList = TOPICS[interviewType as keyof typeof TOPICS] || TOPICS.coding;
  
  // Find a topic not already used
  let topic = skill !== 'general' ? skill : topicList[0];
  for (const t of [...availableSkills, ...topicList]) {
    if (!previousQuestions.some(q => q.toLowerCase().includes(t))) {
      topic = t;
      break;
    }
  }

  const promptGroup = INTERVIEW_PROMPTS[interviewType as InterviewType] || INTERVIEW_PROMPTS.coding;
  const promptTemplate = promptGroup[difficulty as Difficulty] || INTERVIEW_PROMPTS.coding.medium;
  
  const prompt = promptTemplate
    .replace('{skill}', skill)
    .replace('{topic}', topic);

  const client = getOpenAIClient();
  if (!client) {
    return buildFallbackQuestion(interviewType, difficulty, skill, topic, previousQuestions);
  }

  let questionText = '';
  try {
    const message = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are an expert ${interviewType} interviewer. Generate clear, concise interview questions based on the candidate's resume keywords.
          Return only the question text, no numbering or extra formatting. Never include unknown resume labels.`
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    });

    questionText = message.choices[0]?.message?.content?.trim() || '';
  } catch (error) {
    console.error('Question generation failed, using local fallback:', error);
    return buildFallbackQuestion(interviewType, difficulty, skill, topic, previousQuestions);
  }

  if (!questionText || /resume\s*:\s*unknown/i.test(questionText)) {
    return buildFallbackQuestion(interviewType, difficulty, skill, topic, previousQuestions);
  }

  return {
    question: questionText,
    category: topic,
    difficulty: difficulty,
    expectedKeywords: extractKeywords(questionText, topic)
  };
}

export async function evaluateAnswer(
  question: string,
  userAnswer: string,
  interviewType: string,
  difficulty: string
): Promise<EvaluationResult> {
  const client = getOpenAIClient();
  if (!client) {
    return {
      isCorrect: userAnswer.trim().length > 40,
      score: Math.min(85, Math.max(35, Math.round(userAnswer.trim().length / 4))),
      feedback: 'Your answer was recorded. Add a clear example, explain your reasoning, and connect it back to the question for a stronger response.',
      strengths: ['You provided a response to the prompt'],
      improvements: ['Add more detail from your resume experience', 'Include trade-offs or measurable outcomes']
    };
  }

  const prompt = `
You are an expert interviewer evaluating a ${difficulty} ${interviewType} interview answer.

Question: ${question}
User's Answer: ${userAnswer}

Please evaluate the answer and provide:
1. A score from 0-100
2. Whether it's a correct/good answer (true/false)
3. Feedback on the answer
4. Key strengths in the answer
5. Areas for improvement

Return your response in this exact JSON format:
{
  "isCorrect": boolean,
  "score": number,
  "feedback": "string",
  "strengths": ["string"],
  "improvements": ["string"]
}`;

  try {
    const message = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert interviewer. Evaluate answers fairly and constructively. Always respond with valid JSON.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.5,
      max_tokens: 800
    });

    const responseText = message.choices[0]?.message?.content?.trim() || '{}';
    
    // Extract JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    const result = jsonMatch ? JSON.parse(jsonMatch[0]) : {
      isCorrect: false,
      score: 0,
      feedback: 'Could not evaluate answer',
      strengths: [],
      improvements: ['Please try again']
    };

    return result as EvaluationResult;
  } catch (error) {
    console.error('Answer evaluation failed, using local fallback:', error);
    return {
      isCorrect: userAnswer.trim().length > 40,
      score: Math.min(85, Math.max(35, Math.round(userAnswer.trim().length / 4))),
      feedback: 'Your answer was recorded, but AI evaluation was unavailable. Add more specifics, examples, and outcomes to make the answer stronger.',
      strengths: ['Answered the question'],
      improvements: ['Use a structured example', 'Mention concrete technologies or decisions from your resume']
    };
  }
}

export async function generateInterviewReport(
  answers: Array<{ question: string; answer: string; score: number; feedback: string }>,
  interviewType: string
): Promise<string> {
  const prompt = `
Based on the following ${interviewType} interview responses, generate a comprehensive performance report:

${answers.map((a, i) => `
Q${i + 1}: ${a.question}
Answer Score: ${a.score}/100
Feedback: ${a.feedback}
`).join('\n')}

Provide a professional summary including:
1. Overall performance
2. Key strengths demonstrated
3. Areas for improvement
4. Specific recommendations for preparation
5. Next steps

Keep it concise but comprehensive.`;

  const client = getOpenAIClient();
  if (!client) {
    return 'Interview completed. AI report generation is unavailable because no API key is configured.';
  }

  const message = await client.chat.completions.create({
    model: 'gpt-4',
    messages: [
      {
        role: 'system',
        content: 'You are an expert interview coach. Provide constructive, actionable feedback.'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.6,
    max_tokens: 1500
  });

  return message.choices[0]?.message?.content || '';
}

function extractKeywords(text: string, topic: string): string[] {
  const keywords = text.split(/[,.\s]+/).filter(w => w.length > 3).slice(0, 10);
  return [...new Set([topic, ...keywords])];
}
