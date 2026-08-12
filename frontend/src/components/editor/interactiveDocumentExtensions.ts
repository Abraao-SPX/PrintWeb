import { Extension, Node, mergeAttributes } from '@tiptap/core';

const preservedAttributes = {
  class: { default: null },
  id: { default: null },
  style: { default: null },
};

const DocumentAttributes = Extension.create({
  name: 'documentAttributes',

  addGlobalAttributes() {
    return [{
      types: ['paragraph', 'heading', 'blockquote', 'bulletList', 'orderedList', 'listItem', 'codeBlock'],
      attributes: preservedAttributes,
    }];
  },
});

const DocumentStyledContainer = Node.create({
  name: 'documentStyledContainer',
  group: 'block',
  content: 'block+',
  defining: true,

  addAttributes() {
    return preservedAttributes;
  },

  parseHTML() {
    return [{ tag: 'div:not([class])' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes), 0];
  },
});

const DocumentImage = Node.create({
  name: 'documentImage',
  group: 'block',
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      ...preservedAttributes,
      src: { default: null },
      alt: { default: null },
      title: { default: null },
      width: { default: null },
      height: { default: null },
    };
  },

  parseHTML() {
    return [{ tag: 'img[src]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['img', mergeAttributes(HTMLAttributes)];
  },
});

const DocumentCheckbox = Node.create({
  name: 'documentCheckbox',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: false,

  addAttributes() {
    return {
      ...preservedAttributes,
      checked: {
        default: false,
        parseHTML: element => element.hasAttribute('checked'),
      },
      disabled: {
        default: false,
        parseHTML: element => element.hasAttribute('disabled'),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'input[type="checkbox"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    const { checked, disabled, ...attributes } = HTMLAttributes;
    return ['input', mergeAttributes(attributes, {
      type: 'checkbox',
      ...(checked ? { checked: 'checked' } : {}),
      ...(disabled ? { disabled: 'disabled' } : {}),
    })];
  },

  addNodeView() {
    return ({ node, getPos, editor }) => {
      const input = document.createElement('input');
      let currentAttributes = node.attrs;
      input.type = 'checkbox';
      input.checked = Boolean(currentAttributes.checked);
      input.disabled = Boolean(currentAttributes.disabled);

      input.addEventListener('change', () => {
        if (typeof getPos !== 'function') return;
        const position = getPos();
        if (typeof position !== 'number') return;
        editor.view.dispatch(editor.state.tr.setNodeMarkup(position, undefined, {
          ...currentAttributes,
          checked: input.checked,
        }));
      });

      return {
        dom: input,
        update(updatedNode) {
          if (updatedNode.type.name !== 'documentCheckbox') return false;
          currentAttributes = updatedNode.attrs;
          input.checked = Boolean(currentAttributes.checked);
          input.disabled = Boolean(currentAttributes.disabled);
          return true;
        },
      };
    };
  },
});

const DocumentConnectorLine = Node.create({
  name: 'documentConnectorLine',
  atom: true,

  addAttributes() {
    return {
      x1: { default: null },
      y1: { default: null },
      x2: { default: null },
      y2: { default: null },
      stroke: { default: null },
      'stroke-width': { default: null },
      'stroke-dasharray': { default: null },
    };
  },

  parseHTML() {
    return [{ tag: 'line' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['line', mergeAttributes(HTMLAttributes)];
  },
});

const DocumentConnector = Node.create({
  name: 'documentConnector',
  group: 'block',
  content: 'documentConnectorLine*',

  addAttributes() {
    return {
      ...preservedAttributes,
      'data-from': { default: null },
      'data-to': { default: null },
      viewBox: { default: null },
    };
  },

  parseHTML() {
    return [{ tag: 'svg.mindmap-connector' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['svg', mergeAttributes(HTMLAttributes), 0];
  },
});

export const interactiveDocumentExtensions = [
  DocumentAttributes,
  DocumentStyledContainer,
  DocumentImage,
  DocumentCheckbox,
  DocumentConnector,
  DocumentConnectorLine,
];
