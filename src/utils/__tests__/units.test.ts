import type { UnitSystem } from '../../services/preferences';
import { formatWeight } from '../units';

describe('formatWeight', () => {
  it('formats kilograms', () => {
    const units: UnitSystem = 'metric';
    expect(formatWeight(80, units)).toBe('80kg');
  });

  it('formats pounds', () => {
    const units: UnitSystem = 'imperial';
    expect(formatWeight(100, units)).toBe('220lb');
  });
});
