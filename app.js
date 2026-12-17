
const form = document.getElementById("chat-form");
const input = document.getElementById("message-input");
const chat = document.getElementById("chat");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const message = input.value.trim();
  if (!message) return;

  addMessage(message, "user");
  input.value = "";
  input.disabled = true;

  const button = form.querySelector("button");
  button.disabled = true;
  button.textContent = "Sending...";

  try {
    const response = await fetch("/.netlify/functions/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Connection error");
    }

    addMessage(data.reply, "assistant");
  } catch (error) {
    addMessage(
      "Sorry, I'm having trouble connecting right now. Please try again.",
      "assistant"
    );
    console.error(error);
  } finally {
    input.disabled = false;
    button.disabled = false;
    button.textContent = "Send";
    input.focus();
  }
});

function addMessage(text, sender) {
  const message = document.createElement("div");
  message.className = `message ${sender}`;
  message.textContent = text;
  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
}
