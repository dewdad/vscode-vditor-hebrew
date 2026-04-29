import * as vscode from 'vscode';

interface EditorOptions {
    direction: string;
    mode: string;
    theme: string;
    lang: string;
}

export function getWebviewContent(
    webview: vscode.Webview,
    cdnUri: vscode.Uri,
    distUri: vscode.Uri,
    initialContent: string,
    options: EditorOptions
): string {
    const escapedContent = JSON.stringify(initialContent);

    const rtlClass = options.direction === 'rtl' ? 'vditor--rtl' : 
                     options.direction === 'auto' ? 'vditor--bidi-auto' : '';

    return `<!DOCTYPE html>
<html lang="${options.lang === 'he_IL' ? 'he' : 'en'}" dir="${options.direction === 'rtl' ? 'rtl' : 'ltr'}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; 
        style-src ${webview.cspSource} 'unsafe-inline'; 
        script-src ${webview.cspSource} 'unsafe-inline'; 
        font-src ${webview.cspSource}; 
        img-src ${webview.cspSource} data: https:;
        connect-src ${webview.cspSource};">
    <link rel="stylesheet" href="${distUri}/index.css">
    <link rel="stylesheet" id="vditorContentTheme" href="${distUri}/css/content-theme/${options.theme === 'dark' ? 'dark' : 'light'}.css">
    <style>
        html, body {
            margin: 0;
            padding: 0;
            height: 100%;
            overflow: hidden;
        }
        #vditor {
            height: 100vh;
            width: 100%;
        }
        [dir="rtl"] { direction: rtl; text-align: right; }
        [dir="ltr"] { direction: ltr; text-align: left; }
    </style>
</head>
<body>
    <div id="vditor" class="${rtlClass}"></div>
    <script id="vditorIconScript" src="${distUri}/js/icons/ant.js"></script>
    <script id="vditorI18nScript${options.lang}" src="${distUri}/js/i18n/${options.lang}.js"></script>
    <script src="${distUri}/index.js"></script>
    <script>
        (function() {
            const vscode = acquireVsCodeApi();
            let vditor;
            let isExternalUpdate = false;
            const RTL_RE = /[\\u0590-\\u05FF\\u0600-\\u06FF\\u0700-\\u074F\\u07C0-\\u07FF\\u0800-\\u083F\\u0840-\\u085F\\u08A0-\\u08FF\\uFB1D-\\uFDFF\\uFE70-\\uFEFF]/;
            const LTR_RE = /[A-Za-z\\u00C0-\\u024F\\u0370-\\u03FF\\u0400-\\u04FF]/;

            function detectDirection(text) {
                const stripped = text
                    .replace(/^#{1,6}\\s+/, '')
                    .replace(/^[\\s>*+-]*/, '')
                    .replace(/^\\d+\\.\\s+/, '')
                    .replace(/\\*\\*|__|~~|\`/g, '')
                    .trim();
                for (let i = 0; i < stripped.length; i++) {
                    if (RTL_RE.test(stripped[i])) return 'rtl';
                    if (LTR_RE.test(stripped[i])) return 'ltr';
                }
                return 'neutral';
            }

            function applyBidiToContent(container) {
                if (!container) return;
                const blocks = container.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li, blockquote > p, th, td');
                blocks.forEach(function(block) {
                    const text = block.textContent || '';
                    const dir = detectDirection(text);
                    if (dir !== 'neutral') {
                        block.setAttribute('dir', dir);
                        block.style.textAlign = dir === 'rtl' ? 'right' : 'left';
                    }
                });

                const lists = container.querySelectorAll('ul, ol');
                lists.forEach(function(list) {
                    const items = list.querySelectorAll(':scope > li');
                    let rtlCount = 0, ltrCount = 0;
                    items.forEach(function(item) {
                        const d = detectDirection(item.textContent || '');
                        if (d === 'rtl') rtlCount++;
                        else if (d === 'ltr') ltrCount++;
                    });
                    list.setAttribute('dir', rtlCount >= ltrCount ? 'rtl' : 'ltr');
                });
            }

            const currentDirection = '${options.direction}';
            let editorDirection = currentDirection;

            function getVditorOptions(content) {
                return {
                    value: content,
                    mode: '${options.mode}',
                    theme: '${options.theme}' === 'dark' ? 'dark' : 'classic',
                    icon: 'ant',
                    lang: '${options.lang}',
                    i18n: window.VditorI18n,
                    rtl: editorDirection === 'rtl',
                    cache: { enable: false },
                    cdn: '${cdnUri}',
                    height: '100%',
                    preview: {
                        theme: {
                            current: '${options.theme}' === 'dark' ? 'dark' : 'light',
                            path: '${distUri}/css/content-theme'
                        }
                    },
                    hljs: {
                        style: '${options.theme}' === 'dark' ? 'native' : 'github'
                    },
                    toolbar: [
                        'headings', 'bold', 'italic', 'strike', '|',
                        'list', 'ordered-list', 'check', '|',
                        'quote', 'code', 'inline-code', '|',
                        'link', 'table', '|',
                        'undo', 'redo', '|',
                        'edit-mode', 'outline', 'fullscreen'
                    ],
                    input: function(value) {
                        if (!isExternalUpdate) {
                            vscode.postMessage({ type: 'edit', content: value });
                        }
                        setTimeout(function() { applyBidiAfterRender(); }, 50);
                    },
                    after: function() {
                        vscode.postMessage({ type: 'ready' });
                        applyBidiAfterRender();
                        setupBidiObserver();
                    }
                };
            }

            function applyBidiAfterRender() {
                if (editorDirection !== 'auto') return;
                const container = document.querySelector('.vditor-reset');
                if (container) applyBidiToContent(container);
            }

            function setupBidiObserver() {
                if (editorDirection !== 'auto') return;
                const container = document.querySelector('.vditor-reset');
                if (!container) return;
                const observer = new MutationObserver(function() {
                    applyBidiAfterRender();
                });
                observer.observe(container, { childList: true, subtree: true, characterData: true });
            }

            const initialContent = ${escapedContent};
            vditor = new Vditor('vditor', getVditorOptions(initialContent));

            window.addEventListener('message', function(event) {
                const message = event.data;
                switch (message.type) {
                    case 'update':
                    case 'setContent':
                        if (vditor) {
                            isExternalUpdate = true;
                            vditor.setValue(message.content);
                            isExternalUpdate = false;
                            setTimeout(function() { applyBidiAfterRender(); }, 100);
                        }
                        break;
                    case 'toggleDirection':
                        if (editorDirection === 'rtl') editorDirection = 'ltr';
                        else if (editorDirection === 'ltr') editorDirection = 'auto';
                        else editorDirection = 'rtl';

                        const el = document.getElementById('vditor');
                        if (el) {
                            el.classList.remove('vditor--rtl', 'vditor--bidi-auto');
                            if (editorDirection === 'rtl') {
                                el.classList.add('vditor--rtl');
                                el.setAttribute('dir', 'rtl');
                            } else if (editorDirection === 'auto') {
                                el.classList.add('vditor--bidi-auto');
                                el.removeAttribute('dir');
                                applyBidiAfterRender();
                            } else {
                                el.setAttribute('dir', 'ltr');
                            }
                        }
                        break;
                }
            });
        })();
    </script>
</body>
</html>`;
}
