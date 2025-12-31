import { GoogleGenerativeAI } from '@google/generative-ai';
import type { OBDData } from '../types/bluetooth';

class GeminiService {
  private genAI: GoogleGenerativeAI | null = null;
  private model: any = null;

  initialize(apiKey: string) {
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }

  async chat(message: string, context?: { obdData?: OBDData; dtcs?: string[] }): Promise<string> {
    if (!this.model) {
      throw new Error('Gemini AI not initialized. Please provide an API key.');
    }

    let systemPrompt = `You are an expert automotive mechanic AI assistant. You help users understand their vehicle's diagnostic data, troubleshoot issues, and provide maintenance advice. Be clear, helpful, and safety-conscious.`;

    if (context?.obdData || context?.dtcs) {
      systemPrompt += '\n\nCurrent vehicle data:\n';

      if (context.obdData) {
        systemPrompt += `- RPM: ${context.obdData.rpm || 'N/A'}\n`;
        systemPrompt += `- Speed: ${context.obdData.speed || 'N/A'} km/h\n`;
        systemPrompt += `- Coolant Temp: ${context.obdData.coolantTemp || 'N/A'}°C\n`;
        systemPrompt += `- Engine Load: ${context.obdData.engineLoad?.toFixed(1) || 'N/A'}%\n`;
        systemPrompt += `- Throttle Position: ${context.obdData.throttlePosition?.toFixed(1) || 'N/A'}%\n`;
      }

      if (context.dtcs && context.dtcs.length > 0) {
        systemPrompt += `\nActive Trouble Codes:\n${context.dtcs.join(', ')}\n`;
      }
    }

    const prompt = `${systemPrompt}\n\nUser question: ${message}`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini API error:', error);
      throw new Error('Failed to get AI response. Please check your API key and try again.');
    }
  }

  async evaluateDeal(params: {
    year: number;
    make: string;
    model: string;
    mileage: number;
    askingPrice: number;
    obdData?: OBDData;
    dtcs?: string[];
  }): Promise<{
    verdict: string;
    score: number;
    positives: string[];
    concerns: string[];
    fairPrice: number;
    summary: string;
  }> {
    if (!this.model) {
      throw new Error('Gemini AI not initialized. Please provide an API key.');
    }

    const prompt = `As an expert automotive appraiser, evaluate this vehicle deal:

Vehicle: ${params.year} ${params.make} ${params.model}
Mileage: ${params.mileage.toLocaleString()} miles
Asking Price: $${params.askingPrice.toLocaleString()}

${params.obdData ? `Current OBD-II Data:
- RPM: ${params.obdData.rpm || 'N/A'}
- Coolant Temp: ${params.obdData.coolantTemp || 'N/A'}°C
- Engine Load: ${params.obdData.engineLoad?.toFixed(1) || 'N/A'}%
- Throttle Position: ${params.obdData.throttlePosition?.toFixed(1) || 'N/A'}%
` : ''}

${params.dtcs && params.dtcs.length > 0 ? `Active Trouble Codes: ${params.dtcs.join(', ')}` : 'No active trouble codes'}

Provide a structured evaluation in this EXACT JSON format (no markdown, no code blocks):
{
  "verdict": "Great Deal" | "Fair Deal" | "Overpriced" | "Walk Away",
  "score": number (0-100),
  "positives": ["positive point 1", "positive point 2", ...],
  "concerns": ["concern 1", "concern 2", ...],
  "fairPrice": number (estimated fair market value),
  "summary": "brief 2-3 sentence summary"
}`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Try to extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      throw new Error('Invalid response format');
    } catch (error) {
      console.error('Gemini API error:', error);
      throw new Error('Failed to evaluate deal. Please try again.');
    }
  }

  async explainDTC(dtcCode: string): Promise<string> {
    if (!this.model) {
      throw new Error('Gemini AI not initialized. Please provide an API key.');
    }

    const prompt = `Explain this diagnostic trouble code in simple terms that a car owner can understand: ${dtcCode}

Include:
1. What it means
2. Possible causes
3. How serious it is
4. Rough cost to fix
5. Can you still drive the car?

Be concise but helpful.`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini API error:', error);
      throw new Error('Failed to explain DTC. Please try again.');
    }
  }

  isInitialized(): boolean {
    return this.model !== null;
  }
}

export const geminiService = new GeminiService();
