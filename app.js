
const form = document.getElementById("chat-form");
const input = document.getElementById("message-input");
const chat = document.getElementById("chat");

let conversation = {};
let started = false;

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const message = input.value.trim();
  if (!message) return;

  addMessage(message, "user");
  input.value = "";

  const button = form.querySelector("button");
  input.disabled = true;
  button.disabled = true;
  button.textContent = "Sending...";

  try {
    const response = await fetch("/.netlify/functions/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        conversation
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Connection error");
    }

    conversation = data.conversation || conversation;
    addMessage(data.reply, "assistant");

  } catch (error) {
    console.error(error);
    addMessage(
      "Sorry, I'm having trouble connecting right now.",
      "assistant"
    );
  } finally {
    input.disabled = false;
    button.disabled = false;
    button.textContent = "Send";
    input.focus();
  }
});

function addMessage(text, sender) {
  const message = document.createElement("div");
  message.className = "message " + sender;
  message.textContent = text;
  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
}

if (!started) {
  started = true;
  addMessage(
    "Hello! Welcome to TradeFlow Plumbing. I'm your virtual receptionist. May I have your name, please?",
    "assistant"
  );
}
