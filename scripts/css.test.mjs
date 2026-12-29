import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// The minifier turns `animation: x; animation-timeline: --t` in one rule into
// `animation: x --t`, which browsers drop. The two must stay in separate rules.
test('site.css never sets animation and animation-timeline in one rule', () => {
  const css = readFileSync(
    new URL('../src/styles/site.css', import.meta.url),
    'utf8',
  ).replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...css.matchAll(/\{([^{}]*)\}/g)].map((m) => m[1]);
  assert.ok(rules.some((r) => r.includes('animation-timeline:')));
  for (const rule of rules)
    assert.ok(
      !(/\banimation:/.test(rule) && rule.includes('animation-timeline:')),
      rule,
    );
});
