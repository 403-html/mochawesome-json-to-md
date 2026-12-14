import assert from 'node:assert/strict';

import { renderMarkdown } from '../src/render/render-markdown.ts';

describe('renderMarkdown', () => {
  it('puts the view values into the template', () => {
    const markdown = renderMarkdown('# {{title}} ({{passRate}}%)', { title: 'Run', passRate: 50 });

    assert.equal(markdown, '# Run (50%)');
  });

  it('renders sections and lists', () => {
    const markdown = renderMarkdown('{{#tests}}- {{title}}\n{{/tests}}', {
      tests: [{ title: 'a' }, { title: 'b' }],
    });

    assert.equal(markdown, '- a\n- b\n');
  });

  it('escapes HTML in double tags and keeps raw text in triple tags', () => {
    const markdown = renderMarkdown('{{text}} | {{{text}}}', { text: '<b>' });

    assert.equal(markdown, '&lt;b&gt; | <b>');
  });

  it('does not change the template between calls', () => {
    const template = '{{value}}';

    assert.equal(renderMarkdown(template, { value: 1 }), '1');
    assert.equal(renderMarkdown(template, { value: 2 }), '2');
  });
});
