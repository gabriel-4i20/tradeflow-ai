
export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method not allowed" })
    };
  }

  try {
    const { message, conversation = {} } = JSON.parse(event.body || "{}");

    if (!message || typeof message !== "string") {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Please enter a message." })
      };
    }

    const state = { ...conversation };
    const text = message.trim();
    const lower = text.toLowerCase();

    if (!state.step) {
      state.step = "name";
      return respond(
        "Hello! Welcome to TradeFlow Plumbing. I'm your virtual receptionist. May I have your name, please?",
        state
      );
    }

    if (state.step === "name") {
      state.name = text;
      state.step = "postcode";
      return respond(
        `Thank you, ${state.name}. Could you please provide your UK postcode?`,
        state
      );
    }

    if (state.step === "postcode") {
      state.postcode = text;
      state.step = "problem";
      return respond(
        "Thank you. Could you describe the plumbing problem you're experiencing?",
        state
      );
    }

    if (state.step === "problem") {
      state.problem = text;
      state.step = "urgency";
      return respond(
        "Thank you for explaining. Is this an emergency requiring immediate attention? Please answer yes or no.",
        state
      );
    }

    if (state.step === "urgency") {
      state.urgency = lower.includes("yes") ? "Urgent" : "Not marked urgent";
      state.step = "availability";
      return respond(
        "Understood. When would you prefer the plumber to visit?",
        state
      );
    }

    if (state.step === "availability") {
      state.availability = text;
      state.step = "complete";

      return respond(
        `Thank you, ${state.name}. Your enquiry has been recorded.\n\n` +
        `Name: ${state.name}\n` +
        `Postcode: ${state.postcode}\n` +
        `Problem: ${state.problem}\n` +
        `Urgency: ${state.urgency}\n` +
        `Preferred availability: ${state.availability}\n\n` +
        "A member of the plumbing team will need to confirm availability. Thank you for contacting TradeFlow Plumbing!",
        state
      );
    }

    return respond(
      "Your enquiry has already been recorded. Thank you for contacting TradeFlow Plumbing!",
      state
    );

  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Something went wrong." })
    };
  }
}

function respond(reply, conversation) {
  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reply, conversation })
  };
}
