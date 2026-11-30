import { describe, expect, it } from 'vitest';
import { hiddenNote } from './symptomMap';
import { validatePayload, BACKUP_TABLES, type Tables } from './backup/serialize';

// Workflow 26: the tucked-away note and the "Numbers in squares" setting.
describe('tucked-away note', () => {
  it.each([
    [['Fatigue'], "1 symptom is tucked away because it wasn't logged in the last 3 days: Fatigue."],
    [['Fatigue', 'Headache'], "2 symptoms are tucked away because they weren't logged in the last 3 days: Fatigue, Headache."],
  ])('%j', (labels, text) => expect(hiddenNote(labels)).toBe(text));
});

describe('backup keeps the numbers setting', () => {
  const tables = (profile: Record<string, unknown>) => ({ ...(Object.fromEntries(BACKUP_TABLES.map((t) => [t, []])) as unknown as Tables), profile: [profile] });
  it.each([true, false])('showSymptomNumbers %s passes', (v) => expect(() => validatePayload({ format: 1, schemaVersion: 9, tables: tables({ id: 'me', units: 'metric', showSymptomNumbers: v }) }, 9)).not.toThrow());
  it('a text value is refused', () => expect(() => validatePayload({ format: 1, schemaVersion: 9, tables: tables({ id: 'me', units: 'metric', showSymptomNumbers: 'no' }) }, 9)).toThrow('unreadable'));
});
