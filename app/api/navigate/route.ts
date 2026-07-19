import { NextRequest, NextResponse } from 'next/server';
import nvidia, { STADIUM_SYSTEM_PROMPT, FEW_SHOT_MESSAGES } from '@/lib/nvidia';
import { getCurrentZones } from '@/lib/stadium-data';
import { getZoneSummary } from '@/lib/crowd-analysis';
import { checkRateLimit } from '@/lib/rate-limiter';
import { sanitizeInput, isNonEmpty } from '@/lib/sanitize';
import type { NavigateResponse } from '@/types';
import type OpenAI from 'openai';

function stripMarkdownFences(text: string): string {
  return text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';
    const rateLimit = checkRateLimit(ip);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests' },
        {
          status: 429,
          headers: { 'Retry-After': Math.ceil(rateLimit.resetMs / 1000).toString() },
        }
      );
    }

    const body: Record<string, unknown> = await req.json();
    const from = body.from;
    const to = body.to;

    if (!from || !to || typeof from !== 'string' || typeof to !== 'string' || !isNonEmpty(from) || !isNonEmpty(to)) {
      return NextResponse.json({ error: 'Missing or invalid from/to fields' }, { status: 400 });
    }

    const sanitizedFrom = sanitizeInput(from);
    const sanitizedTo = sanitizeInput(to);

    const zones = getCurrentZones();
    const zoneSummary = getZoneSummary(zones);

    const systemContent = STADIUM_SYSTEM_PROMPT +
      '\n\nCurrent Stadium Crowd Data:\n' + zoneSummary +
      '\n\nRespond ONLY with valid JSON. No markdown. No explanation outside JSON.\nSchema: {"route": [{"from": string, "to": string, "instruction": string, "reason": string, "crowdLevel": "ok"|"warning"|"critical"}], "reasoning": string, "avoidedZones": [string], "estimatedMinutes": number}';

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: 'system' as const, content: systemContent },
      ...FEW_SHOT_MESSAGES,
      { role: 'user' as const, content: `Navigate from ${sanitizedFrom} to ${sanitizedTo}. Analyze crowd density at each zone along potential routes, then recommend the optimal path avoiding congested areas.` },
    ];

    const response = await nvidia.chat.completions.create({
      model: 'nvidia/llama-3.3-nemotron-super-49b-v1',
      messages,
      stream: false,
      temperature: 0.3,
      max_tokens: 1024,
    });

    const responseContent = response.choices[0]?.message?.content || '';

    try {
      const cleaned = stripMarkdownFences(responseContent);
      const jsonResponse: NavigateResponse = JSON.parse(cleaned);
      return NextResponse.json(jsonResponse, { status: 200 });
    } catch {
      const fallbackResponse: NavigateResponse = {
        route: [
          {
            from: sanitizedFrom,
            to: sanitizedTo,
            instruction: 'Head directly to your destination.',
            reason: 'Could not generate optimal route from AI.',
            crowdLevel: 'ok',
          },
        ],
        reasoning: 'Fallback route generated due to JSON parsing error.',
        avoidedZones: [],
        estimatedMinutes: 5,
      };
      return NextResponse.json(fallbackResponse, { status: 200 });
    }
  } catch (error) {
    const status = error instanceof Error && error.message.includes('429') ? 429 : 500;
    return NextResponse.json({ error: 'Internal server error' }, { status });
  }
}
