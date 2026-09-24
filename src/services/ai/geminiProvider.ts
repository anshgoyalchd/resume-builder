import { AIService, AIServiceError } from './aiService';
import { PromptContext, buildEnhancePrompt } from './promptTemplate';

export function getGeminiApiKey(): string {
  const fromStorage = localStorage.getItem('gemini_api_key');
  if (fromStorage && fromStorage.trim()) return fromStorage.trim();
  const fromEnv = (import.meta as unknown as { env: Record<string, string> }).env?.VITE_GEMINI_API_KEY;
  if (fromEnv && fromEnv.trim()) return fromEnv.trim();
  return '';
}

export function setGeminiApiKey(key: string): void {
  if (key && key.trim()) {
    localStorage.setItem('gemini_api_key', key.trim());
  } else {
    localStorage.removeItem('gemini_api_key');
  }
}

export function generateLocalFallback(context: PromptContext): string[] {
  const raw = context.description.trim().toLowerCase();
  
  // Specific reference examples from the prompt
  if (raw.includes('website') && raw.includes('company')) {
    return [
      '• Developed and deployed a responsive company website, improving digital presence and streamlining access to key business information.'
    ];
  }
  if (raw.includes('crm') && raw.includes('react')) {
    return [
      '• Engineered a React-based CRM platform to centralize client records, project information, and operational workflows.'
    ];
  }
  if (raw.includes('crm')) {
    return [
      '• Engineered a robust CRM platform to centralize client records, project information, and operational workflows.'
    ];
  }

  // General intelligent synthesis based on context
  const verbs = ['Engineered', 'Architected', 'Implemented', 'Developed', 'Streamlined', 'Optimized'];
  const verb = verbs[Math.floor(Math.random() * verbs.length)];
  const techPart = context.technologies ? ` using ${context.technologies}` : '';
  const cleanInput = context.description
    .replace(/^[•*\-\s]+/, '')
    .replace(/^(i |we )?(made|built|created|worked on|did|developed)\s+/i, '')
    .trim();

  return [
    `• ${verb} ${cleanInput || 'core functionality'}${techPart}, ensuring optimal system performance and measurable operational impact.`
  ];
}

export class GeminiAIService implements AIService {
  private modelName: string;

  constructor(modelName: string = 'gemini-3.6-flash') {
    this.modelName = modelName;
  }

  async enhanceDescription(context: PromptContext, useDemoFallback: boolean = false): Promise<string[]> {
    if (useDemoFallback) {
      // Simulate brief network delay for authentic feel
      await new Promise(resolve => setTimeout(resolve, 600));
      return generateLocalFallback(context);
    }

    const apiKey = getGeminiApiKey();

    if (!apiKey) {
      throw new AIServiceError(
        'Gemini API key is not configured. Please set your API key in the top bar, or click "Try Demo AI" below.',
        'MISSING_KEY'
      );
    }

    const promptText = buildEnhancePrompt(context);
    const endpoint = `https://generativelanguage.googleapis.com/v1/models/${this.modelName}:generateContent?key=${apiKey}`;
    const payload = {
      contents: [
        {
          parts: [{ text: promptText }]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        topP: 0.9,
        maxOutputTokens: 500,
      }
    };

    let response: Response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error';
      throw new AIServiceError(`Failed to connect to Gemini API: ${msg}`, 'NETWORK_ERROR');
    }

    if (!response.ok) {
      let errMsg = `Gemini API returned status ${response.status}`;
      try {
        const errorData = await response.json();
        if (errorData?.error?.message) {
          errMsg = errorData.error.message;
        }
      } catch {
        // use default error message
      }
      throw new AIServiceError(errMsg, `HTTP_${response.status}`);
    }

    const data = await response.json();
    const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!candidateText || typeof candidateText !== 'string') {
      throw new AIServiceError('Received an empty response from Gemini API. Please try regenerating.', 'EMPTY_RESPONSE');
    }

    // Parse candidate bullets
    const lines = candidateText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    const bullets: string[] = [];
    for (const line of lines) {
      // Normalize line bullet prefix
      const cleaned = line.replace(/^[•*\-\d.]+\s*/, '').trim();
      if (cleaned) {
        bullets.push(`• ${cleaned}`);
      }
    }

    if (bullets.length === 0) {
      bullets.push(`• ${candidateText.trim()}`);
    }

    return bullets;
  }
}

// Default singleton instance
export const defaultAiService = new GeminiAIService('gemini-3.6-flash');
