# ClubHQ colour system

Assumptions: brand ClubHQ, primary #7a1e2c (existing maroon), industry higher education and student organisations, tone friendly but institutional, target WCAG 2.2 AA (AAA reached for body text). Shades are generated in OKLCH so each step is an even step in perceived lightness. Contrast ratios are calculated, not estimated.
## 1–3. Scales

Token pattern: `--color-{family}-{step}`. Dark mode uses the same names: in dark mode the scale runs from deep (50) to light (900), so `--color-primary-50` is always the faint tint behind something, and higher steps always carry more contrast against the page.

| Token | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 |
|---|---|---|---|---|---|---|---|---|---|---|
| primary | `#fef4f4` | `#ffe4e4` | `#fbc7c8` | `#f0a2a5` | `#de797f` | `#c6515d` | `#ab2f41` | `#7a1e2c` | `#64011a` | `#40000d` |
| primary (dark) | `#290106` | `#38030c` | `#4f0916` | `#6e1826` | `#94303c` | `#b7535b` | `#d1777d` | `#e59ea1` | `#f3c3c4` | `#fce5e5` |
| secondary | `#fbf6ef` | `#f5e9d9` | `#ead2b2` | `#d8b482` | `#c2914a` | `#a87101` | `#865901` | `#644100` | `#462d01` | `#2c1a00` |
| secondary (dark) | `#1b0f00` | `#271701` | `#392401` | `#543600` | `#774f01` | `#9d6d1c` | `#b78d4f` | `#d0ae81` | `#e4cdb0` | `#f4eadc` |
| neutral | `#faf8f7` | `#edeaea` | `#d9d5d5` | `#bfb9b9` | `#a19999` | `#847b7b` | `#6a6161` | `#4f4747` | `#383131` | `#221d1d` |
| neutral (dark) | `#141111` | `#1d191a` | `#2c2727` | `#423b3b` | `#5e5656` | `#7d7575` | `#9a9393` | `#b8b3b3` | `#d4d0d0` | `#ecebeb` |

`--color-primary-700` is the brand maroon, kept exactly. `--color-neutral-0` is #ffffff (cards in light mode).

## 4. Semantic colours

Token pattern: `--color-{role}-{light|default|dark}`. In dark mode, `light` is the tinted background and `dark` is the readable text, so the roles don't change.

| Role | light | default | dark | light (dark mode) | default (dark mode) | dark (dark mode) |
|---|---|---|---|---|---|---|
| success | `#e2f7e2` | `#317f38` | `#15561d` | `#152d17` | `#77b779` | `#b5deb5` |
| warning | `#feedde` | `#d27908` | `#6a3a01` | `#382009` | `#dd9148` | `#f3c7a2` |
| error | `#feebe9` | `#c22826` | `#8a020c` | `#3b1c19` | `#f9776c` | `#fcc0b8` |
| info | `#e6f2fe` | `#226fb3` | `#044980` | `#12283e` | `#6da9e7` | `#afd5fe` |

## 5. Contrast checks (text on background)

AA needs 4.5:1 for normal text and 3:1 for large text (18.66px bold or 24px and up). AAA needs 7:1 (4.5:1 for large text).

| Pair | Text | Background | Ratio | Result |
|---|---|---|---|---|
| **Light mode** | | | | |
| Body text neutral-900 on neutral-50 | `#221d1d` | `#faf8f7` | 15.72 | ✅ AAA |
| Body text neutral-900 on white | `#221d1d` | `#ffffff` | 16.65 | ✅ AAA |
| Secondary text neutral-600 on white | `#6a6161` | `#ffffff` | 6.01 | ✅ AA |
| Secondary text neutral-600 on neutral-50 | `#6a6161` | `#faf8f7` | 5.67 | ✅ AA |
| Secondary text neutral-600 on neutral-100 | `#6a6161` | `#edeaea` | 5.02 | ✅ AA |
| Placeholder neutral-500 on white | `#847b7b` | `#ffffff` | 4.12 | ❌ FAIL |
| Disabled neutral-400 on white (exempt) | `#a19999` | `#ffffff` | 2.79 | ❌ FAIL |
| Link primary-700 on white | `#7a1e2c` | `#ffffff` | 10.25 | ✅ AAA |
| Link primary-700 on neutral-50 | `#7a1e2c` | `#faf8f7` | 9.68 | ✅ AAA |
| primary-700 on primary-50 (active nav) | `#7a1e2c` | `#fef4f4` | 9.49 | ✅ AAA |
| primary-800 on primary-100 (chip) | `#64011a` | `#ffe4e4` | 11.19 | ✅ AAA |
| White on primary-700 (button) | `#ffffff` | `#7a1e2c` | 10.25 | ✅ AAA |
| White on primary-800 (button hover) | `#ffffff` | `#64011a` | 13.45 | ✅ AAA |
| White on primary-600 | `#ffffff` | `#ab2f41` | 6.53 | ✅ AA |
| White on primary-500 (large only) | `#ffffff` | `#c6515d` | 4.43 | ✅ AA |
| secondary-800 on secondary-50 (badge) | `#462d01` | `#fbf6ef` | 11.94 | ✅ AAA |
| secondary-700 on white | `#644100` | `#ffffff` | 9.14 | ✅ AAA |
| neutral-900 on secondary-400 (gold button) | `#221d1d` | `#c2914a` | 5.90 | ✅ AA |
| success-dark on success-light (alert) | `#15561d` | `#e2f7e2` | 7.83 | ✅ AAA |
| warning-dark on warning-light (alert) | `#6a3a01` | `#feedde` | 8.29 | ✅ AAA |
| error-dark on error-light (alert) | `#8a020c` | `#feebe9` | 8.72 | ✅ AAA |
| info-dark on info-light (alert) | `#044980` | `#e6f2fe` | 8.15 | ✅ AAA |
| White on success-default (solid badge) | `#ffffff` | `#317f38` | 4.97 | ✅ AA |
| White on warning-default (solid badge) | `#ffffff` | `#d27908` | 3.24 | ❌ FAIL |
| White on error-default (solid badge) | `#ffffff` | `#c22826` | 5.79 | ✅ AA |
| White on info-default (solid badge) | `#ffffff` | `#226fb3` | 5.26 | ✅ AA |
| neutral-900 on warning-default | `#221d1d` | `#d27908` | 5.14 | ✅ AA |
| **Dark mode** | | | | |
| Body text neutral-900d on neutral-50d | `#ecebeb` | `#141111` | 15.79 | ✅ AAA |
| Body text neutral-900d on neutral-100d (card) | `#ecebeb` | `#1d191a` | 14.63 | ✅ AAA |
| Secondary text neutral-700d on neutral-100d | `#b8b3b3` | `#1d191a` | 8.40 | ✅ AAA |
| Secondary text neutral-600d on neutral-100d | `#9a9393` | `#1d191a` | 5.78 | ✅ AA |
| Link primary-700d on neutral-100d | `#e59ea1` | `#1d191a` | 8.07 | ✅ AAA |
| primary-800d on primary-100d (active nav) | `#f3c3c4` | `#38030c` | 11.31 | ✅ AAA |
| primary-50d text on primary-700d (button) | `#290106` | `#e59ea1` | 8.84 | ✅ AAA |
| neutral-50d on primary-600d | `#141111` | `#d1777d` | 5.94 | ✅ AAA |
| secondary-800d on secondary-100d | `#e4cdb0` | `#271701` | 11.29 | ✅ AAA |
| success-dark(d) on success-light(d) (alert) | `#b5deb5` | `#152d17` | 9.92 | ✅ AAA |
| warning-dark(d) on warning-light(d) (alert) | `#f3c7a2` | `#382009` | 9.79 | ✅ AAA |
| error-dark(d) on error-light(d) (alert) | `#fcc0b8` | `#3b1c19` | 9.79 | ✅ AAA |
| info-dark(d) on info-light(d) (alert) | `#afd5fe` | `#12283e` | 9.85 | ✅ AAA |
| success-default(d) on neutral-100d | `#77b779` | `#1d191a` | 7.32 | ✅ AAA |
| warning-default(d) on neutral-100d | `#dd9148` | `#1d191a` | 6.81 | ✅ AA |
| error-default(d) on neutral-100d | `#f9776c` | `#1d191a` | 6.54 | ✅ AA |
| info-default(d) on neutral-100d | `#6da9e7` | `#1d191a` | 7.03 | ✅ AAA |

**Rules that come out of the two failures:**
- Never use `neutral-500` for placeholder text; use `neutral-600` (6.01:1). `neutral-400` is only for disabled controls, which WCAG exempts.
- Solid warning badges take `neutral-900` text (5.14:1), never white (3.24:1).
- `primary-500` with white text is for large text only (4.43:1); buttons use `primary-700`, or `primary-800` on hover.

## 6. Dark mode
The dark values are in the tables above. In CSS, each token is one `light-dark()` value, so the theme follows the phone or laptop setting automatically. The dark scales are not simply inverted: chroma drops by about 15% so the maroon and amber don't glow on a dark screen, and surfaces keep a faint maroon tint instead of going pure black.

## 7. CSS tokens
```css
:root{color-scheme:light dark;
  --color-primary-50:light-dark(#fef4f4,#290106);
  --color-primary-100:light-dark(#ffe4e4,#38030c);
  --color-primary-200:light-dark(#fbc7c8,#4f0916);
  --color-primary-300:light-dark(#f0a2a5,#6e1826);
  --color-primary-400:light-dark(#de797f,#94303c);
  --color-primary-500:light-dark(#c6515d,#b7535b);
  --color-primary-600:light-dark(#ab2f41,#d1777d);
  --color-primary-700:light-dark(#7a1e2c,#e59ea1);
  --color-primary-800:light-dark(#64011a,#f3c3c4);
  --color-primary-900:light-dark(#40000d,#fce5e5);
  --color-secondary-50:light-dark(#fbf6ef,#1b0f00);
  --color-secondary-100:light-dark(#f5e9d9,#271701);
  --color-secondary-200:light-dark(#ead2b2,#392401);
  --color-secondary-300:light-dark(#d8b482,#543600);
  --color-secondary-400:light-dark(#c2914a,#774f01);
  --color-secondary-500:light-dark(#a87101,#9d6d1c);
  --color-secondary-600:light-dark(#865901,#b78d4f);
  --color-secondary-700:light-dark(#644100,#d0ae81);
  --color-secondary-800:light-dark(#462d01,#e4cdb0);
  --color-secondary-900:light-dark(#2c1a00,#f4eadc);
  --color-neutral-50:light-dark(#faf8f7,#141111);
  --color-neutral-100:light-dark(#edeaea,#1d191a);
  --color-neutral-200:light-dark(#d9d5d5,#2c2727);
  --color-neutral-300:light-dark(#bfb9b9,#423b3b);
  --color-neutral-400:light-dark(#a19999,#5e5656);
  --color-neutral-500:light-dark(#847b7b,#7d7575);
  --color-neutral-600:light-dark(#6a6161,#9a9393);
  --color-neutral-700:light-dark(#4f4747,#b8b3b3);
  --color-neutral-800:light-dark(#383131,#d4d0d0);
  --color-neutral-900:light-dark(#221d1d,#ecebeb);
  --color-success-light:light-dark(#e2f7e2,#152d17);
  --color-success-default:light-dark(#317f38,#77b779);
  --color-success-dark:light-dark(#15561d,#b5deb5);
  --color-warning-light:light-dark(#feedde,#382009);
  --color-warning-default:light-dark(#d27908,#dd9148);
  --color-warning-dark:light-dark(#6a3a01,#f3c7a2);
  --color-error-light:light-dark(#feebe9,#3b1c19);
  --color-error-default:light-dark(#c22826,#f9776c);
  --color-error-dark:light-dark(#8a020c,#fcc0b8);
  --color-info-light:light-dark(#e6f2fe,#12283e);
  --color-info-default:light-dark(#226fb3,#6da9e7);
  --color-info-dark:light-dark(#044980,#afd5fe);
}
```

## Colour theory and tone
- **Primary: maroon (OKLCH hue 17°).** A deep, low-lightness red. Red carries energy and belonging, the "club" feeling, and darkening it to maroon adds the seriousness of an institution: it is the colour of academic regalia and old universities. It also matches the existing ClubHQ brand.
- **Secondary: brass amber (hue 75°), an analogous choice rather than a complement.** Maroon's complement is a teal green. That would be loud, would collide with the green "success" colour, and would read as a sports brand. Amber sits about 60° away on the warm side of the wheel, so the pair looks harmonious and reads as "maroon and gold", a well-known academic pairing that suits awards, prize money and highlights. The brief's brown and amber brand colours fall inside this scale (`secondary-600` to `700`).
- **Neutrals: warm grey tinted with the brand hue** (chroma about 0.01). Pure grey looks cold and a bit clinical next to maroon. A trace of the brand hue makes greys feel "paper-like" and related to the primary, which is the main reason the app will stop looking monotone without adding more colour.
- **Semantics are kept away from the brand.** Error red (hue 27°) is brighter and more saturated than maroon, so an error never looks like a brand button. Warning (hue 62°) is pushed toward orange so it reads differently from the brass secondary. Success and info sit at the cool end of the wheel, where the brand colours don't go.
- **Friendly but institutional tone.** Colour is used sparingly, about 60% warm neutrals, 30% white cards and 10% maroon and amber accents. That restraint is what makes it look clean and minimal. The friendliness comes from the warm undertone and the soft tints (50 to 100) used for chips, active tabs and stat icons.
