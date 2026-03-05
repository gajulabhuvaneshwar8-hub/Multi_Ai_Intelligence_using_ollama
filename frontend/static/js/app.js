// Minimal, robust frontend to talk to /api/chat
function addMessage(role, text) {
  const messages = document.getElementById('messages');
  const div = document.createElement('div');
  div.className = 'message ' + role;
  div.textContent = text;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

function addTypingIndicator() {
  const messages = document.getElementById('messages');
  const div = document.createElement('div');
  div.id = 'typing-indicator';
  div.className = 'message assistant typing';
  div.textContent = '...';
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

function removeTypingIndicator() {
  const el = document.getElementById('typing-indicator');
  if (el) el.remove();
}

async function sendPrompt() {
  const input = document.getElementById('prompt-input');
  if (!input) return;
  const prompt = input.value.trim();
  if (!prompt) return;

  console.log('Sending:', prompt);
  addMessage('user', prompt);
  input.value = '';

  addTypingIndicator();

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: prompt })
    });

    const data = await res.json();
    console.log('Received:', data);
    removeTypingIndicator();

    if (data.response) addMessage('assistant', data.response);
    else if (data.error) addMessage('assistant', 'Error: ' + data.error);
    else addMessage('assistant', JSON.stringify(data));
  } catch (err) {
    removeTypingIndicator();
    console.error(err);
    addMessage('assistant', 'Error: ' + (err.message || err));
  }
}

// Button and enter-key handlers
const sendBtn = document.getElementById('send-btn');
if (sendBtn) sendBtn.addEventListener('click', sendPrompt);

const promptInput = document.getElementById('prompt-input');
if (promptInput) {
  promptInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendPrompt();
    }
  });
}
