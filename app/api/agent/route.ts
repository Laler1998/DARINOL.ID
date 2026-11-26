import { NextResponse } from "next/server";
import { getTrendRadarModel } from "@/lib/openrouter";
import { agentRequestSchema, createTrendAgent } from "@/lib/trend-agent";

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 120_000) {
    return NextResponse.json({ error: "Ukuran request terlalu besar." }, { status: 413 });
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json({ error: "Request tidak valid." }, { status: 400 });
  }

  if (new TextEncoder().encode(rawBody).byteLength > 120_000) {
    return NextResponse.json({ error: "Ukuran request terlalu besar." }, { status: 413 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Request tidak valid." }, { status: 400 });
  }

  const language = typeof payload === "object" && payload !== null && "language" in payload && payload.language === "en"
    ? "en"
    : "id";
  const parsed = agentRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: language === "en" ? "The question, conversation history, or radar data is invalid." : "Pertanyaan, riwayat, atau data radar tidak valid." },
      { status: 400 },
    );
  }

  const model = getTrendRadarModel();
  if (!model) {
    return NextResponse.json(
      { error: language === "en" ? "OPENROUTER_API_KEY is not configured on the server." : "OPENROUTER_API_KEY belum dikonfigurasi di server." },
      { status: 503 },
    );
  }

  const { message, topics, history } = parsed.data;
  const conversation = history
    .slice(-8)
    .map((item) => `${item.role === "user" ? "Pengguna" : "Darinol"}: ${item.content}`)
    .join("\n");

  try {
    const agent = createTrendAgent(model, topics, language);
    const result = await agent.generate({
      prompt: `${conversation ? `Riwayat percakapan:\n${conversation}\n\n` : ""}Pesan terbaru pengguna:\n${message}`,
      abortSignal: request.signal,
    });

    const toolsUsed = [...new Set(
      result.steps.flatMap((step) => step.toolCalls.map((toolCall) => toolCall.toolName)),
    )];

    return NextResponse.json({ answer: result.text, toolsUsed });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error
          ? `${language === "en" ? "The agent failed to respond" : "Agent gagal merespons"}: ${error.message}`
          : language === "en" ? "The agent failed to respond." : "Agent gagal merespons.",
      },
      { status: 502 },
    );
  }
}
