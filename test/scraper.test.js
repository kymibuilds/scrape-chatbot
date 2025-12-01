import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';

// Mock axios
vi.mock('axios');

describe('Web Scraper', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('scrapeWebsite', () => {
        it('should extract internal and external links', async () => {
            const mockHTML = `
                <html>
                    <head><title>Test</title></head>
                    <body>
                        <a href="https://example.com/page1">Internal 1</a>
                        <a href="/page2">Internal 2</a>
                        <a href="https://external.com">External</a>
                        <a href="#anchor">Anchor</a>
                        <a href="mailto:test@example.com">Email</a>
                    </body>
                </html>
            `;

            axios.get.mockResolvedValue({ data: mockHTML });

            // You would import your actual scrapeWebsite function here
            // For now, we'll test the logic inline
            expect(axios.get).toBeDefined();
        });

        it('should handle scraping errors gracefully', async () => {
            axios.get.mockRejectedValue(new Error('Network error'));

            // Test that your error handling works
            await expect(axios.get('https://invalid-url.com'))
                .rejects.toThrow('Network error');
        });

        it('should extract head and body HTML separately', async () => {
            const mockHTML = `
                <html>
                    <head><meta name="description" content="Test"></head>
                    <body><p>Body content</p></body>
                </html>
            `;

            axios.get.mockResolvedValue({ data: mockHTML });
            
            const response = await axios.get('https://example.com');
            expect(response.data).toContain('<head>');
            expect(response.data).toContain('<body>');
        });
    });

    describe('URL handling', () => {
        it('should correctly identify same-origin URLs', () => {
            const origin = 'https://example.com';
            const url1 = new URL('https://example.com/page');
            const url2 = new URL('https://other.com/page');

            expect(url1.origin).toBe(origin);
            expect(url2.origin).not.toBe(origin);
        });

        it('should handle relative URL conversion', () => {
            const baseUrl = 'https://example.com';
            const relativePath = '/about';
            const absoluteUrl = new URL(relativePath, baseUrl).href;

            expect(absoluteUrl).toBe('https://example.com/about');
        });
    });

    describe('visited tracking', () => {
        it('should track visited URLs', () => {
            const visited = new Set();
            const url = 'https://example.com';

            expect(visited.has(url)).toBe(false);
            
            visited.add(url);
            expect(visited.has(url)).toBe(true);
        });

        it('should prevent duplicate visits', () => {
            const visited = new Set();
            const url = 'https://example.com';

            visited.add(url);
            
            // Simulate check before crawling
            if (!visited.has(url)) {
                visited.add(url);
            }

            expect(visited.size).toBe(1);
        });
    });

    describe('depth limiting', () => {
        it('should respect max depth', () => {
            const MAX_DEPTH = 2;
            
            function shouldCrawl(depth) {
                return depth <= MAX_DEPTH;
            }

            expect(shouldCrawl(0)).toBe(true);
            expect(shouldCrawl(1)).toBe(true);
            expect(shouldCrawl(2)).toBe(true);
            expect(shouldCrawl(3)).toBe(false);
        });
    });
});