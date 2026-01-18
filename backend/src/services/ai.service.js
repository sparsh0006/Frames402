import Anthropic from '@anthropic-ai/sdk';
import { CONFIG } from '../config/constants.js';
import axios from 'axios';

class AIService {
  constructor() {
    this.anthropic = null;
    if (CONFIG.ANTHROPIC_API_KEY) {
      this.anthropic = new Anthropic({ apiKey: CONFIG.ANTHROPIC_API_KEY });
    }
  }

  async analyzePhoto(ipfsHash, battleTheme) {
    if (!this.anthropic) {
      return this._getMockAnalysis();
    }

    try {
      // If we are using a placeholder image (mock), don't fetch from axios
      if (ipfsHash.startsWith('QmMock') || ipfsHash.startsWith('http')) {
         return this._getMockAnalysis();
      }

      const imageUrl = `${CONFIG.PINATA_GATEWAY}${ipfsHash}`;
      const imageResponse = await axios.get(imageUrl, { responseType: 'arraybuffer' });
      const base64Image = Buffer.from(imageResponse.data).toString('base64');
      const mediaType = imageResponse.headers['content-type'] || 'image/jpeg';

      const message = await this.anthropic.messages.create({
        model: CONFIG.AI_MODEL || 'claude-3-haiku-20240307',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: { type: 'base64', media_type: mediaType, data: base64Image },
              },
              {
                type: 'text',
                text: `Judge this photo for theme "${battleTheme}". Rate 0-10. JSON: { "score": 8.5, "commentary": "...", "vibeCheck": "🔥 Epic", "category": "epic" }`
              }
            ],
          },
        ],
      });

      const responseText = message.content[0].text;
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) throw new Error('No JSON found');
      
      const result = JSON.parse(jsonMatch[0]);
      // ✅ FIX: Ensure score is a Number
      result.score = parseFloat(result.score);
      return result;

    } catch (error) {
      console.error('AI Service Error:', error.message);
      return this._getMockAnalysis();
    }
  }

  _getMockAnalysis() {
    return {
      // ✅ FIX: Return a Number, not a String
      score: parseFloat((5 + Math.random() * 4).toFixed(1)),
      commentary: "This photo has great composition! (Mock Analysis)",
      vibeCheck: "✨ Verified",
      category: ["epic", "based", "mid"][Math.floor(Math.random() * 3)],
      strengths: ["Lighting", "Composition"]
    };
  }
}

export default new AIService();