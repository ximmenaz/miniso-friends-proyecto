/* dc-lite: runtime mínimo para las plantillas x-dc exportadas (holes, sc-for, sc-if, eventos) */
(function () {
  var SVG = 'http://www.w3.org/2000/svg';
  var EV = { onClick: 'click', onMouseEnter: 'mouseenter', onMouseLeave: 'mouseleave', onMouseMove: 'mousemove', onChange: 'change', onInput: 'input', onKeyDown: 'keydown', onFocus: 'focus', onBlur: 'blur', onSubmit: 'submit', onPointerDown: 'pointerdown', onPointerMove: 'pointermove', onPointerUp: 'pointerup' };
  var BOOL = { disabled: 1, hidden: 1, checked: 1, selected: 1, open: 1, required: 1, readonly: 1, multiple: 1, autofocus: 1 };
  var RE = /\{\{\s*([^}]*?)\s*\}\}/g;
  function lit(expr, scope) {
    if (expr === 'true') return true; if (expr === 'false') return false; if (expr === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return parseFloat(expr);
    if (/^(['"]).*\1$/.test(expr)) return expr.slice(1, -1);
    var parts = expr.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  function single(s) { var m = /^\{\{\s*([^}]*?)\s*\}\}$/.exec(s); return m ? m[1] : null; }
  function interp(s, scope) { return s.replace(RE, function (_, e) { var v = lit(e, scope); return v == null || v === false ? (v === false ? 'false' : '') : String(v); }); }
  function has(s) { return s.indexOf('{{') >= 0; }

  // instance: {nodes():[], update(scope), remove()}
  function make(node, ns, scope) {
    if (typeof node === 'string') {
      var t = document.createTextNode(has(node) ? interp(node, scope) : node);
      return { nodes: function () { return [t]; }, update: has(node) ? function (sc) { var v = interp(node, sc); if (t.data !== v) t.data = v; } : function () {}, remove: function () { t.remove(); } };
    }
    var tag = node[0], attrs = node[1], kids = node[2];
    if (tag === 'sc-for' || tag === 'sc-if') return virt(node, ns, scope);
    var cns = tag === 'svg' ? SVG : (tag === 'foreignObject' ? null : ns);
    var el = ns || tag === 'svg' ? document.createElementNS(SVG, tag) : document.createElement(tag);
    var dyn = [], handlers = {}, valueAttr = null;
    attrs.forEach(function (a) {
      var k = a[0], v = a[1];
      if (k.indexOf('hint-') === 0) return;
      if (EV[k]) {
        var evn = EV[k];
        if (k === 'onChange' && (tag === 'input' || tag === 'textarea')) evn = 'input';
        var ex = single(v);
        el.addEventListener(evn, function (e) { var f = handlers[k]; if (typeof f === 'function') f(e); });
        dyn.push(function (sc) { handlers[k] = ex ? lit(ex, sc) : null; });
        return;
      }
      if (k === 'value' && (tag === 'select' || tag === 'input' || tag === 'textarea')) { valueAttr = v; return; }
      if (!has(v)) { el.setAttribute(k, v); return; }
      var ex1 = single(v), last;
      dyn.push(function (sc) {
        var val = ex1 ? lit(ex1, sc) : interp(v, sc);
        if (val === last) return; last = val;
        if (val == null || (val === false && BOOL[k])) { el.removeAttribute(k); return; }
        if (val === true && BOOL[k]) el.setAttribute(k, ''); else el.setAttribute(k, String(val));
      });
    });
    var children = kids.map(function (c) { return make(c, cns, scope); });
    children.forEach(function (c) { c.nodes().forEach(function (n) { el.appendChild(n); }); });
    function upd(sc) {
      dyn.forEach(function (f) { f(sc); });
      children.forEach(function (c) { c.update(sc); });
      if (valueAttr != null) { var vv = has(valueAttr) ? (single(valueAttr) ? lit(single(valueAttr), sc) : interp(valueAttr, sc)) : valueAttr; vv = vv == null ? '' : String(vv); if (el.value !== vv && document.activeElement !== el) el.value = vv; }
    }
    upd(scope);
    return { nodes: function () { return [el]; }, update: upd, remove: function () { el.remove(); } };
  }
  function virt(node, ns, scope) {
    var tag = node[0], attrs = {}, kids = node[2];
    node[1].forEach(function (a) { attrs[a[0]] = a[1]; });
    var start = document.createComment(tag), end = document.createComment('/' + tag), frag = [start, end];
    var groups = [];
    function mountGroup(sc) {
      var g = kids.map(function (c) { return make(c, ns, sc); });
      var parent = end.parentNode;
      g.forEach(function (c) { c.nodes().forEach(function (n) { if (parent) parent.insertBefore(n, end); else frag.splice(frag.length - 1, 0, n); }); });
      return g;
    }
    function rmGroup(g) { g.forEach(function (c) { c.remove(); }); }
    function nodes() { if (!start.parentNode) return frag.slice(); var out = [], n = start; while (n) { out.push(n); if (n === end) break; n = n.nextSibling; } return out; }
    var update;
    if (tag === 'sc-if') {
      var ex = single(attrs.value || '') || 'false';
      update = function (sc) {
        var on = !!lit(ex, sc);
        if (on && !groups.length) groups.push(mountGroup(sc));
        else if (!on && groups.length) { rmGroup(groups.pop()); }
        else if (on) groups[0].forEach(function (c) { c.update(sc); });
      };
    } else {
      var lex = single(attrs.list || '') || '', as = attrs.as || 'item', ix = attrs.index;
      update = function (sc) {
        var list = lit(lex, sc) || [];
        if (!Array.isArray(list)) list = Array.from(list);
        for (var i = 0; i < list.length; i++) {
          var s2 = Object.create(sc); s2[as] = list[i]; if (ix) s2[ix] = i;
          if (i < groups.length) groups[i].forEach(function (c) { c.update(s2); });
          else groups.push(mountGroup(s2));
        }
        while (groups.length > list.length) rmGroup(groups.pop());
      };
    }
    update(scope);
    return { nodes: nodes, update: update, remove: function () { groups.forEach(rmGroup); groups = []; start.remove(); end.remove(); } };
  }

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (u, cb) {
    var p = typeof u === 'function' ? u(this.state, this.props) : u;
    if (p) this.state = Object.assign({}, this.state, p);
    var self = this; if (cb) (self.__cbs = self.__cbs || []).push(cb);
    if (!this.__q && this.__mounted) { this.__q = true; Promise.resolve().then(function () { self.__q = false; self.__render(); var c = self.__cbs || []; self.__cbs = []; c.forEach(function (f) { f(); }); }); }
  };
  DCLogic.prototype.forceUpdate = function () { this.setState({}); };
  DCLogic.prototype.renderVals = function () { return {}; };
  window.DCLogic = DCLogic;

  window.dcMount = function (tree, Comp, props, root) {
    var c = new Comp(props || {});
    if (!c.state) c.state = {};
    var inst;
    c.__render = function () { var v = c.renderVals() || {}; inst.update(v); };
    var vals = c.renderVals() || {};
    inst = { list: tree.map(function (n) { return make(n, null, vals); }) };
    inst.list.forEach(function (i) { i.nodes().forEach(function (n) { root.appendChild(n); }); });
    inst.update = function (v) { inst.list.forEach(function (i) { i.update(v); }); };
    c.__mounted = true;
    if (c.componentDidMount) c.componentDidMount();
    window.addEventListener('pagehide', function () { if (c.componentWillUnmount) c.componentWillUnmount(); });
    return c;
  };
})();
