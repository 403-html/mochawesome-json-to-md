import Mustache from 'mustache';

/**
 * Render a Mustache template with the given view.
 * Double tags (`{{tag}}`) escape HTML; triple tags (`{{{tag}}}`) do not.
 */
export const renderMarkdown = (template: string, view: object): string =>
  Mustache.render(template, view);
