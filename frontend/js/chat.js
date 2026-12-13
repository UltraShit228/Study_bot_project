if (!Storage.getToken()) {
    window.location.href = "login.html";
}

let currentSessionId = null;

const sessionsList = document.getElementById("sessions-list");
const messagesBox = document.getElementById("messages-box");
const messageForm = document.getElementById("message-form");
const messageInput = document.getElementById("message-input");
const sendButton = messageForm.querySelector('button[type="submit"]');

function showHint(text) {
    messagesBox.replaceChildren();
    const hint = document.createElement("div");
    hint.className = "empty-hint";
    hint.textContent = text;
    messagesBox.appendChild(hint);
}

function appendMessage(sender, text) {
    const hint = messagesBox.querySelector(".empty-hint");
    if (hint) hint.remove();

    const div = document.createElement("div");
    div.className = `message ${sender}`;
    // textContent treats message content as text and prevents HTML injection.
    div.textContent = text;
    messagesBox.appendChild(div);
    messagesBox.scrollTop = messagesBox.scrollHeight;
}

async function loadSessions() {
    const sessions = await apiRequest("/chat/sessions");
    sessionsList.replaceChildren();

    sessions.forEach((session) => {
        const item = document.createElement("div");
        item.className = `session-item ${session.id === currentSessionId ? "active" : ""}`;

        const title = document.createElement("span");
        title.textContent = `Диалог #${session.id}`;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";
        deleteButton.title = "Удалить";
        deleteButton.setAttribute("aria-label", `Удалить диалог ${session.id}`);
        deleteButton.textContent = "✕";

        item.append(title, deleteButton);
        item.addEventListener("click", () => selectSession(session.id));

        deleteButton.addEventListener("click", async (event) => {
            event.stopPropagation();
            deleteButton.disabled = true;
            try {
                await apiRequest(`/chat/session/${session.id}`, "DELETE");
                if (currentSessionId === session.id) {
                    currentSessionId = null;
                    showHint("Диалог удалён. Создайте новый или выберите другой.");
                }
                await loadSessions();
            } catch (error) {
                alert(error.message);
                deleteButton.disabled = false;
            }
        });

        sessionsList.appendChild(item);
    });
}

async function selectSession(sessionId) {
    currentSessionId = sessionId;
    await loadSessions();

    const history = await apiRequest(`/chat/history/${sessionId}`);
    messagesBox.replaceChildren();

    if (history.length === 0) {
        showHint("Напишите первое сообщение!");
    } else {
        history.forEach((msg) => appendMessage(msg.sender, msg.content));
    }
}

document.getElementById("new-chat-btn").addEventListener("click", async () => {
    try {
        const newSession = await apiRequest("/chat/session", "POST");
        await selectSession(newSession.id);
    } catch (error) {
        alert(error.message);
    }
});

messageForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = messageInput.value.trim();
    if (!text || sendButton.disabled) return;

    sendButton.disabled = true;
    messageInput.disabled = true;

    try {
        if (!currentSessionId) {
            const newSession = await apiRequest("/chat/session", "POST");
            currentSessionId = newSession.id;
            await loadSessions();
        }

        messageInput.value = "";
        appendMessage("user", text);

        const botMsg = await apiRequest("/chat/message", "POST", {
            session_id: currentSessionId,
            text
        });
        appendMessage("bot", botMsg.content);
    } catch (error) {
        appendMessage("bot", `Не удалось отправить сообщение: ${error.message}`);
    } finally {
        sendButton.disabled = false;
        messageInput.disabled = false;
        messageInput.focus();
    }
});

document.getElementById("logout-btn").addEventListener("click", () => {
    Storage.removeToken();
    window.location.href = "login.html";
});

loadSessions().catch((error) => {
    showHint(`Не удалось загрузить диалоги: ${error.message}`);
});
