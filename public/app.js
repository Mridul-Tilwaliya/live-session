(() => {
  const startBtn = document.getElementById('startBtn');
  const sessionInfo = document.getElementById('sessionInfo');
  const sessionIdEl = document.getElementById('sessionId');
  const sessionLinkEl = document.getElementById('sessionLink');
  const copyBtn = document.getElementById('copyBtn');
  const playerCard = document.getElementById('playerCard');
  const sessionLabel = document.getElementById('sessionLabel');
  const roleBadge = document.getElementById('roleBadge');
  const openInNew = document.getElementById('openInNew');

  const isStudentPath = location.pathname.startsWith('/s/');
  let currentUniqueId = null;

  async function createSession() {
    startBtn.disabled = true;
    startBtn.textContent = 'Creating...';
    try {
      const resp = await fetch('/api/sessions', { method: 'POST', headers: { 'Content-Type': 'application/json' } });
      const data = await resp.json();
      if (!data.success) throw new Error('Failed');
      const session = data.session;
      renderSession(session, 'admin');
    } catch (e) {
      alert('Failed to create session. Please try again.');
    } finally {
      startBtn.disabled = false;
      startBtn.textContent = 'START SESSION';
    }
  }

  async function loadSession(uniqueId) {
    try {
      const resp = await fetch(`/api/sessions/${encodeURIComponent(uniqueId)}`);
      const data = await resp.json();
      if (!data.success) throw new Error('Not found');
      renderSession(data.session, 'student');
    } catch (e) {
      alert('Session not found or expired.');
    }
  }

  function renderSession(session, role) {
    currentUniqueId = session.unique_id;

    // Show admin info if role is admin
    if (role === 'admin') {
      sessionIdEl.textContent = session.unique_id;
      sessionLinkEl.textContent = session.userurl;
      sessionLinkEl.href = session.userurl;
      sessionInfo.classList.remove('hidden');
      openInNew.onclick = () => window.open(session.userurl, '_blank');
    } else {
      // hide admin controls
      const adminControls = document.getElementById('admin-controls');
      if (adminControls) adminControls.style.display = 'none';
      openInNew.style.display = 'none';
    }

    roleBadge.textContent = role === 'admin' ? 'Admin' : 'Student';
    sessionLabel.textContent = `Session: ${session.unique_id}`;
    playerCard.classList.remove('hidden');

    // Initialize video.js (already auto by data-setup, but ensure ready)
    if (window.videojs) {
      const player = window.videojs('videoPlayer');
      // Hook for future enhancements (e.g., sync play/pause via WebSocket)
      player.ready(() => {
        // no-op; default controls already available
      });
    }
  }

  // Clipboard copy
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const url = sessionLinkEl.textContent;
      try {
        await navigator.clipboard.writeText(url);
        copyBtn.textContent = 'Copied!';
        setTimeout(() => (copyBtn.textContent = 'Copy'), 1200);
      } catch (e) {
        alert('Copy failed. Please copy manually.');
      }
    });
  }

  if (isStudentPath) {
    const uniqueId = location.pathname.replace('/s/', '').trim();
    loadSession(uniqueId);
  } else {
    startBtn?.addEventListener('click', createSession);
  }
})();


