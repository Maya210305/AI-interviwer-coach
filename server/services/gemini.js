// server/services/gemini.js — Interview AI using Google Gemini
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODELS = ['gemini-3.5-flash', 'gemini-flash-latest'];

/**
 * Calls ai.models.generateContent with brief retry + fallback on transient 429/503 errors.
 */
async function generateWithRetry(ai, params) {
  const candidates = [MODEL, ...FALLBACK_MODELS];
  let lastError;

  for (let i = 0; i < candidates.length; i++) {
    const model = candidates[i];
    try {
      return await ai.models.generateContent({ ...params, model });
    } catch (err) {
      lastError = err;
      const msg = err?.message || '';
      const isTransient = err?.status === 503 || err?.status === 429 || msg.includes('"code":503') || msg.includes('"code":429');
      if (!isTransient || i === candidates.length - 1) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 500 * (i + 1)));
    }
  }
  throw lastError;
}

/**
 * Returns true if the Gemini API key is configured.
 */
export function isGeminiConfigured() {
  const key = process.env.GEMINI_API_KEY || '';
  return Boolean(key && !key.includes('your_gemini'));
}

/**
 * Helper: get initialized GoogleGenAI client.
 */
function getClient() {
  const key = process.env.GEMINI_API_KEY || '';
  if (!key || key.includes('your_gemini')) {
    throw Object.assign(
      new Error(
        'GEMINI_API_KEY is not configured. Set it in server/.env.\n' +
        'Get a key at https://aistudio.google.com/'
      ),
      { statusCode: 503 }
    );
  }
  return new GoogleGenAI({ apiKey: key });
}

/**
 * Generates a set of interview questions based on job role, type, difficulty,
 * and optionally the candidate's resume text.
 */
export async function generateQuestions({ jobRole, interviewType, difficulty, resumeText, count = 8 }) {
  const ai = getClient();
  const resumeContext = resumeText
    ? `\n\nCandidate Resume:\n${resumeText.slice(0, 2000)}\n\nPersonalize the questions based on the candidate's background.`
    : '';

  const prompt = `You are an expert interview coach. Generate exactly ${count} ${difficulty} ${interviewType} interview questions for a ${jobRole} position.${resumeContext}

Requirements:
- Questions must be realistic and professional
- Vary the question types (situational, behavioral, technical, etc.)
- Match the difficulty level strictly
- For Technical interviews: include coding concepts, system design, problem-solving
- For Behavioral interviews: use STAR-method prompting
- For HR interviews: focus on culture fit, career goals, soft skills

Return a JSON array of strings containing the questions.`;

  const response = await generateWithRetry(ai, {
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'ARRAY',
        items: {
          type: 'STRING'
        }
      }
    }
  });

  const raw = response.text;
  if (!raw) throw new Error('Gemini returned no text content');

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : parsed.questions || Object.values(parsed)[0];
  } catch (error) {
    throw new Error('Gemini returned invalid JSON for questions: ' + raw.slice(0, 200));
  }
}

/**
 * Evaluates a single interview answer and returns detailed feedback.
 */
export async function evaluateAnswer({ question, answer, jobRole, interviewType, difficulty }) {
  const ai = getClient();
  const prompt = `You are an expert interview evaluator. Evaluate this ${difficulty} ${interviewType} interview answer for a ${jobRole} position.

Question: "${question}"
Candidate's Answer: "${answer}"

Evaluate and return a JSON object with overall score, sub-scores, feedback, a model answer, and improvement tips.`;

  const response = await generateWithRetry(ai, {
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          overallScore: { type: 'NUMBER', description: 'Overall score from 0 to 10' },
          communicationScore: { type: 'NUMBER', description: 'Communication sub-score from 0 to 10' },
          technicalScore: { type: 'NUMBER', description: 'Technical depth/logic sub-score from 0 to 10' },
          confidenceScore: { type: 'NUMBER', description: 'Perceived confidence level from 0 to 10' },
          scoreExplanation: { type: 'STRING', description: 'Explanation for why the candidate received this score (2-3 sentences)' },
          strengths: {
            type: 'ARRAY',
            items: { type: 'STRING' },
            description: 'List of 1-3 strengths in the answer'
          },
          weaknesses: {
            type: 'ARRAY',
            items: { type: 'STRING' },
            description: 'List of 1-3 weaknesses/areas of improvement in the answer'
          },
          suggestedAnswer: { type: 'STRING', description: 'A model answer that would score a 10/10 (3-5 sentences)' },
          improvementTips: {
            type: 'ARRAY',
            items: { type: 'STRING' },
            description: 'List of 2-3 specific, actionable tips to make the answer better'
          }
        },
        required: [
          'overallScore',
          'communicationScore',
          'technicalScore',
          'confidenceScore',
          'scoreExplanation',
          'strengths',
          'weaknesses',
          'suggestedAnswer',
          'improvementTips'
        ]
      }
    }
  });

  const raw = response.text;
  if (!raw) throw new Error('Gemini returned no text content');

  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error('Gemini returned invalid JSON for evaluation: ' + raw.slice(0, 200));
  }
}

/**
 * Generates personalized overall improvement tips after all questions are answered.
 */
export async function generateOverallTips(evaluations, jobRole) {
  const ai = getClient();
  const avgScore = evaluations.reduce((sum, e) => sum + e.overallScore, 0) / evaluations.length;
  const allWeaknesses = evaluations.flatMap((e) => e.weaknesses || []).join(', ');

  const prompt = `Based on an interview performance with average score ${avgScore.toFixed(1)}/10 for a ${jobRole} role, and recurring weaknesses: ${allWeaknesses}

Generate 5 personalized, actionable improvement tips as a JSON object containing a "tips" array.`;

  const response = await generateWithRetry(ai, {
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          tips: {
            type: 'ARRAY',
            items: { type: 'STRING' },
            description: '5 personalized actionable tips'
          }
        },
        required: ['tips']
      }
    }
  });

  const raw = response.text;
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return parsed.tips || [];
  } catch (error) {
    return [];
  }
}

/**
 * Sends a conversation to Gemini and returns the assistant reply text.
 *
 * @param {Array<{role: 'user'|'assistant', content: string}>} messages
 *   The conversation history.
 * @param {string} [systemPrompt] — Optional system-level instruction.
 * @returns {Promise<string>} The assistant reply text.
 */
export async function chatWithGemini(messages, systemPrompt) {
  if (!isGeminiConfigured()) {
    // Graceful demo fallback when no API key is set
    return '[Demo mode] Gemini is not configured. Set GEMINI_API_KEY in server/.env to enable real AI responses.';
  }

  const ai = getClient();

  // Convert messages to Gemini format: role 'model' instead of 'assistant', and structure with parts
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const config = {};
  if (systemPrompt) {
    config.systemInstruction = systemPrompt;
  }

  const response = await generateWithRetry(ai, {
    contents,
    config,
  });

  const text = response.text;
  if (!text) {
    throw new Error('Gemini returned no text content');
  }

  return text;
}
