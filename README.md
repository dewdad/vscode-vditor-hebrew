# Vditor Hebrew - RTL Markdown Editor for VS Code

A WYSIWYG/IR/SV markdown editor with full Hebrew and RTL support, powered by [Vditor](https://github.com/Vanessa219/vditor).

## Features

- **Three editing modes**: WYSIWYG, Instant Rendering (IR), and Split View (SV)
- **Full Hebrew UI**: Complete Hebrew translations for all editor controls
- **Mixed BiDi support**: Automatic per-paragraph direction detection for mixed Hebrew/English content
- **RTL-aware lists**: Bullets and numbers correctly positioned for RTL text
- **Auto-direction detection**: Each paragraph/block automatically gets the correct direction based on its first strong character (Unicode BiDi P2/P3 heuristic)
- **Code blocks stay LTR**: Code always renders left-to-right regardless of surrounding text direction
- **Toggle direction**: Command to cycle between RTL → LTR → Auto modes

## Usage

1. Open any `.md` or `.markdown` file
2. Click the editor selector (top-right of the editor tab) and choose **"Vditor Hebrew Editor"**
3. Or use the command palette: `Vditor Hebrew: Open with Vditor Hebrew Editor`

## Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| `vditorHebrew.defaultDirection` | `auto` | Text direction: `auto`, `rtl`, or `ltr` |
| `vditorHebrew.mode` | `ir` | Editor mode: `ir`, `wysiwyg`, or `sv` |
| `vditorHebrew.theme` | `classic` | Theme: `classic` or `dark` |
| `vditorHebrew.lang` | `he_IL` | UI language |

## Commands

- **Toggle RTL/LTR Direction** (`vditorHebrew.toggleDirection`): Cycles between RTL → LTR → Auto

## How BiDi Auto-Detection Works

When direction is set to `auto`, each text block is analyzed independently:
- The first "strong" Unicode character determines the block's direction
- Hebrew/Arabic characters → RTL
- Latin/Greek/Cyrillic characters → LTR  
- Lists use majority-vote: if most items are RTL, the list renders RTL
- Code blocks always render LTR

This means you can write a document with mixed Hebrew paragraphs and English paragraphs, and each will render with the correct direction automatically.

## Based On

- [Vditor](https://github.com/Vanessa219/vditor) - The core editor
- [vditor-rtl](https://github.com/Jakobish/vditor-rtl) - Initial RTL/Hebrew fork
- Enhanced with upstream merge and improved BiDi mixed-text support

## License

MIT
