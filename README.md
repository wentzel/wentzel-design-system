# wentzel-design-system

Cross-platform design system and **WCAG 2.2 AA–verified** design tokens for **Web**, **iOS**, and **Android**.

Source tokens follow the [W3C Design Tokens (DTCG)](https://design-tokens.github.io/community-group/format/) format and are compiled with [Style Dictionary v5](https://styledictionary.com/) into native outputs for each platform.

**Live preview:** https://wentzel.github.io/wentzel-design-system/

## Accessibility First

- Light and dark semantic color tokens are **automatically checked** against WCAG 2.2 AA (4.5:1 normal text, 3:1 UI borders & focus rings) via `npm run check:contrast` and CI.
- Typography scales with user preferences (`rem` on Web, Dynamic Type notes on iOS, `sp` on Android) with body line-height ≥ `1.5`.
- Interactive target tokens capture WCAG 2.2 (`24px`), iOS HIG (`44pt`), and Android Material (`48dp`) minimums.
- Web CSS automatically zeroes motion durations under `@media (prefers-reduced-motion: reduce)`.
- See [`docs/ACCESSIBILITY.md`](docs/ACCESSIBILITY.md) for the full cross-platform checklist.

## Repository Structure

```text
wentzel-design-system/
├── tokens/
│   ├── primitives/          # Raw palette, typography, spacing, touch, motion, elevation
│   └── semantic/            # Light & dark themes, semantic typography, focus indicators
├── preview/
│   └── index.html           # Accessible static preview site (deploys to GitHub Pages)
├── scripts/
│   ├── build-tokens.mjs     # Compiles tokens → Web, iOS, and Android outputs
│   ├── build-site.mjs       # Assembles preview/ + dist/web/ into _site/
│   └── check-contrast.mjs   # Automated WCAG 2.2 AA/AAA contrast audit
├── dist/                    # Generated platform files (committed for direct consumption)
│   ├── web/                 # tokens.css, tokens.js, tokens.d.ts, tokens-{light,dark}.json
│   ├── ios/                 # DesignTokens.swift (SwiftUI)
│   └── android/             # DesignTokens.kt (Jetpack Compose)
├── docs/
│   └── ACCESSIBILITY.md     # Cross-platform accessibility guidelines
└── .github/workflows/
    ├── ci.yml               # Builds tokens, audits contrast, checks dist/ freshness
    └── pages.yml            # Deploys live preview site to GitHub Pages
```

## Development

Requires Node.js 20+.

```bash
npm install
npm test   # runs token build + WCAG 2.2 contrast audit
```

Individual commands:

```bash
npm run build           # regenerate dist/ from tokens/
npm run build:site      # build static preview site into _site/
npm run check:contrast  # validate light & dark semantic pairings
```

To preview locally:

```bash
npm run build:site && npx --yes serve _site
```

> Never edit files in `dist/` directly — edit source tokens in `tokens/` and re-run `npm run build`.

## Consuming in Other Projects

### Web (CSS / JS / TypeScript)

```css
@import "wentzel-design-system/web/css";

body {
  background: var(--wds-semantic-color-bg-canvas);
  color: var(--wds-semantic-color-text-primary);
  font-family: var(--wds-font-family-sans);
  font-size: var(--wds-semantic-typography-body-font-size);
  line-height: var(--wds-semantic-typography-body-line-height);
}

:focus-visible {
  outline: var(--wds-semantic-focus-width) solid var(--wds-semantic-color-focus-ring);
  outline-offset: var(--wds-semantic-focus-offset);
}
```

Switch themes explicitly with `data-theme="light"` or `data-theme="dark"` on `<html>`; otherwise `@media (prefers-color-scheme: dark)` applies automatically.

### iOS (SwiftUI)

Copy or vendor [`dist/ios/DesignTokens.swift`](dist/ios/DesignTokens.swift) into your Xcode project or Swift package:

```swift
Text("Hello")
    .foregroundStyle(DesignTokens.Colors.textPrimary)
    .padding(DesignTokens.Spacing.s4)
    .frame(minHeight: DesignTokens.TargetSize.ios)
    .background(DesignTokens.Colors.bgSurface)
```

`DesignTokens.Colors.*` automatically adapts between light and dark appearances via `UITraitCollection` on UIKit-backed Apple platforms.

### Android (Jetpack Compose)

Copy or vendor [`dist/android/DesignTokens.kt`](dist/android/DesignTokens.kt) into your Android module (`package com.wentzel.designsystem`):

```kotlin
val colors = if (isSystemInDarkTheme()) DesignTokens.DarkColors else DesignTokens.LightColors

Box(
    modifier = Modifier
        .background(colors.bgSurface)
        .padding(DesignTokens.Spacing.s4)
        .heightIn(min = DesignTokens.TargetSize.android)
) {
    Text(
        text = "Hello",
        color = colors.textPrimary,
        fontSize = DesignTokens.FontSize.md
    )
}
```

## License

[MIT](LICENSE)
