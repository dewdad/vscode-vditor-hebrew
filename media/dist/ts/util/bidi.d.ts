/**
 * BiDi (Bidirectional) text utilities for Hebrew/RTL support.
 * Handles mixed RTL/LTR content detection and auto-direction.
 */
/**
 * Detect the base direction of a text string based on the first strong character.
 * Implements the Unicode BiDi algorithm "first strong" heuristic (P2/P3).
 *
 * @param text - The text to analyze
 * @returns 'rtl' | 'ltr' | 'neutral'
 */
export declare function detectDirection(text: string): 'rtl' | 'ltr' | 'neutral';
/**
 * Apply auto-direction attributes to a block element based on its text content.
 * Uses the `dir="auto"` attribute with a fallback to manual detection.
 *
 * @param element - The DOM element to apply direction to
 */
export declare function applyAutoDirection(element: HTMLElement): void;
/**
 * Process all block-level elements within a container and apply auto-direction.
 * This handles mixed RTL/LTR content blocks.
 *
 * @param container - The container element holding markdown-rendered content
 */
export declare function applyBidiToBlocks(container: HTMLElement): void;
/**
 * Create a MutationObserver that auto-applies direction to new/modified blocks.
 *
 * @param container - The container element to observe
 * @returns The MutationObserver instance (caller should disconnect when done)
 */
export declare function createBidiObserver(container: HTMLElement): MutationObserver;
/**
 * Determine if a list should be rendered RTL based on the majority of its items.
 * This prevents jarring list direction changes when a single LTR item appears in an RTL list.
 *
 * @param listElement - An <ul> or <ol> element
 * @returns The dominant direction for the list
 */
export declare function detectListDirection(listElement: HTMLElement): 'rtl' | 'ltr';
/**
 * Apply direction to lists with proper number/bullet positioning.
 * Handles the case where a list is predominantly RTL but contains LTR items.
 */
export declare function applyListDirection(container: HTMLElement): void;
