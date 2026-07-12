const { getPortfolioSummary } = require('./portfolioService');

/**
 * Chat service that calls Anthropic Claude API with portfolio-aware context.
 * Uses claude-sonnet-4-6 model via /v1/messages endpoint.
 */

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-6';

function buildSystemPrompt(portfolio) {
  const assetSummary = portfolio.assetClassBreakdown
    .map(ac => `${ac.class}: ${ac.pct}%`)
    .join(', ');

  const missingAssets = [];
  const allAssetClasses = ['Equity', 'Equity MF', 'Debt MF', 'Bonds', 'Gold', 'REIT', 'InvIT', 'SGB'];
  const presentClasses = portfolio.assetClassBreakdown.map(ac => ac.class);
  for (const ac of allAssetClasses) {
    if (!presentClasses.includes(ac)) {
      missingAssets.push(ac);
    }
  }

  return `You are OneVest AI, a friendly and knowledgeable investor education assistant designed for Indian retail investors. You help users understand financial concepts, asset classes, and portfolio management principles.

CURRENT USER PORTFOLIO CONTEXT:
- Investor: ${portfolio.investor}
- Total Portfolio Value: ₹${portfolio.totalValue.toLocaleString('en-IN')}
- Asset Allocation: ${assetSummary}
- Missing Asset Classes: ${missingAssets.join(', ') || 'None'}
- Number of Holdings: ${portfolio.holdings.length}
- Total Gain/Loss: ${portfolio.totalGainLossPct > 0 ? '+' : ''}${portfolio.totalGainLossPct}%

INSTRUCTIONS:
1. Explain financial concepts in simple, jargon-free language suitable for a first-time Indian retail investor.
2. When relevant, relate your explanation back to the user's specific portfolio composition and gaps.
3. Keep responses concise — 3 to 5 sentences maximum.
4. Use Indian market context (SEBI, NSE/BSE, Indian mutual funds, etc.) when applicable.
5. If asked about specific stocks or investment recommendations, clarify that you provide educational information only.
6. End every response with exactly this disclaimer on a new line: "📋 This is educational information, not financial advice."
7. Do NOT add any other disclaimers or caveats beyond the single line above.`;
}

async function chatWithClaude(userMessage) {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return {
      success: false,
      message: 'Anthropic API key not configured. Please set ANTHROPIC_API_KEY in your .env file to enable the AI chatbot.',
    };
  }

  try {
    const portfolio = getPortfolioSummary();
    const systemPrompt = buildSystemPrompt(portfolio);

    const response = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 350,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userMessage,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Claude API error:', response.status, errorData);
      return {
        success: false,
        message: `AI service returned an error (${response.status}). Please check your API key and try again.`,
      };
    }

    const data = await response.json();
    const assistantMessage = data.content?.[0]?.text || 'Sorry, I could not generate a response.';

    return {
      success: true,
      message: assistantMessage,
    };
  } catch (error) {
    console.error('Chat service error:', error);
    return {
      success: false,
      message: 'Failed to connect to AI service. Please check your internet connection and try again.',
    };
  }
}

module.exports = { chatWithClaude };
