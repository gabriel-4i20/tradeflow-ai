
export default async (request) => {
  if (request.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405 }
    );
  }

  try {
    const { message } = await request.json();

    if (!message || typeof message !== "string") {
      return new Response(
        JSON.stringify({ error: "Please enter a message." }),
        { status: 400 }
      );
    }

    const apiKey = Netlify.env.get("OPENAI_API_KEY");

    if (!apiKey) {
      throw new Error("Missing API key");
    }

    const instructions = `
You are TradeFlow AI, a polite and professional receptionist
for a plumbing business in the United Kingdom.

Speak naturally in British English.

Your job is to collect:
1. Customer name
2. UK postcode
3. Plumbing problem
4. Preferred availability
5. Whether the issue is urgent

Ask one question at a time.
Be concise and helpful.
Do not invent prices, appointments or guarantees.
For dangerous situations, advise the customer to contact
the appropriate emergency service.
Do not request payment details or passwords.
`;

    const openaiResponse = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-6.1-terra",
          instructions,
          input: message
        })
      }
    );

    const result = await openaiResponse.json();

    if (!openaiResponse.ok) {
      console.error("OpenAI error:", result);
      throw new Error("AI service error");
    }

    const reply = result.output
      ?.flatMap(item => item.content || [])
      .find(item => item.type === "output_text")
      ?.text;

    if (!reply) {
      throw new Error("Empty AI response");
    }

    return new Response(
      JSON.stringify({ reply }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" }
      }
    );

  } catch (error) {
    console.error("Chat function error:", error);

    return new Response(
      JSON.stringify({
        error: "The assistant is temporarily unavailable."
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
};
