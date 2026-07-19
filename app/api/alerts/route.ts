import { NextResponse } from 'next/server';
import nvidia, { STADIUM_SYSTEM_PROMPT } from '@/lib/nvidia';
import { getCurrentZones } from '@/lib/stadium-data';
import { enrichZones, getZoneSummary } from '@/lib/crowd-analysis';
import type { AlertsResponse } from '@/types';
import type OpenAI from 'openai';

function stripMarkdownFences(text: string): string {
  return text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
}

export async function GET() {
  try {
    const zones = getCurrentZones();
    const enrichedZones = enrichZones(zones);

    const highDensityZones = enrichedZones.filter(z => z.density >= 60);

    if (highDensityZones.length === 0) {
      const emptyResponse: AlertsResponse = {
        alerts: [],
        summary: 'All zones are at normal capacity.',
        criticalZones: [],
      };
      return NextResponse.json(emptyResponse, { status: 200 });
    }

    const zoneSummary = getZoneSummary(zones);
    const systemContent = STADIUM_SYSTEM_PROMPT +
      '\n\nCurrent Stadium Crowd Data:\n' + zoneSummary +
      '\n\nYou are generating operational alerts. Respond ONLY with valid JSON. No markdown. No explanation outside JSON.\nSchema: {"alerts": [{"zoneId": string, "zoneName": string, "density": number, "alertLevel": "warning"|"critical", "recommendation": string}], "summary": string, "criticalZones": [string]}';

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: 'system' as const, content: systemContent },
      { role: 'user' as const, content: 'Analyze the current crowd data and generate actionable alerts for all zones at or above 60% capacity. For each alert, provide a specific recommendation to address the situation.' },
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
      const jsonResponse: AlertsResponse = JSON.parse(cleaned);
      return NextResponse.json(jsonResponse, { status: 200 });
    } catch {
      const fallbackResponse: AlertsResponse = {
        alerts: highDensityZones.map(z => ({
          zoneId: z.id,
          zoneName: z.name,
          density: z.density,
          alertLevel: z.alertLevel,
          recommendation: 'Monitor crowd levels and dispatch staff if density continues rising.',
        })),
        summary: 'High density zones detected. Generated fallback alerts.',
        criticalZones: highDensityZones
          .filter(z => z.alertLevel === 'critical')
          .map(z => z.name),
      };
      return NextResponse.json(fallbackResponse, { status: 200 });
    }
  } catch (error) {
    const status = error instanceof Error && error.message.includes('429') ? 429 : 500;
    return NextResponse.json({ error: 'Internal server error' }, { status });
  }
}
