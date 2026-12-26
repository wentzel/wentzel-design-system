# Accessibility Guidelines

Accessibility is a core requirement of `wentzel-design-system`. Every token and future component across **Web**, **iOS**, and **Android** must meet **WCAG 2.2 Level AA** at minimum, alongside each platform's native accessibility guidelines.

## 1. Color & Contrast

- **Text contrast (SC 1.4.3):** Minimum **4.5:1** for normal text and **3:1** for large text (≥ 24px regular or ≥ 18.66px bold).
- **Non-text contrast (SC 1.4.11):** Minimum **3:1** for interactive control boundaries, icons that convey meaning, and focus indicators.
- **Never rely on color alone (SC 1.4.1):** Always pair status colors (`success`, `warning`, `danger`, `info`) with text labels, icons, or patterns. Keep links underlined in prose.
- **Decorative vs. interactive borders:** Use `border.subtle` only for decorative dividers. Use `border.strong` for form field outlines and interactive controls.
- **Automated enforcement:** `npm run check:contrast` validates every semantic light and dark pairing on every build and in CI.

## 2. Typography & Scaling

- **Scalable units only:**
  - **Web:** Font sizes export in `rem` (16px base). Never lock text containers to fixed heights that clip at 200% zoom or text spacing overrides (SC 1.4.4, SC 1.4.12).
  - **iOS:** Use Dynamic Type (`Font.body`, `@ScaledMetric`, etc.) so users' preferred text sizes scale naturally.
  - **Android:** Font sizes export in `sp` (`TextUnit`), respecting system font scaling.
- **Line height:** Body styles default to `1.5` (`font.lineHeight.normal`) or greater for readability.
- **Minimum size:** Avoid body text smaller than `14px` / `14pt` / `14sp`; reserve `12` strictly for non-essential captions and metadata.

## 3. Touch Targets & Pointer Spacing

- **WCAG 2.2 SC 2.5.8 minimum:** `targetSize.min` (`24px`) with spacing where needed.
- **Recommended cross-platform defaults:**
  - **iOS (HIG):** `targetSize.ios` (`44pt × 44pt`)
  - **Android (Material):** `targetSize.android` (`48dp × 48dp`)
  - **Web:** Prefer `targetSize.comfortable` (`44px × 44px`) for primary touch controls.
- If a visual icon is smaller (e.g. `20px`), expand its hit area using padding or platform touch-target modifiers.

## 4. Focus & Keyboard Navigation

- **Visible focus (SC 2.4.7 & SC 2.4.13):** Never suppress focus rings (`outline: none`) without providing a clear replacement. Use `semantic.color.focus.ring`, `semantic.focus.width` (`2px`), and `semantic.focus.offset` (`2px`).
- **Focus order:** Follow the visual reading order on all platforms; avoid positive `tabindex` on Web.
- **Focus not obscured (SC 2.4.11):** Sticky headers, cookie banners, and bottom bars must not cover focused elements.

## 5. Motion & Reduced Motion

- Generated Web CSS automatically sets all `--wds-motion-duration-*` variables to `0ms` inside `@media (prefers-reduced-motion: reduce)`.
- **iOS:** Gate non-essential transitions with `@Environment(\.accessibilityReduceMotion)`.
- **Android:** Respect system `animator_duration_scale` (Compose animation helpers and system settings).
- Avoid flashing or rapidly pulsing content (SC 2.3.1).

## 6. Screen Readers & Semantics

- **Web:** Use semantic HTML (`<button>`, `<nav>`, `<main>`, `<label for=...>`) before reaching for ARIA. Ensure every input has an associated label and every meaningful image has descriptive `alt` text (empty `alt=""` for decorative images).
- **iOS (VoiceOver):** Provide `.accessibilityLabel`, `.accessibilityHint` (when non-obvious), and `.accessibilityTraits`. Group tightly related rows with `.accessibilityElement(children: .combine)`.
- **Android (TalkBack):** Set meaningful `contentDescription` on icon buttons/images (`null` for decorative elements) and use `semantics { heading() }` for section headers.

## 7. Verification Checklist for New Tokens & Components

- [ ] `npm test` passes (build + WCAG 2.2 contrast audit for Light and Dark themes)
- [ ] Tested with keyboard-only navigation (Web)
- [ ] Tested at 200% zoom / largest Dynamic Type / largest Android font scale
- [ ] Verified with reduced motion enabled
- [ ] Spot-checked with screen reader (VoiceOver / TalkBack / NVDA)
- [ ] Interactive targets meet `44pt` (iOS) / `48dp` (Android) / `44px` recommended (Web)
