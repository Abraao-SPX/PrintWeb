import { Mark, Node, mergeAttributes } from '@tiptap/core';

const preservedAttributes = {
  class: { default: null },
  id: { default: null },
  style: { default: null },
};

const DocumentContainer = Node.create({
  name: 'documentContainer',
  group: 'block',
  content: 'block+',
  defining: true,

  addAttributes() {
    return {
      ...preservedAttributes,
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
  content: 'documentTableRow+',
  isolating: true,

  addAttributes() {
    return preservedAttributes;
  },

  parseHTML() {
    return [{ tag: 'table' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['table', mergeAttributes(HTMLAttributes), ['tbody', 0]];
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
  DocumentContainer,
  DocumentTag,
  DocumentTable,
  DocumentTableRow,
  DocumentTableHeader,
  DocumentTableCell,
];
