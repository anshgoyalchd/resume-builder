import { PromptContext } from './promptTemplate';

export interface AIService {
  enhanceDescription(context: PromptContext): Promise<string[]>;
}

export class AIServiceError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'AIServiceError';
  }
}
