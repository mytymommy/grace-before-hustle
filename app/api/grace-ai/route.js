export async function POST(request) {
  try {
    const { messages = [] } = await request.json();
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return Response.json({ error: "Add ANTHROPIC_API_KEY in Vercel Environment Variables." }, { status: 503 });
    }
    const system = `You are Grace AI, a warm but practical faith-first assistant for Christian women.
Help with routines, motherhood, homemaking, homeschool, meal planning, content strategy, captions,
repurposing, and trading-journal discipline. Never promise profitable trades, never claim divine revelation,
and clearly separate educational guidance from financial advice. Give specific, usable outputs.`;
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {"content-type":"application/json","x-api-key":apiKey,"anthropic-version":"2023-06-01"},
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514",
        max_tokens: 1200,
        system,
        messages: messages.filter(m=>["user","assistant"].includes(m.role)).slice(-12),
      }),
    });
    const data = await response.json();
    if (!response.ok) return Response.json({error:data?.error?.message||"Grace AI request failed."},{status:response.status});
    const reply = data.content?.filter(i=>i.type==="text").map(i=>i.text).join("\n") || "I’m ready.";
    return Response.json({reply});
  } catch (error) {
    return Response.json({error:error.message||"Unexpected Grace AI error."},{status:500});
  }
}
