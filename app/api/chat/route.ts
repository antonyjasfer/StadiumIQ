import { NextRequest, NextResponse } from 'next/server';
import nvidia, { STADIUM_SYSTEM_PROMPT, FEW_SHOT_MESSAGES } from '@/lib/nvidia';
import { getCurrentZones } from '@/lib/stadium-data';
import { getZoneSummary } from '@/lib/crowd-analysis';
import { checkRateLimit } from '@/lib/rate-limiter';
import { sanitizeInput, isNonEmpty } from '@/lib/sanitize';
import type OpenAI from 'openai';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';
    const rateLimit = checkRateLimit(ip);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait before sending another message.' },
        {
          status: 429,
          headers: { 'Retry-After': Math.ceil(rateLimit.resetMs / 1000).toString() },
        }
      );
    }

    const body: Record<string, unknown> = await req.json();
    const message = body.message;

    if (!message || typeof message !== 'string' || !isNonEmpty(message)) {
      return NextResponse.json({ error: 'Message is required and must be non-empty string' }, { status: 400 });
    }

    const sanitizedMessage = sanitizeInput(message);

    const zones = getCurrentZones();
    const zoneSummary = getZoneSummary(zones);

    const systemContent = STADIUM_SYSTEM_PROMPT + '\n\nCurrent Stadium Crowd Data:\n' + zoneSummary;

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: 'system' as const, content: systemContent },
      ...FEW_SHOT_MESSAGES,
      { role: 'user' as const, content: sanitizedMessage },
    ];

    const stream = await nvidia.chat.completions.create({
      model: 'nvidia/llama-3.3-nemotron-super-49b-v1',
      messages,
      stream: true,
      temperature: 0.7,
      max_tokens: 500,
    });

    const encoder = new TextEncoder();
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content;
            if (content) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ token: content, content })}\n\n`));
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : 'Stream error';
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: errorMessage })}\n\n`));
          controller.close();
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    const status = error instanceof Error && error.message.includes('429') ? 429 : 500;
    return NextResponse.json({ error: 'Internal server error' }, { status });
  }
}
