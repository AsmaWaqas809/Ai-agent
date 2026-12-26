
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const messagesContainer = document.getElementById("messages");
const welcomeScreen = document.getElementById("welcomeScreen");
const newChatBtn = document.getElementById("newChatBtn");
const sidebar = document.getElementById("sidebar");
const menuBtn = document.getElementById("menuBtn");

let conversation = [];
let isLoading = false;

// Create a message element safely
function addMessage(role, content) {
  const message = document.createElement("div");

  message.className = `message ${role}`;

  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.textContent = role === "user" ? "A" : "✦";

  const messageContent = document.createElement("div");
  messageContent.className = "message-content";

  const paragraph = document.createElement("p");
  paragraph.textContent = content;

  messageContent.appendChild(paragraph);
  message.appendChild(avatar);
  message.appendChild(messageContent);

  messagesContainer.appendChild(message);

  scrollToBottom();
}

// Scroll chat to bottom
function scrollToBottom() {
  const chatArea = document.getElementById("chatArea");

  chatArea.scrollTop = chatArea.scrollHeight;
}

// Show typing animation
function showTyping() {
  const typing = document.createElement("div");

  typing.id = "typingIndicator";
  typing.className = "typing";
  typing.textContent = "✦ AI is thinking...";

  messagesContainer.appendChild(typing);

  scrollToBottom();
}

// Remove typing animation
function removeTyping() {
  const typing = document.getElementById("typingIndicator");

  if (typing) {
    typing.remove();
  }
}

// Send message to OpenAI backend
async function sendMessage() {
  const text = messageInput.value.trim();

  if (!text || isLoading) return;

  isLoading = true;

  welcomeScreen.style.display = "none";

  messageInput.value = "";
  messageInput.style.height = "auto";

  sendBtn.disabled = true;

  // Display user message
  addMessage("user", text);

  conversation.push({
    role: "user",
    content: text
  });

  showTyping();

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: conversation
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Something went wrong.");
    }

    if (!data.reply) {
      throw new Error("AI returned an empty response.");
    }

    // Save AI response
    conversation.push({
      role: "assistant",
      content: data.reply
    });

    removeTyping();

    addMessage("assistant", data.reply);

  } catch (error) {
    removeTyping();

    // Remove failed user request from conversation
    conversation.pop();

    addMessage(
      "assistant",
      "Sorry! " + error.message +
      "\n\nPlease check your connection and try again."
    );

    console.error("Chat Error:", error);

  } finally {
    isLoading = false;
    sendBtn.disabled = false;
    messageInput.focus();
  }
}

// Send button
sendBtn.addEventListener("click", sendMessage);

// Enter to send, Shift + Enter for new line
messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

// Automatically resize textarea
messageInput.addEventListener("input", () => {
  messageInput.style.height = "auto";
  messageInput.style.height =
    Math.min(messageInput.scrollHeight, 160) + "px";
});

// Start a new chat
newChatBtn.addEventListener("click", () => {
  conversation = [];

  messagesContainer.innerHTML = "";

  welcomeScreen.style.display = "flex";

  messageInput.value = "";
  messageInput.focus();

  sidebar.classList.remove("open");
});

// Suggestion cards
document.querySelectorAll(".suggestion-card").forEach((card) => {
  card.addEventListener("click", () => {
    messageInput.value = card.dataset.prompt;
    sendMessage();
  });
});

// Mobile sidebar
menuBtn.addEventListener("click", () => {
  sidebar.classList.toggle("open");
});

// Sidebar navigation
document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    const tool = button.dataset.tool;

    if (tool !== "chat") {
      alert("This feature will be added in the next development step!");
      return;
    }

    document.querySelectorAll(".nav-item").forEach((item) => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    sidebar.classList.remove("open");
  });
});

console.log("AI Agent frontend loaded successfully!");
