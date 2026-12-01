// @ts-check

/**
 * Remark plugin that transforms GitHub Alerts & Obsidian Callout blockquotes:
 *   > [!NOTE] Optional custom title
 *   > Body content...
 * into MDX `<Callout variant="..." title="...">` flow elements so both JSX tags
 * (`<Note>`, `<Info>`, `<Tip>`, `<Important>`, `<Warning>`, `<Caution>`, `<Danger>`, `<Success>`)
 * and native Markdown alert syntax render with identical styling and icons.
 */

const VARIANT_ALIASES = new Map([
  ['note', 'note'],
  ['info', 'info'],
  ['tip', 'tip'],
  ['hint', 'tip'],
  ['important', 'important'],
  ['warning', 'warning'],
  ['attention', 'warning'],
  ['caution', 'caution'],
  ['danger', 'danger'],
  ['error', 'danger'],
  ['success', 'success'],
  ['check', 'success'],
  ['done', 'success'],
]);

const MARKER_RE = /^\[!([A-Za-z]+)\][ \t]*([^\n]*)(?:\n([\s\S]*))?$/;

/** @param {any} node */
function transformNode(node) {
  if (!node || typeof node !== 'object' || !Array.isArray(node.children)) return;

  for (let i = 0; i < node.children.length; i += 1) {
    const child = node.children[i];
    if (
      child?.type === 'blockquote' &&
      Array.isArray(child.children) &&
      child.children.length > 0
    ) {
      const first = child.children[0];
      if (
        first?.type === 'paragraph' &&
        Array.isArray(first.children) &&
        first.children.length > 0
      ) {
        const lead = first.children[0];
        if (lead?.type === 'text' && typeof lead.value === 'string') {
          const match = lead.value.match(MARKER_RE);
          if (match) {
            const rawKind = match[1].toLowerCase();
            const variant = VARIANT_ALIASES.get(rawKind);
            if (variant) {
              const customTitle = match[2].trim();
              const restText = match[3] ?? '';
              const nextParagraphChildren = [...first.children];

              if (restText) {
                nextParagraphChildren[0] = { ...lead, value: restText };
              } else {
                nextParagraphChildren.shift();
                if (nextParagraphChildren[0]?.type === 'break') {
                  nextParagraphChildren.shift();
                } else if (
                  nextParagraphChildren[0]?.type === 'text' &&
                  typeof nextParagraphChildren[0].value === 'string'
                ) {
                  nextParagraphChildren[0] = {
                    ...nextParagraphChildren[0],
                    value: nextParagraphChildren[0].value.replace(/^\r?\n/, ''),
                  };
                }
              }

              const bodyChildren = child.children.slice(1);
              if (nextParagraphChildren.length > 0) {
                bodyChildren.unshift({ ...first, children: nextParagraphChildren });
              }

              const attributes = [{ type: 'mdxJsxAttribute', name: 'variant', value: variant }];
              if (customTitle) {
                attributes.push({ type: 'mdxJsxAttribute', name: 'title', value: customTitle });
              }

              const calloutNode = {
                type: 'mdxJsxFlowElement',
                name: 'Callout',
                attributes,
                children: bodyChildren,
              };
              node.children[i] = calloutNode;
              transformNode(calloutNode);
              continue;
            }
          }
        }
      }
    }
    transformNode(child);
  }
}

export function remarkDocsCallouts() {
  return (/** @type {any} */ tree) => {
    transformNode(tree);
  };
}
