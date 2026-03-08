# ✦ MarkEdit — Markdown Editor

A full-featured, browser-based Markdown editor with live preview, document management, and HTML export.

## 🚀 Features
- Split-view live preview (Edit / Preview / Split modes)
- Toolbar: Bold, Italic, Strikethrough, Code, H2, List, Blockquote, Link, Divider
- Document sidebar — create, switch, and delete documents
- Auto-save while typing
- Export current doc as styled HTML file
- Word count & character count
- Custom Markdown parser (no external libraries)
- Tab key inserts 2 spaces
- Ctrl+S to save
- Syntax: Headers, Bold, Italic, Lists, Tables, Blockquotes, Code blocks, Links, Images, HR

## 📁 File Structure
```
07-markdown-editor/
├── index.html    # Editor layout + toolbar
├── style.css     # Tokyo Night inspired dark theme
├── script.js     # Markdown parser + document CRUD
└── README.txt    # This file
```

## 🛠️ How to Run
1. Open `index.html` in any modern browser — no setup required
2. A welcome document is pre-loaded

## ✏️ Keyboard Shortcuts
| Shortcut | Action |
|----------|--------|
| Ctrl+S | Save document |
| Tab | Insert 2 spaces |

## 🌐 Deployment
Static files — works on GitHub Pages, Netlify, Vercel, or offline!
Documents are stored in browser localStorage.

## 🎨 Tech Stack
- HTML5 / CSS3 / Vanilla JavaScript
- Custom regex-based Markdown parser
- Canvas / localStorage
- Google Fonts: JetBrains Mono + Lato
- Inspired by: Tokyo Night color scheme
