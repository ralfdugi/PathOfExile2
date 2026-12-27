import assert from 'node:assert/strict';
import test from 'node:test';
import { buildStandaloneCompendiumHtml, escapeHtml } from './exportHtml.ts';

test('escapeHtml neutralizes script tags and quotes', () => {
  const out = escapeHtml(`<script>alert("x&'y")</script>`);
  assert.equal(out, '&lt;script&gt;alert(&quot;x&amp;&#39;y&quot;)&lt;/script&gt;');
});

test('buildStandaloneCompendiumHtml generates valid offline Polish HTML with escaped user input', () => {
  const html = buildStandaloneCompendiumHtml({
    activeRoute: 'cold',
    characterLevel: 45,
    checkedIds: ['route-chosen'],
    savedBuilds: [
      {
        name: '<img src=x onerror=alert(1)>Build',
        route: 'cold',
        level: 45,
        estimatedDps: 12345,
        notes: 'Testowy opis',
      },
    ],
  });

  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('lang="pl"'));
  assert.ok(html.includes('Kalkulator DPS'));
  assert.ok(html.includes('Drzewko pasywne'));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;Build'));
  assert.ok(!html.includes('<img src=x onerror=alert(1)>'));
  assert.ok(html.includes('12'));
  assert.ok(html.includes('poe-ico'));
  assert.ok(html.includes('data-open-entity="Frost Bomb"'));
  assert.ok(html.includes('30% → 50%'));
  assert.ok(html.includes('0.80 s'));
});
