import { lightColors, darkColors, colors, ThemeColors } from '../src/theme/colors';

describe('theme colors', () => {
  it('colors alias equals lightColors', () => {
    expect(colors).toBe(lightColors);
  });

  it('lightColors and darkColors have the same keys', () => {
    expect(Object.keys(lightColors).sort()).toEqual(Object.keys(darkColors).sort());
  });

  it('darkColors has correct bg value', () => {
    expect(darkColors.bg).toBe('#000000');
  });

  it('darkColors has correct card value', () => {
    expect(darkColors.card).toBe('#2C2C2E');
  });

  it('darkColors semantic accents match lightColors', () => {
    const accents: (keyof ThemeColors)[] = ['brand', 'brandSoft', 'green', 'amber', 'red', 'redStrong', 'gold'];
    for (const key of accents) {
      expect(darkColors[key]).toBe(lightColors[key]);
    }
  });

  it('darkColors brandBg uses rgba form', () => {
    expect(darkColors.brandBg).toBe('rgba(79,110,247,0.15)');
  });
});
