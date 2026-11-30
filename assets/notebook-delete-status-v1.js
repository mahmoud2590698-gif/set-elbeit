(() => {
  const KEY = 'seb.notebook.v1';
  const DB = 'seb-notebook';

  function statusNode() {
    let node = document.querySelector('section[aria-label="ملاحظة جديدة"] .seb-note.saved[role="status"]');
    if (node) return node;
    const panel = document.querySelector('section[aria-label="ملاحظة جديدة"] .seb-panel');
    if (!panel) return null;
    node = document.createElement('p');
    node.className = 'seb-note saved';
    node.setAttribute('role', 'status');
    panel.appendChild(node);
    return node;
  }

  function readNote(id) {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw === null) return null;
      const notes = JSON.parse(raw);
      if (!Array.isArray(notes)) return null;
      return notes.find(note => note && note.id === id) || false;
    } catch { return null; }
  }

  function readNotesState(id) {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw === null) return null;
      const notes = JSON.parse(raw);
      if (!Array.isArray(notes)) return null;
      return notes.some(note => note && note.id === id);
    } catch { return null; }
  }

  function audioIsGone(id) {
    return new Promise(resolve => {
      let settled = false;
      const finish = value => {
        if (settled) return;
        settled = true;
        resolve(value);
      };
      if (!('indexedDB' in window)) return finish(null);
      let request;
      try { request = indexedDB.open(DB, 1); } catch { return finish(null); }
      request.onupgradeneeded = event => {
        if (event.oldVersion === 0) {
          try { request.transaction?.abort(); } catch { /* no database to inspect */ }
        }
      };
      request.onerror = () => finish(null);
      request.onsuccess = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('audio')) {
          db.close();
          finish(null);
          return;
        }
        try {
          const tx = db.transaction('audio', 'readonly');
          const get = tx.objectStore('audio').get(id);
          get.onsuccess = () => {
            const gone = get.result === undefined;
            db.close();
            finish(gone);
          };
          get.onerror = () => { db.close(); finish(null); };
          tx.onabort = () => { db.close(); finish(null); };
        } catch { db.close(); finish(null); }
      };
    });
  }

  async function resultMessage(id, hadAudio) {
    const stillStored = readNotesState(id);
    if (stillStored === true) return 'تعذر حذف الملاحظة؛ ما زالت محفوظة على هذا الجهاز.';
    if (stillStored === null) return 'تعذر التحقق من حذف الملاحظة من هذا الجهاز. لا تعتمدي على اختفاء البطاقة وحده.';
    if (hadAudio === true) {
      const audioGone = await audioIsGone(id);
      if (audioGone === false) return 'حُذفت الملاحظة النصية، لكن التسجيل الصوتي ما زال محفوظًا على هذا الجهاز.';
      if (audioGone === null) return 'حُذفت الملاحظة النصية، لكن تعذر تأكيد حذف التسجيل الصوتي من هذا الجهاز.';
    } else if (hadAudio === null) {
      return 'حُذفت الملاحظة النصية، لكن تعذر تأكيد حالة التسجيل الصوتي من هذا الجهاز.';
    }
    return 'حُذفت الملاحظة من هذا الجهاز.';
  }

  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('button');
    if (!button || button.textContent.trim() !== 'حذف') return;
    const card = button.closest('[data-note]');
    if (!card) return;
    const id = card.getAttribute('data-note');
    if (!id) return;

    const existing = readNote(id);
    const hadAudio = existing && typeof existing === 'object' ? !!existing.hasAudio : null;
    const node = statusNode();
    if (node) node.textContent = 'جارٍ التحقق من حذف الملاحظة…';

    const deadline = Date.now() + 5000;
    let complete = false;
    const check = async () => {
      if (complete) return;
      const cardStillVisible = Array.from(document.querySelectorAll('[data-note]'))
        .some(item => item.getAttribute('data-note') === id);
      if (cardStillVisible && Date.now() < deadline) {
        window.setTimeout(check, 100);
        return;
      }
      complete = true;
      const message = await resultMessage(id, hadAudio);
      const liveNode = statusNode();
      if (liveNode) liveNode.textContent = message;
    };
    window.setTimeout(check, 0);
  }, true);
})();
