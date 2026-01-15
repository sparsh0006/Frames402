import Anthropic from '@anthropic-ai/sdk';
import { CONFIG } from '../config/constants.js';
import axios from 'axios';

const anthropic = new Anthropic({
  apiKey: CONFIG.ANTHROPIC_API_KEY,
});

class AIService {
  /**
   * Analyze photo and provide rating + commentary
   */
  async analyzePhoto(ipfsHash, battleTheme) {
    try {
      // Fetch image from IPFS
      const imageUrl = `${CONFIG.PINATA_GATEWAY}${ipfsHash}`;
      const imageResponse = await axios.get(imageUrl, { 
        responseType: 'arraybuffer' 
      });
      
      const base64Image = Buffer.from(imageResponse.data).toString('base64');
      const mediaType = imageResponse.headers['content-type'] || 'image/jpeg';

      // Call Claude with vision
      const message = await anthropic.messages.create({
        model: CONFIG.AI_MODEL,
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: mediaType,
                  data: base64Image,
                },
              },
              {
                type: 'text',
                text: `You are judging a photo battle with the theme: "${battleTheme}".

Rate this photo on a scale of 0-10 and provide entertaining commentary.

Respond ONLY with JSON in this exact format:
{
  "score": 8.5,
  "commentary": "This hits different! Great composition and lighting.",
  "vibeCheck": "🔥 Legendary",
  "strengths": ["Creative angle", "Perfect timing"],
  "category": "epic"
}

Categories: epic, based, mid, cringe
Keep it fun and energetic like you're a hype commentator!`
              }
            ],
          },
        ],
      });

      // Parse Claude's response
      const responseText = message.content[0].text;
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) {
        throw new Error('Failed to parse AI response');
      }

      const analysis = JSON.parse(jsonMatch[0]);

      return {
        success: true,
        score: analysis.score || 5.0,
        commentary: analysis.commentary || 'Interesting submission!',
        vibeCheck: analysis.vibeCheck || '👍 Solid',
        strengths: analysis.strengths || [],
        category: analysis.category || 'mid',
        analyzedAt: new Date().toISOString()
      };

    } catch (error) {
      console.error('AI analysis error:', error);
      
      // Fallback response if AI fails
      return {
        success: false,
        score: 5.0,
        commentary: 'Unable to analyze photo at this time.',
        vibeCheck: '⏳ Processing...',
        strengths: [],
        category: 'mid',
        error: error.message
      };
    }
  }

  /**
   * Generate battle summary after resolution
   */
  async generateBattleSummary(battleData) {
    try {
      const message = await anthropic.messages.create({
        model: CONFIG.AI_MODEL,
        max_tokens: 512,
        messages: [
          {
            role: 'user',
            content: `Summarize this photo battle in a fun, hype way:

Theme: ${battleData.theme}
Total Photos: ${battleData.photoCount}
Winner: Photo #${battleData.winnerId}
Total Pot: $${battleData.totalPot} USDC

Write 2-3 sentences like a sports announcer calling the final moments. Make it exciting!`
          }
        ],
      });

      return {
        success: true,
        summary: message.content[0].text
      };

    } catch (error) {
      console.error('Battle summary error:', error);
      return {
        success: false,
        summary: `Battle "${battleData.theme}" complete! Photo #${battleData.winnerId} takes the $${battleData.totalPot} pot!`
      };
    }
  }

  /**
   * Get AI-powered betting suggestion
   */
  async getBettingSuggestion(photos) {
    try {
      const photoData = photos.map(p => ({
        id: p.id,
        score: p.aiScore,
        currentBets: p.totalBets
      }));

      const message = await anthropic.messages.create({
        model: CONFIG.AI_MODEL,
        max_tokens: 256,
        messages: [
          {
            role: 'user',
            content: `Given these photos with AI scores and current betting amounts:

${JSON.stringify(photoData, null, 2)}

Which photo has the best value bet? Consider both AI score and current betting (less bets = better odds).

Respond with JSON:
{
  "recommendedPhotoId": 1,
  "reason": "High AI score but low bets - undervalued!"
}`
          }
        ],
      });

      const responseText = message.content[0].text;
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      return null;

    } catch (error) {
      console.error('Betting suggestion error:', error);
      return null;
    }
  }
}

export default new AIService();