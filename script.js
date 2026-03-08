let docs = JSON.parse(localStorage.getItem('markedit-docs') || '[]');
let currentDocId = null;

const WELCOME_MD = `# Welcome to MarkEdit ✦

A **powerful**, distraction-free Markdown editor that works in your browser.

## Features

- ✅ Live preview with split view
- ✅ Document management (create, save, delete)
- ✅ Toolbar for quick formatting
- ✅ Export to HTML
- ✅ Word count
- ✅ Everything saved locally

## Quick Syntax Guide

### Text Formatting

**Bold text** · *Italic text* · ~~Strikethrough~~ · \`inline code\`

### Links & Images

[Visit GitHub](https://github.com) · ![Alt text](image.jpg)

### Lists

- Item one
- Item two
  - Nested item

1. First
2. Second

### Code Block

\`\`\`javascript
function greet(name) {
  return \`Hello, \${name}!\`;
}
\`\`\`

### Blockquote

> "The best tools stay out of your way."

### Table

| Name | Role | Language |
|------|------|----------|
| Alice | Developer | JavaScript |
| Bob | Designer | CSS |

---

Start writing your own document by clicking **New** above!
`;

// Seed welcome doc
if (!docs.length) {
  const doc = { id: Date.now(), name: 'Welcome', content: WELCOME_MD, updated: new Date().toISOString() };
  docs.push(doc);
  save();
}

const editor = document.getElementById('editor');
const preview = document.getElementById('preview');

editor.addEventListener('input', () => {
  updatePreview();
  updateWordCount();
  if (currentDocId) autoSaveDoc();
});

editor.addEventListener('keydown', e => {
  if (e.key === 'Tab') {
    e.preventDefault();
    const s = editor.selectionStart, end = editor.selectionEnd;
    editor.value = editor.value.substring(0, s) + '  ' + editor.value.substring(end);
    editor.selectionStart = editor.selectionEnd = s + 2;
    updatePreview();
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); saveDoc(); }
});

function autoSaveDoc() {
  const doc = docs.find(d => d.id === currentDocId);
  if (doc) { doc.content = editor.value; doc.updated = new Date().toISOString(); save(); }
}

function saveDoc() {
  if (!currentDocId) { newDoc(); return; }
  autoSaveDoc();
  // Flash save indicator
  document.querySelector('.save-btn').textContent = '✓ Saved';
  setTimeout(() => document.querySelector('.save-btn').textContent = '💾 Save', 1200);
}

function newDoc() {
  const name = prompt('Document name:', 'Untitled ' + (docs.length + 1));
  if (!name) return;
  const doc = { id: Date.now(), name: name.trim(), content: `# ${name}\n\nStart writing here...\n`, updated: new Date().toISOString() };
  docs.push(doc);
  save();
  renderDocList();
  openDoc(doc.id);
}

function openDoc(id) {
  currentDocId = id;
  const doc = docs.find(d => d.id === id);
  if (doc) {
    editor.value = doc.content;
    updatePreview();
    updateWordCount();
    renderDocList();
  }
}

function deleteDoc(id) {
  if (docs.length <= 1) { alert("Can't delete the last document."); return; }
  if (!confirm('Delete this document?')) return;
  docs = docs.filter(d => d.id !== id);
  save();
  if (currentDocId === id) openDoc(docs[0].id);
  renderDocList();
}

function renderDocList() {
  const list = document.getElementById('doc-list');
  list.innerHTML = docs.sort((a, b) => b.updated.localeCompare(a.updated)).map(d => `
    <div class="doc-item ${d.id === currentDocId ? 'active' : ''}" onclick="openDoc(${d.id})">
      <span class="doc-name">${esc(d.name)}</span>
      <button class="doc-del" onclick="event.stopPropagation();deleteDoc(${d.id})" title="Delete">×</button>
    </div>
  `).join('');
}

function updateWordCount() {
  const text = editor.value.replace(/[#*`_~\[\]]/g, ' ').trim();
  const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
  const chars = editor.value.length;
  document.getElementById('word-count').textContent = `${words} words · ${chars} chars`;
}

function updatePreview() {
  preview.innerHTML = parseMarkdown(editor.value);
}

// Lightweight Markdown Parser
function parseMarkdown(md) {
  let html = md;

  // Escape HTML in code blocks first
  html = html.replace(/```(\w*)\n?([\s\S]*?)```/g, (_, lang, code) =>
    `<pre><code class="lang-${lang}">${htmlEnc(code.trim())}</code></pre>`
  );

  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

  // Headers
  html = html.replace(/^###### (.+)$/gm, '<h6>$1</h6>');
  html = html.replace(/^##### (.+)$/gm, '<h5>$1</h5>');
  html = html.replace(/^#### (.+)$/gm, '<h4>$1</h4>');
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');

  // HR
  html = html.replace(/^---+$/gm, '<hr/>');

  // Blockquote
  html = html.replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>');

  // Bold, italic, strikethrough
  html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/__(.+?)__/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  html = html.replace(/_(.+?)_/g, '<em>$1</em>');
  html = html.replace(/~~(.+?)~~/g, '<del>$1</del>');

  // Images
  html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img alt="$1" src="$2"/>');

  // Links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');

  // Tables
  html = html.replace(/(\|.+\|\n)(\|[-| :]+\|\n)((\|.+\|\n?)*)/g, (match, header, sep, body) => {
    const headers = header.split('|').slice(1,-1).map(h => `<th>${h.trim()}</th>`).join('');
    const rows = body.trim().split('\n').map(row =>
      '<tr>' + row.split('|').slice(1,-1).map(c => `<td>${c.trim()}</td>`).join('') + '</tr>'
    ).join('');
    return `<table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>`;
  });

  // Unordered lists
  html = html.replace(/(^[-*+] .+$\n?)+/gm, match => {
    const items = match.trim().split('\n').map(line => `<li>${line.replace(/^[-*+] /, '')}</li>`).join('');
    return `<ul>${items}</ul>`;
  });

  // Ordered lists
  html = html.replace(/(^\d+\. .+$\n?)+/gm, match => {
    const items = match.trim().split('\n').map(line => `<li>${line.replace(/^\d+\. /, '')}</li>`).join('');
    return `<ol>${items}</ol>`;
  });

  // Paragraphs (wrap non-tagged lines)
  html = html.replace(/^(?!<[a-z]|$)(.+)$/gm, '<p>$1</p>');

  // Clean up blank lines in p tags
  html = html.replace(/<p>\s*<\/p>/g, '');

  return html;
}

function htmlEnc(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function esc(s) { return String(s).replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

function insertMd(before, after) {
  const s = editor.selectionStart, e = editor.selectionEnd;
  const selected = editor.value.substring(s, e);
  const newText = before + (selected || 'text') + after;
  editor.value = editor.value.substring(0, s) + newText + editor.value.substring(e);
  editor.selectionStart = s + before.length;
  editor.selectionEnd = s + before.length + (selected || 'text').length;
  editor.focus();
  updatePreview();
}

function insertLine(prefix) {
  const s = editor.selectionStart;
  const lineStart = editor.value.lastIndexOf('\n', s - 1) + 1;
  editor.value = editor.value.substring(0, lineStart) + prefix + editor.value.substring(lineStart);
  editor.selectionStart = editor.selectionEnd = lineStart + prefix.length;
  editor.focus();
  updatePreview();
}

function setView(mode, btn) {
  document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const area = document.getElementById('editor-area');
  area.className = 'editor-area';
  if (mode === 'edit') area.classList.add('edit-only');
  if (mode === 'preview') area.classList.add('preview-only');
}

function exportHtml() {
  const doc = docs.find(d => d.id === currentDocId);
  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>${doc?.name||'Export'}</title>
<style>body{font-family:sans-serif;max-width:800px;margin:0 auto;padding:2rem;line-height:1.7}
h1,h2,h3{color:#333}code{background:#f0f0f0;padding:2px 6px;border-radius:4px}
pre{background:#f5f5f5;padding:1rem;border-radius:8px;overflow-x:auto}
blockquote{border-left:3px solid #ddd;padding-left:1rem;color:#666}
table{border-collapse:collapse;width:100%}th,td{border:1px solid #ddd;padding:8px 12px}
th{background:#f0f0f0}hr{border:none;border-top:1px solid #ddd}img{max-width:100%}
</style></head><body>${preview.innerHTML}</body></html>`;
  const blob = new Blob([html], { type: 'text/html' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (doc?.name || 'export') + '.html';
  a.click();
}

function save() { localStorage.setItem('markedit-docs', JSON.stringify(docs)); }

// Init
renderDocList();
openDoc(docs[0].id);
