import { describe, expect, it } from 'vitest';
import { ITEMS } from '../components/GearMenu';
import { activeTabFor, backHrefFor, TABS } from './nav';

describe('bottom bar and menu (workflow 29)', () => {
  it('has home in the middle and a Food tab, no Profile tab', () => {
    expect(TABS.map((t) => t.route)).toEqual(['injections', 'weight', 'home', 'symptoms', 'food']);
  });
  it('lists Profile in the menu just before Settings, with a back link to Home', () => {
    expect(ITEMS.map((i) => i.label)).toEqual(['Doctor report', 'Appointments', 'Backup', 'Profile', 'Settings']);
    expect(ITEMS[3].href).toBe('#/profile?from=home');
  });
  it('underlines the right tab', () => {
    expect(activeTabFor('food')).toBe('food');
    expect(activeTabFor('profile')).toBe('home');
    expect(activeTabFor('report')).toBe('home');
    expect(activeTabFor('settings')).toBeNull();
    expect(activeTabFor('symptoms')).toBe('symptoms');
  });
  it('gives back links only when opened from Home or Food', () => {
    expect(backHrefFor('home')).toBe('#/home');
    expect(backHrefFor('food')).toBe('#/food');
    expect(backHrefFor(null)).toBeUndefined();
  });
});
