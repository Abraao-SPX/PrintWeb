import { Mark, Node, mergeAttributes } from '@tiptap/core';

const preservedAttributes = {
  class: { default: null },
  id: { default: null },
  style: { default: null },
};

const DocumentPageBreak = Node.create({
  name: 'documentPageBreak',
  group: 'block',
  atom: true,
  priority: 1000,

  addAttributes() {
    return {
      ...preservedAttributes,
      'data-pagebreak': { default: null },
    };
  },

  parseHTML() {
    return [{
      tag: 'div.pagebreak',
      getAttrs: element => {
        const copy = element.cloneNode(true) as HTMLElement;
        copy.querySelectorAll('button, .pagebreak-label').forEach(el => el.remove());
        // A nonempty imported wrapper must remain editable document content.
        return copy.textContent?.trim() || copy.querySelector('img, svg, table, input') ? false : null;
      },
    }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { class: 'pagebreak' })];
  },
});

const DocumentContainer = Node.create({
  name: 'documentContainer',
  group: 'block',
  content: 'block+',
  defining: true,

  addAttributes() {
    return {
      ...preservedAttributes,
      'data-pagebreak': { default: null },
      tag: {
        default: 'div',
        parseHTML: element => element.tagName.toLowerCase(),
      },
    };
  },

  parseHTML() {
    return [
      { tag: 'div[class]' },
      { tag: 'section' },
      { tag: 'article' },
      { tag: 'figure' },
      { tag: 'figcaption' },
      { tag: 'header' },
      { tag: 'footer' },
      { tag: 'main' },
      { tag: 'nav' },
      { tag: 'aside' },
      { tag: 'details' },
      { tag: 'summary' },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const { tag, ...attributes } = HTMLAttributes;
    return [tag || 'div', mergeAttributes(attributes), 0];
  },
});

const DocumentTag = Mark.create({
  name: 'documentTag',

  addAttributes() {
    return preservedAttributes;
  },

  parseHTML() {
    return [{ tag: 'span.tag' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes), 0];
  },
});

const DocumentTable = Node.create({
  name: 'documentTable',
  group: 'block',
  content: '(documentTableSection | documentTableRow)+',
  isolating: true,

  addAttributes() {
    return preservedAttributes;
  },

  parseHTML() {
    return [{ tag: 'table' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['table', mergeAttributes(HTMLAttributes), 0];
  },
});

// Keep thead/tbody/tfoot so printing can repeat table headers after editing.
const DocumentTableSection = Node.create({
  name: 'documentTableSection',
  content: 'documentTableRow+',

  addAttributes() {
    return {
      ...preservedAttributes,
      tag: { default: 'tbody', parseHTML: element => element.tagName.toLowerCase() },
    };
  },

  parseHTML() {
    return [{ tag: 'thead' }, { tag: 'tbody' }, { tag: 'tfoot' }];
  },

  renderHTML({ HTMLAttributes }) {
    const { tag, ...attributes } = HTMLAttributes;
    return [tag, mergeAttributes(attributes), 0];
  },
});

const DocumentTableRow = Node.create({
  name: 'documentTableRow',
  content: '(documentTableHeader | documentTableCell)+',

  addAttributes() {
    return preservedAttributes;
  },

  parseHTML() {
    return [{ tag: 'tr' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['tr', mergeAttributes(HTMLAttributes), 0];
  },
});

const createTableCell = (name: string, tag: 'td' | 'th') => Node.create({
  name,
  content: 'block+',
  isolating: true,

  addAttributes() {
    return {
      ...preservedAttributes,
      colspan: { default: null },
      rowspan: { default: null },
    };
  },

  parseHTML() {
    return [{ tag }];
  },

  renderHTML({ HTMLAttributes }) {
    return [tag, mergeAttributes(HTMLAttributes), 0];
  },
});

const DocumentTableHeader = createTableCell('documentTableHeader', 'th');
const DocumentTableCell = createTableCell('documentTableCell', 'td');

export const documentHtmlExtensions = [
  DocumentPageBreak,
  DocumentContainer,
  DocumentTag,
  DocumentTable,
  DocumentTableSection,
  DocumentTableRow,
  DocumentTableHeader,
  DocumentTableCell,
];
