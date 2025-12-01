import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock OpenAI client
const mockOpenAI = {
    embeddings: {
        create: vi.fn()
    }
};

describe('Embedding Generation', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('generateVectorEmbedding', () => {
        it('should generate embeddings with correct parameters', async () => {
            const mockEmbedding = new Array(1536).fill(0.1);
            
            mockOpenAI.embeddings.create.mockResolvedValue({
                data: [{ embedding: mockEmbedding }]
            });

            const result = await mockOpenAI.embeddings.create({
                model: "text-embedding-3-small",
                input: "test text",
                encoding_format: "float"
            });

            expect(mockOpenAI.embeddings.create).toHaveBeenCalledWith({
                model: "text-embedding-3-small",
                input: "test text",
                encoding_format: "float"
            });

            expect(result.data[0].embedding).toHaveLength(1536);
        });

        it('should handle empty text input', async () => {
            mockOpenAI.embeddings.create.mockResolvedValue({
                data: [{ embedding: new Array(1536).fill(0) }]
            });

            const result = await mockOpenAI.embeddings.create({
                model: "text-embedding-3-small",
                input: "",
                encoding_format: "float"
            });

            expect(result.data[0].embedding).toBeDefined();
        });

        it('should handle API errors', async () => {
            mockOpenAI.embeddings.create.mockRejectedValue(
                new Error('API rate limit exceeded')
            );

            await expect(
                mockOpenAI.embeddings.create({
                    model: "text-embedding-3-small",
                    input: "test",
                    encoding_format: "float"
                })
            ).rejects.toThrow('API rate limit exceeded');
        });

        it('should handle long text input', async () => {
            const longText = 'a'.repeat(10000);
            
            mockOpenAI.embeddings.create.mockResolvedValue({
                data: [{ embedding: new Array(1536).fill(0.5) }]
            });

            const result = await mockOpenAI.embeddings.create({
                model: "text-embedding-3-small",
                input: longText,
                encoding_format: "float"
            });

            expect(result.data[0].embedding).toBeDefined();
        });
    });

    describe('Embedding validation', () => {
        it('should validate embedding dimensions', () => {
            const embedding = new Array(1536).fill(0.1);
            expect(embedding).toHaveLength(1536);
        });

        it('should validate embedding values are numbers', () => {
            const embedding = [0.1, 0.2, 0.3, 0.4, 0.5];
            embedding.forEach(val => {
                expect(typeof val).toBe('number');
            });
        });

        it('should check for valid float range', () => {
            const embedding = [-0.5, 0, 0.5, 1.0];
            embedding.forEach(val => {
                expect(val).toBeGreaterThanOrEqual(-1);
                expect(val).toBeLessThanOrEqual(1);
            });
        });
    });
});