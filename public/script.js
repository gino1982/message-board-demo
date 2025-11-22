const messageForm = document.getElementById('messageForm');
const messagesList = document.getElementById('messagesList');

// Fetch messages on load
document.addEventListener('DOMContentLoaded', fetchMessages);

// Handle form submission
messageForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const content = document.getElementById('content').value;
    const submitBtn = messageForm.querySelector('button');

    try {
        submitBtn.disabled = true;
        submitBtn.textContent = '送出中...';

        const response = await fetch('/api/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, content })
        });

        if (!response.ok) {
            throw new Error('Failed to send message');
        }

        // Clear form
        messageForm.reset();

        // Refresh messages
        await fetchMessages();

    } catch (error) {
        console.error('Error:', error);
        alert('發送留言失敗，請稍後再試。');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = '送出留言';
    }
});

async function fetchMessages() {
    try {
        const response = await fetch('/api/messages');
        if (!response.ok) {
            throw new Error('Failed to fetch messages');
        }

        const messages = await response.json();
        renderMessages(messages);
    } catch (error) {
        console.error('Error:', error);
        messagesList.innerHTML = '<p class="loading">載入留言失敗</p>';
    }
}

function renderMessages(messages) {
    if (messages.length === 0) {
        messagesList.innerHTML = '<p class="loading">目前沒有留言，搶頭香！</p>';
        return;
    }

    messagesList.innerHTML = messages.map(msg => `
        <div class="message-card">
            <div class="message-header">
                <span class="message-author">${escapeHtml(msg.name)}</span>
                <span class="message-date">${new Date(msg.created_at).toLocaleString('zh-TW')}</span>
            </div>
            <div class="message-content">${escapeHtml(msg.content)}</div>
        </div>
    `).join('');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
