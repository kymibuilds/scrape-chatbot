import { describe, it, expect } from 'vitest';

// Helper functions to test (you'll need to export these from index.js)
function isAbsolute(url) {
    return url.startsWith("http://") || url.startsWith("https://");
}

function htmlToText(html) {
    // Mock cheerio for testing
    return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function chunkByChar(text, maxLen = 4000) {
    const chunks = [];
    for (let i = 0; i < text.length; i += maxLen) {
        chunks.push(text.slice(i, i + maxLen));
    }
    return chunks;
}

describe('Helper Functions', () => {
    describe('isAbsolute', () => {
        it('should return true for absolute HTTP URLs', () => {
            expect(isAbsolute('http://example.com')).toBe(true);
        });

        it('should return true for absolute HTTPS URLs', () => {
            expect(isAbsolute('https://example.com')).toBe(true);
        });

        it('should return false for relative URLs', () => {
            expect(isAbsolute('/path/to/page')).toBe(false);
            expect(isAbsolute('page.html')).toBe(false);
            expect(isAbsolute('../page.html')).toBe(false);
        });

        it('should return false for anchor links', () => {
            expect(isAbsolute('#section')).toBe(false);
        });

        it('should return false for mailto links', () => {
            expect(isAbsolute('mailto:test@example.com')).toBe(false);
        });
    });

    describe('htmlToText', () => {
        it('should remove HTML tags', () => {
            const html = '<p>Hello <strong>World</strong></p>';
            const result = htmlToText(html);
            expect(result).toBe('Hello World');
        });

        it('should handle nested tags', () => {
            const html = '<div><p><span>Nested</span> content</p></div>';
            const result = htmlToText(html);
            expect(result).toBe('Nested content');
        });

        it('should normalize whitespace', () => {
            const html = '<p>Multiple    spaces   and\n\nnewlines</p>';
            const result = htmlToText(html);
            expect(result).toBe('Multiple spaces and newlines');
        });

        it('should handle empty HTML', () => {
            const html = '';
            const result = htmlToText(html);
            expect(result).toBe('');
        });
    });

    describe('chunkByChar', () => {
        it('should split text into chunks of specified size', () => {
            const text = 'a'.repeat(10000);
            const chunks = chunkByChar(text, 4000);
            expect(chunks).toHaveLength(3);
            expect(chunks[0]).toHaveLength(4000);
            expect(chunks[1]).toHaveLength(4000);
            expect(chunks[2]).toHaveLength(2000);
        });

        it('should handle text shorter than max length', () => {
            const text = 'Short text';
            const chunks = chunkByChar(text, 4000);
            expect(chunks).toHaveLength(1);
            expect(chunks[0]).toBe('Short text');
        });

        it('should handle empty text', () => {
            const text = '';
            const chunks = chunkByChar(text, 4000);
            expect(chunks).toHaveLength(1);
            expect(chunks[0]).toBe('');
        });

        it('should use custom max length', () => {
            const text = 'a'.repeat(100);
            const chunks = chunkByChar(text, 30);
            expect(chunks).toHaveLength(4);
            expect(chunks[0]).toHaveLength(30);
        });
    });
});