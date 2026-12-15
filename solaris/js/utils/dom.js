/**
 * DOM helpers. Every other module uses these — do not duplicate.
 */
(function () {
  const S = window.SOLARIS;

  /**
   * Create an element.
   * @param {string} tag
   * @param {object|null} attrs - { class, dataset, html, on<Event>, ...standard attrs }
   * @param {string|Node|Array<string|Node>|null} children
   */
  function el(tag, attrs, children) {
    const node = document.createElement(tag);

    if (attrs) {
      for (const [key, val] of Object.entries(attrs)) {
        if (val == null) continue;
        if (key === 'class') {
          node.className = val;
        } else if (key === 'dataset') {
          Object.assign(node.dataset, val);
        } else if (key === 'html') {
          node.innerHTML = val; // use only with trusted content
        } else if (key.startsWith('on') && typeof val === 'function') {
          node.addEventListener(key.slice(2).toLowerCase(), val);
        } else {
          node.setAttribute(key, val);
        }
      }
    }

    if (children != null) {
      const arr = Array.isArray(children) ? children : [children];
      for (const c of arr) {
        if (c == null || c === false) continue;
        node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      }
    }
    return node;
  }

  function qs(selector, ctx = document) {
    return ctx.querySelector(selector);
  }

  function qsa(selector, ctx = document) {
    return Array.from(ctx.querySelectorAll(selector));
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  S.utils.dom = { el, qs, qsa, clear };
})();