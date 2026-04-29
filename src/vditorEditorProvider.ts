import * as vscode from 'vscode';
import { getNonce } from './util';
import { getWebviewContent } from './webviewContent';

export class VditorEditorProvider implements vscode.CustomTextEditorProvider {
    public static readonly viewType = 'vditorHebrew.markdownEditor';
    
    private activeWebview: vscode.WebviewPanel | undefined;

    constructor(private readonly context: vscode.ExtensionContext) {}

    public toggleDirection(): void {
        if (this.activeWebview) {
            this.activeWebview.webview.postMessage({ type: 'toggleDirection' });
        }
    }

    public async resolveCustomTextEditor(
        document: vscode.TextDocument,
        webviewPanel: vscode.WebviewPanel,
        _token: vscode.CancellationToken
    ): Promise<void> {
        this.activeWebview = webviewPanel;
        
        webviewPanel.webview.options = {
            enableScripts: true,
            localResourceRoots: [
                vscode.Uri.joinPath(this.context.extensionUri, 'media'),
            ],
        };

        const config = vscode.workspace.getConfiguration('vditorHebrew');
        const direction = config.get<string>('defaultDirection', 'auto');
        const mode = config.get<string>('mode', 'ir');
        const theme = config.get<string>('theme', 'classic');
        const lang = config.get<string>('lang', 'he_IL');

        const cdnUri = webviewPanel.webview.asWebviewUri(
            vscode.Uri.joinPath(this.context.extensionUri, 'media')
        );
        const distUri = webviewPanel.webview.asWebviewUri(
            vscode.Uri.joinPath(this.context.extensionUri, 'media', 'dist')
        );

        webviewPanel.webview.html = getWebviewContent(
            webviewPanel.webview,
            cdnUri,
            distUri,
            document.getText(),
            { direction, mode, theme, lang }
        );

        let isUpdatingFromExtension = false;

        const changeDocumentSubscription = vscode.workspace.onDidChangeTextDocument((e) => {
            if (e.document.uri.toString() === document.uri.toString() && !isUpdatingFromExtension) {
                webviewPanel.webview.postMessage({
                    type: 'update',
                    content: document.getText(),
                });
            }
        });

        webviewPanel.webview.onDidReceiveMessage((message) => {
            switch (message.type) {
                case 'edit': {
                    isUpdatingFromExtension = true;
                    const edit = new vscode.WorkspaceEdit();
                    edit.replace(
                        document.uri,
                        new vscode.Range(0, 0, document.lineCount, 0),
                        message.content
                    );
                    vscode.workspace.applyEdit(edit).then(() => {
                        isUpdatingFromExtension = false;
                    });
                    break;
                }
                case 'ready':
                    webviewPanel.webview.postMessage({
                        type: 'setContent',
                        content: document.getText(),
                    });
                    break;
            }
        });

        webviewPanel.onDidDispose(() => {
            changeDocumentSubscription.dispose();
            if (this.activeWebview === webviewPanel) {
                this.activeWebview = undefined;
            }
        });
    }
}
