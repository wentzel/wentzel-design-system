import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

function hexToRgb(hex) {
  const clean = String(hex).trim().replace(/^#/, '');
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (clean.length === 6) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  throw new Error(`Expected 3- or 6-digit hex color, got: ${hex}`);
}

function channelToLinear(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex);
  return (
    0.2126 * channelToLinear(r) +
    0.7152 * channelToLinear(g) +
    0.0722 * channelToLinear(b)
  );
}

function contrastRatio(hexA, hexB) {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

// Required WCAG 2.2 AA pairs (4.5:1 normal text, 3.0:1 UI/focus/non-text contrast).
const PAIRS = [
  { fg: 'semantic.color.text.primary', bg: 'semantic.color.bg.canvas', min: 4.5, label: 'Primary text on canvas' },
  { fg: 'semantic.color.text.primary', bg: 'semantic.color.bg.surface', min: 4.5, label: 'Primary text on surface' },
  { fg: 'semantic.color.text.primary', bg: 'semantic.color.bg.surfaceRaised', min: 4.5, label: 'Primary text on raised surface' },
  { fg: 'semantic.color.text.secondary', bg: 'semantic.color.bg.canvas', min: 4.5, label: 'Secondary text on canvas' },
  { fg: 'semantic.color.text.secondary', bg: 'semantic.color.bg.surface', min: 4.5, label: 'Secondary text on surface' },
  { fg: 'semantic.color.text.secondary', bg: 'semantic.color.bg.surfaceMuted', min: 4.5, label: 'Secondary text on muted surface' },
  { fg: 'semantic.color.text.link', bg: 'semantic.color.bg.canvas', min: 4.5, label: 'Link text on canvas' },
  { fg: 'semantic.color.text.link', bg: 'semantic.color.bg.surface', min: 4.5, label: 'Link text on surface' },
  { fg: 'semantic.color.action.onPrimary', bg: 'semantic.color.action.primary', min: 4.5, label: 'On-primary text on primary button' },
  { fg: 'semantic.color.action.onPrimary', bg: 'semantic.color.action.primaryHover', min: 4.5, label: 'On-primary text on primary hover' },
  { fg: 'semantic.color.border.strong', bg: 'semantic.color.bg.canvas', min: 3.0, label: 'Strong border on canvas (SC 1.4.11)' },
  { fg: 'semantic.color.border.strong', bg: 'semantic.color.bg.surface', min: 3.0, label: 'Strong border on surface (SC 1.4.11)' },
  { fg: 'semantic.color.focus.ring', bg: 'semantic.color.bg.canvas', min: 3.0, label: 'Focus ring on canvas (SC 2.4.13)' },
  { fg: 'semantic.color.focus.ring', bg: 'semantic.color.bg.surface', min: 3.0, label: 'Focus ring on surface (SC 2.4.13)' },
  { fg: 'semantic.color.status.success', bg: 'semantic.color.status.successBg', min: 4.5, label: 'Success text on success background' },
  { fg: 'semantic.color.status.warning', bg: 'semantic.color.status.warningBg', min: 4.5, label: 'Warning text on warning background' },
  { fg: 'semantic.color.status.danger', bg: 'semantic.color.status.dangerBg', min: 4.5, label: 'Danger text on danger background' },
  { fg: 'semantic.color.status.info', bg: 'semantic.color.status.infoBg', min: 4.5, label: 'Info text on info background' },
  { fg: 'semantic.color.status.success', bg: 'semantic.color.bg.canvas', min: 4.5, label: 'Success text on canvas' },
  { fg: 'semantic.color.status.warning', bg: 'semantic.color.bg.canvas', min: 4.5, label: 'Warning text on canvas' },
  { fg: 'semantic.color.status.danger', bg: 'semantic.color.bg.canvas', min: 4.5, label: 'Danger text on canvas' },
  { fg: 'semantic.color.status.info', bg: 'semantic.color.bg.canvas', min: 4.5, label: 'Info text on canvas' },
];

async function checkTheme(themeName, filePath) {
  const raw = await fs.readFile(filePath, 'utf8');
  const tokens = JSON.parse(raw);

  let failures = 0;
  console.log(`\nWCAG 2.2 Contrast Report — ${themeName.toUpperCase()} theme`);
  console.log('─'.repeat(72));

  for (const pair of PAIRS) {
    const fgToken = tokens[pair.fg];
    const bgToken = tokens[pair.bg];
    if (!fgToken || !bgToken) {
      console.error(`MISSING token for pair "${pair.label}": ${pair.fg} / ${pair.bg}`);
      failures++;
      continue;
    }

    const ratio = contrastRatio(fgToken.value, bgToken.value);
    const passed = ratio >= pair.min;
    const tier =
      pair.min >= 4.5
        ? ratio >= 7
          ? 'AAA'
          : ratio >= 4.5
            ? 'AA'
            : 'FAIL'
        : ratio >= 3
          ? 'AA-UI'
          : 'FAIL';

    const status = passed ? 'PASS' : 'FAIL';
    console.log(
      `[${status}] ${ratio.toFixed(2)}:1 (min ${pair.min.toFixed(1)}:1, ${tier.padEnd(5)})  ${pair.label}  (${fgToken.value} on ${bgToken.value})`,
    );

    if (!passed) failures++;
  }

  return failures;
}

async function main() {
  const lightFailures = await checkTheme(
    'light',
    path.join(ROOT, 'dist/web/tokens-light.json'),
  );
  const darkFailures = await checkTheme(
    'dark',
    path.join(ROOT, 'dist/web/tokens-dark.json'),
  );

  const totalFailures = lightFailures + darkFailures;
  console.log('\n' + '─'.repeat(72));
  if (totalFailures > 0) {
    console.error(`FAILED: ${totalFailures} color contrast check(s) did not meet WCAG 2.2 AA.`);
    process.exit(1);
  }
  console.log('SUCCESS: All light and dark semantic token pairings meet WCAG 2.2 AA.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
