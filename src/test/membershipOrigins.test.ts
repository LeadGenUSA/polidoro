import { describe, it, expect } from 'vitest';
import { allowedOrigin } from '../../supabase/functions/membership-payments/origin';

const id = '38c3ccb5-f038-41b6-b81f-021ebe70c585';
describe('membership return origins for preview testing', () => {
  it.each([
    `id-preview--${id}.lovable.app`,
    `preview--${id}.lovable.app`,
    `id-preview-6--${id}.lovable.app`,
    `id-preview-abc123--${id}.lovable.app`,
    `preview-7--${id}.lovable.app`,
    `preview-abc123--${id}.workspace.lovable.app`,
    `project--${id}-dev.lovable.app`,
    `live--${id}.workspace.lovable.app`,
    `live--${id}-thr_abc123.workspace.lovable.app`,
    `${id}.lovableproject.com`,
    `${id}.lovableproject-dev.com`,
    `preview--${id}.lovableproject.com`,
    `id-preview--${id}.gpt-eng.com`,
    'polidoro.lovable.app', 'bigcityplumbing.com', 'www.bigcityplumbing.com',
  ])('accepts the project origin %s', host => {
    expect(allowedOrigin(`https://${host}`)).toBe(`https://${host}`);
  });
  it('keeps local testing available', () => expect(allowedOrigin('http://localhost:8080')).toBe('http://localhost:8080'));
  it.each([
    'https://preview--another-project.lovable.app',
    'https://another-project.lovableproject.com',
    `https://preview--${id}.lovable.app.evil.com`,
    `https://evil-${id}.lovableproject.com`,
    `https://preview--${id}.lovable.app:8443`,
    `http://preview--${id}.lovable.app`,
    'http://bigcityplumbing.com', 'https://bigcityplumbing.com/path',
    'https://bigcityplumbing.com?redirect=evil', 'https://user@bigcityplumbing.com',
    'http://localhost:9000', 'not a url',
  ])('rejects unapproved or malformed origin %s', origin => expect(() => allowedOrigin(origin)).toThrow('Invalid return address'));
});