import { describe, expect, it } from 'vitest';
import { CSP } from './csp';
import { SIGNIFIERS } from '../components/journal';

// Workflow 27a: the journal look adds no outside calls; fonts come from the app itself.
describe('journal look', () => {
  it('the content policy still allows fonts from the app only', () => {
    expect(CSP).toContain("default-src 'self'");
    expect(CSP).not.toMatch(/font-src|googleapis|gstatic/);
  });
  it('the signifiers are the agreed marks', () => {
    expect(SIGNIFIERS).toEqual({ done: '•', injection: '×', symptom: '−', upcoming: '○' });
  });
});
