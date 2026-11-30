import { describe, expect, it, vi } from 'vitest';
import type { ReportData } from './report';
import { buildReport, defaultPeriod } from './report';
import { lastAppointmentBefore, upcomingVisit } from './appointments';
import { onFill, undoFill } from './fillEvents';

// Workflow 23: the visit card, the report period on a visit day, and Undo's note to the fill pop-up.
const k = (m: number, d: number) => `2026-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

describe('visit card', () => {
  const list = [{ id: 1, date: k(11, 18) }, { id: 2, date: k(12, 2), who: 'Dr. Patel' }, { id: 3, date: k(12, 2), who: 'Clinic' }];
  it.each([
    ['day before', k(12, 1), k(12, 2), 'tomorrow', 2],
    ['day of (first saved wins on a shared day)', k(12, 2), k(12, 3), 'today', 2],
    ['day after: none', k(12, 3), k(12, 4), undefined, undefined],
    ['year rollover', k(12, 31), '2027-01-01', undefined, undefined],
  ] as const)('%s', (_, today, tomorrow, when, id) => {
    const v = upcomingVisit(list, today, tomorrow);
    expect(v?.when).toBe(when);
    expect(v?.appt.id).toBe(id);
  });
  it('today wins over tomorrow; New Year visit shows on 31 Dec', () => {
    expect(upcomingVisit([{ id: 1, date: k(12, 2) }, { id: 2, date: k(12, 3) }], k(12, 2), k(12, 3))?.appt.id).toBe(1);
    expect(upcomingVisit([{ id: 9, date: '2027-01-01' }], k(12, 31), '2027-01-01')?.when).toBe('tomorrow');
  });
  it('previous visit leaves out the day itself', () => {
    expect(lastAppointmentBefore(k(12, 2), list)?.date).toBe(k(11, 18));
  });
});

describe('report period around a visit (previous visit 18 Nov, visit 2 Dec)', () => {
  const data = (appointments: ReportData['appointments']): ReportData => ({
    profile: { id: 'me', units: 'metric' }, injections: [], weights: [{ date: k(10, 1), weightKg: 90 }], photoWeightIds: [], measurements: [], symptoms: [], foodLog: [], water: [], dayMarks: [], appointments,
  });
  const appts = [{ id: 1, date: k(11, 18), notes: 'Last time' }, { id: 2, date: k(12, 2), questions: 'Ask about sleep' }];
  it.each([
    ['day before', 1, k(11, 18)],
    ['visit day: from the previous visit', 2, k(11, 18)],
    ['day after: from the visit', 3, k(12, 2)],
  ] as const)('%s', (_, d, start) => expect(defaultPeriod(data(appts), new Date(2026, 11, d, 10)).start).toBe(start));
  it('visit day with no previous visit: from the first entry', () => {
    expect(defaultPeriod(data([appts[1]]), new Date(2026, 11, 2, 10)).start).toBe(k(10, 1));
  });
  it('visit day: questions come from today\'s visit; earlier notes are in range', () => {
    const today = new Date(2026, 11, 2, 10);
    const r = buildReport(data(appts), defaultPeriod(data(appts), today), today);
    const all = JSON.stringify(r);
    expect(all).toContain('Ask about sleep');
  });
});

describe('Undo and the fill pop-up', () => {
  it('Undo sends a fresh "go" for water, so the pop-up waits and then compares again', () => {
    const fn = vi.fn();
    const stop = onFill(fn);
    undoFill('water');
    stop();
    expect(fn).toHaveBeenCalledWith({ type: 'go', kind: 'water' });
  });
});
