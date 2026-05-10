import { Injectable } from '@angular/core';
import { GoogleGenAI } from '@google/genai';

@Injectable({
  providedIn: 'root'
})
export class AIAgentService {
  // WARNING: In a production app, never hardcode API keys in frontend code.
  private readonly API_KEY = 'AIzaSyDkVMor-yGgUc53TTt8QFpgNzvKwK-vCLI';
  private ai = new GoogleGenAI({ apiKey: this.API_KEY });

  async helloWorld(prompt: string): Promise<string | undefined> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-preview',
        contents: prompt,
      });

      return response.text;
    } catch (error) {
      console.error('Gemini Error:', error);
      return 'Error connecting to Gemini.';
    }
  }
}
