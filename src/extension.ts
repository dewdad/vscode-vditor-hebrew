import * as vscode from 'vscode';
import { VditorEditorProvider } from './vditorEditorProvider';

export function activate(context: vscode.ExtensionContext): void {
    const provider = new VditorEditorProvider(context);
    
    context.subscriptions.push(
        vscode.window.registerCustomEditorProvider(
            VditorEditorProvider.viewType,
            provider,
            {
                webviewOptions: {
                    retainContextWhenHidden: true,
                },
                supportsMultipleEditorsPerDocument: false,
            }
        )
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('vditorHebrew.openWith', async () => {
            const activeEditor = vscode.window.activeTextEditor;
            if (activeEditor && activeEditor.document.languageId === 'markdown') {
                await vscode.commands.executeCommand(
                    'vscode.openWith',
                    activeEditor.document.uri,
                    VditorEditorProvider.viewType
                );
            } else {
                vscode.window.showInformationMessage('Open a Markdown file first.');
            }
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('vditorHebrew.toggleDirection', () => {
            provider.toggleDirection();
        })
    );
}

export function deactivate(): void {
    // no-op
}
