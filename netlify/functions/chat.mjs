
export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method not allowed" })
    };
  }

  try {
    const { message } = JSON.parse(event.body || "{}");

    if (!message || typeof message !== "string") {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Please enter a message." })
      };
    }

    const text = message.toLowerCase();
    let reply = "";

    if (text.includes("hello") || text.includes("hi") || text.includes("hey")) {
      reply = "Hello! Welcome to TradeFlow Plumbing. How can we help you today?";
    } else if (text.includes("leak") || text.includes("leaking") || text.includes("burst")) {
      reply = "I'm sorry to hear that. Is the leak causing immediate flooding or damage?";
    } else if (text.includes("emergency") || text.includes("urgent") || text.includes("flood")) {
      reply = "Thank you for letting us know. This sounds urgent. Please contact the plumbing team directly for immediate assistance. Could you also tell me your UK postcode?";
    } else if (text.includes("blocked") || text.includes("drain")) {
      reply = "We can help with a blocked drain. Could you tell me your UK postcode?";
    } else if (text.includes("boiler") || text.includes("heating")) {
      reply = "We can help with a heating enquiry. Could you briefly describe the problem?";
    } else if (text.includes("postcode")) {
      reply = "Please enter your full UK postcode so we can record your location.";
    } else {
      reply = "Thank you for contacting TradeFlow Plumbing. Could you tell me your name, UK postcode and a little more about the plumbing problem?";
    }

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ reply })
    };

  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Something went wrong." })
    };
  }
}
