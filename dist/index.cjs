"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/identity.js
var require_identity = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/identity.js"(exports2) {
    "use strict";
    var ALIAS = /* @__PURE__ */ Symbol.for("yaml.alias");
    var DOC = /* @__PURE__ */ Symbol.for("yaml.document");
    var MAP = /* @__PURE__ */ Symbol.for("yaml.map");
    var PAIR = /* @__PURE__ */ Symbol.for("yaml.pair");
    var SCALAR = /* @__PURE__ */ Symbol.for("yaml.scalar");
    var SEQ = /* @__PURE__ */ Symbol.for("yaml.seq");
    var NODE_TYPE = /* @__PURE__ */ Symbol.for("yaml.node.type");
    var isAlias = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === ALIAS;
    var isDocument = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === DOC;
    var isMap = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === MAP;
    var isPair = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === PAIR;
    var isScalar = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === SCALAR;
    var isSeq = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === SEQ;
    function isCollection(node) {
      if (node && typeof node === "object")
        switch (node[NODE_TYPE]) {
          case MAP:
          case SEQ:
            return true;
        }
      return false;
    }
    function isNode(node) {
      if (node && typeof node === "object")
        switch (node[NODE_TYPE]) {
          case ALIAS:
          case MAP:
          case SCALAR:
          case SEQ:
            return true;
        }
      return false;
    }
    var hasAnchor = (node) => (isScalar(node) || isCollection(node)) && !!node.anchor;
    exports2.ALIAS = ALIAS;
    exports2.DOC = DOC;
    exports2.MAP = MAP;
    exports2.NODE_TYPE = NODE_TYPE;
    exports2.PAIR = PAIR;
    exports2.SCALAR = SCALAR;
    exports2.SEQ = SEQ;
    exports2.hasAnchor = hasAnchor;
    exports2.isAlias = isAlias;
    exports2.isCollection = isCollection;
    exports2.isDocument = isDocument;
    exports2.isMap = isMap;
    exports2.isNode = isNode;
    exports2.isPair = isPair;
    exports2.isScalar = isScalar;
    exports2.isSeq = isSeq;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/visit.js
var require_visit = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/visit.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var BREAK = /* @__PURE__ */ Symbol("break visit");
    var SKIP = /* @__PURE__ */ Symbol("skip children");
    var REMOVE = /* @__PURE__ */ Symbol("remove node");
    function visit(node, visitor) {
      const visitor_ = initVisitor(visitor);
      if (identity.isDocument(node)) {
        const cd = visit_(null, node.contents, visitor_, Object.freeze([node]));
        if (cd === REMOVE)
          node.contents = null;
      } else
        visit_(null, node, visitor_, Object.freeze([]));
    }
    visit.BREAK = BREAK;
    visit.SKIP = SKIP;
    visit.REMOVE = REMOVE;
    function visit_(key, node, visitor, path) {
      const ctrl = callVisitor(key, node, visitor, path);
      if (identity.isNode(ctrl) || identity.isPair(ctrl)) {
        replaceNode(key, path, ctrl);
        return visit_(key, ctrl, visitor, path);
      }
      if (typeof ctrl !== "symbol") {
        if (identity.isCollection(node)) {
          path = Object.freeze(path.concat(node));
          for (let i = 0; i < node.items.length; ++i) {
            const ci = visit_(i, node.items[i], visitor, path);
            if (typeof ci === "number")
              i = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              node.items.splice(i, 1);
              i -= 1;
            }
          }
        } else if (identity.isPair(node)) {
          path = Object.freeze(path.concat(node));
          const ck = visit_("key", node.key, visitor, path);
          if (ck === BREAK)
            return BREAK;
          else if (ck === REMOVE)
            node.key = null;
          const cv = visit_("value", node.value, visitor, path);
          if (cv === BREAK)
            return BREAK;
          else if (cv === REMOVE)
            node.value = null;
        }
      }
      return ctrl;
    }
    async function visitAsync(node, visitor) {
      const visitor_ = initVisitor(visitor);
      if (identity.isDocument(node)) {
        const cd = await visitAsync_(null, node.contents, visitor_, Object.freeze([node]));
        if (cd === REMOVE)
          node.contents = null;
      } else
        await visitAsync_(null, node, visitor_, Object.freeze([]));
    }
    visitAsync.BREAK = BREAK;
    visitAsync.SKIP = SKIP;
    visitAsync.REMOVE = REMOVE;
    async function visitAsync_(key, node, visitor, path) {
      const ctrl = await callVisitor(key, node, visitor, path);
      if (identity.isNode(ctrl) || identity.isPair(ctrl)) {
        replaceNode(key, path, ctrl);
        return visitAsync_(key, ctrl, visitor, path);
      }
      if (typeof ctrl !== "symbol") {
        if (identity.isCollection(node)) {
          path = Object.freeze(path.concat(node));
          for (let i = 0; i < node.items.length; ++i) {
            const ci = await visitAsync_(i, node.items[i], visitor, path);
            if (typeof ci === "number")
              i = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              node.items.splice(i, 1);
              i -= 1;
            }
          }
        } else if (identity.isPair(node)) {
          path = Object.freeze(path.concat(node));
          const ck = await visitAsync_("key", node.key, visitor, path);
          if (ck === BREAK)
            return BREAK;
          else if (ck === REMOVE)
            node.key = null;
          const cv = await visitAsync_("value", node.value, visitor, path);
          if (cv === BREAK)
            return BREAK;
          else if (cv === REMOVE)
            node.value = null;
        }
      }
      return ctrl;
    }
    function initVisitor(visitor) {
      if (typeof visitor === "object" && (visitor.Collection || visitor.Node || visitor.Value)) {
        return Object.assign({
          Alias: visitor.Node,
          Map: visitor.Node,
          Scalar: visitor.Node,
          Seq: visitor.Node
        }, visitor.Value && {
          Map: visitor.Value,
          Scalar: visitor.Value,
          Seq: visitor.Value
        }, visitor.Collection && {
          Map: visitor.Collection,
          Seq: visitor.Collection
        }, visitor);
      }
      return visitor;
    }
    function callVisitor(key, node, visitor, path) {
      if (typeof visitor === "function")
        return visitor(key, node, path);
      if (identity.isMap(node))
        return visitor.Map?.(key, node, path);
      if (identity.isSeq(node))
        return visitor.Seq?.(key, node, path);
      if (identity.isPair(node))
        return visitor.Pair?.(key, node, path);
      if (identity.isScalar(node))
        return visitor.Scalar?.(key, node, path);
      if (identity.isAlias(node))
        return visitor.Alias?.(key, node, path);
      return void 0;
    }
    function replaceNode(key, path, node) {
      const parent = path[path.length - 1];
      if (identity.isCollection(parent)) {
        parent.items[key] = node;
      } else if (identity.isPair(parent)) {
        if (key === "key")
          parent.key = node;
        else
          parent.value = node;
      } else if (identity.isDocument(parent)) {
        parent.contents = node;
      } else {
        const pt = identity.isAlias(parent) ? "alias" : "scalar";
        throw new Error(`Cannot replace node with ${pt} parent`);
      }
    }
    exports2.visit = visit;
    exports2.visitAsync = visitAsync;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/directives.js
var require_directives = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/directives.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var visit = require_visit();
    var escapeChars = {
      "!": "%21",
      ",": "%2C",
      "[": "%5B",
      "]": "%5D",
      "{": "%7B",
      "}": "%7D"
    };
    var escapeTagName = (tn) => tn.replace(/[!,[\]{}]/g, (ch) => escapeChars[ch]);
    var Directives = class _Directives {
      constructor(yaml, tags) {
        this.docStart = null;
        this.docEnd = false;
        this.yaml = Object.assign({}, _Directives.defaultYaml, yaml);
        this.tags = Object.assign({}, _Directives.defaultTags, tags);
      }
      clone() {
        const copy = new _Directives(this.yaml, this.tags);
        copy.docStart = this.docStart;
        return copy;
      }
      /**
       * During parsing, get a Directives instance for the current document and
       * update the stream state according to the current version's spec.
       */
      atDocument() {
        const res = new _Directives(this.yaml, this.tags);
        switch (this.yaml.version) {
          case "1.1":
            this.atNextDocument = true;
            break;
          case "1.2":
            this.atNextDocument = false;
            this.yaml = {
              explicit: _Directives.defaultYaml.explicit,
              version: "1.2"
            };
            this.tags = Object.assign({}, _Directives.defaultTags);
            break;
        }
        return res;
      }
      /**
       * @param onError - May be called even if the action was successful
       * @returns `true` on success
       */
      add(line, onError) {
        if (this.atNextDocument) {
          this.yaml = { explicit: _Directives.defaultYaml.explicit, version: "1.1" };
          this.tags = Object.assign({}, _Directives.defaultTags);
          this.atNextDocument = false;
        }
        const parts = line.trim().split(/[ \t]+/);
        const name = parts.shift();
        switch (name) {
          case "%TAG": {
            if (parts.length !== 2) {
              onError(0, "%TAG directive should contain exactly two parts");
              if (parts.length < 2)
                return false;
            }
            const [handle, prefix] = parts;
            this.tags[handle] = prefix;
            return true;
          }
          case "%YAML": {
            this.yaml.explicit = true;
            if (parts.length !== 1) {
              onError(0, "%YAML directive should contain exactly one part");
              return false;
            }
            const [version] = parts;
            if (version === "1.1" || version === "1.2") {
              this.yaml.version = version;
              return true;
            } else {
              const isValid = /^\d+\.\d+$/.test(version);
              onError(6, `Unsupported YAML version ${version}`, isValid);
              return false;
            }
          }
          default:
            onError(0, `Unknown directive ${name}`, true);
            return false;
        }
      }
      /**
       * Resolves a tag, matching handles to those defined in %TAG directives.
       *
       * @returns Resolved tag, which may also be the non-specific tag `'!'` or a
       *   `'!local'` tag, or `null` if unresolvable.
       */
      tagName(source, onError) {
        if (source === "!")
          return "!";
        if (source[0] !== "!") {
          onError(`Not a valid tag: ${source}`);
          return null;
        }
        if (source[1] === "<") {
          const verbatim = source.slice(2, -1);
          if (verbatim === "!" || verbatim === "!!") {
            onError(`Verbatim tags aren't resolved, so ${source} is invalid.`);
            return null;
          }
          if (source[source.length - 1] !== ">")
            onError("Verbatim tags must end with a >");
          return verbatim;
        }
        const [, handle, suffix] = source.match(/^(.*!)([^!]*)$/s);
        if (!suffix)
          onError(`The ${source} tag has no suffix`);
        const prefix = this.tags[handle];
        if (prefix) {
          try {
            return prefix + decodeURIComponent(suffix);
          } catch (error2) {
            onError(String(error2));
            return null;
          }
        }
        if (handle === "!")
          return source;
        onError(`Could not resolve tag: ${source}`);
        return null;
      }
      /**
       * Given a fully resolved tag, returns its printable string form,
       * taking into account current tag prefixes and defaults.
       */
      tagString(tag) {
        for (const [handle, prefix] of Object.entries(this.tags)) {
          if (tag.startsWith(prefix))
            return handle + escapeTagName(tag.substring(prefix.length));
        }
        return tag[0] === "!" ? tag : `!<${tag}>`;
      }
      toString(doc) {
        const lines = this.yaml.explicit ? [`%YAML ${this.yaml.version || "1.2"}`] : [];
        const tagEntries = Object.entries(this.tags);
        let tagNames;
        if (doc && tagEntries.length > 0 && identity.isNode(doc.contents)) {
          const tags = {};
          visit.visit(doc.contents, (_key, node) => {
            if (identity.isNode(node) && node.tag)
              tags[node.tag] = true;
          });
          tagNames = Object.keys(tags);
        } else
          tagNames = [];
        for (const [handle, prefix] of tagEntries) {
          if (handle === "!!" && prefix === "tag:yaml.org,2002:")
            continue;
          if (!doc || tagNames.some((tn) => tn.startsWith(prefix)))
            lines.push(`%TAG ${handle} ${prefix}`);
        }
        return lines.join("\n");
      }
    };
    Directives.defaultYaml = { explicit: false, version: "1.2" };
    Directives.defaultTags = { "!!": "tag:yaml.org,2002:" };
    exports2.Directives = Directives;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/anchors.js
var require_anchors = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/anchors.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var visit = require_visit();
    function anchorIsValid(anchor) {
      if (/[\x00-\x19\s,[\]{}]/.test(anchor)) {
        const sa = JSON.stringify(anchor);
        const msg = `Anchor must not contain whitespace or control characters: ${sa}`;
        throw new Error(msg);
      }
      return true;
    }
    function anchorNames(root) {
      const anchors = /* @__PURE__ */ new Set();
      visit.visit(root, {
        Value(_key, node) {
          if (node.anchor)
            anchors.add(node.anchor);
        }
      });
      return anchors;
    }
    function findNewAnchor(prefix, exclude) {
      for (let i = 1; true; ++i) {
        const name = `${prefix}${i}`;
        if (!exclude.has(name))
          return name;
      }
    }
    function createNodeAnchors(doc, prefix) {
      const aliasObjects = [];
      const sourceObjects = /* @__PURE__ */ new Map();
      let prevAnchors = null;
      return {
        onAnchor: (source) => {
          aliasObjects.push(source);
          prevAnchors ?? (prevAnchors = anchorNames(doc));
          const anchor = findNewAnchor(prefix, prevAnchors);
          prevAnchors.add(anchor);
          return anchor;
        },
        /**
         * With circular references, the source node is only resolved after all
         * of its child nodes are. This is why anchors are set only after all of
         * the nodes have been created.
         */
        setAnchors: () => {
          for (const source of aliasObjects) {
            const ref = sourceObjects.get(source);
            if (typeof ref === "object" && ref.anchor && (identity.isScalar(ref.node) || identity.isCollection(ref.node))) {
              ref.node.anchor = ref.anchor;
            } else {
              const error2 = new Error("Failed to resolve repeated object (this should not happen)");
              error2.source = source;
              throw error2;
            }
          }
        },
        sourceObjects
      };
    }
    exports2.anchorIsValid = anchorIsValid;
    exports2.anchorNames = anchorNames;
    exports2.createNodeAnchors = createNodeAnchors;
    exports2.findNewAnchor = findNewAnchor;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/applyReviver.js
var require_applyReviver = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/applyReviver.js"(exports2) {
    "use strict";
    function applyReviver(reviver, obj, key, val) {
      if (val && typeof val === "object") {
        if (Array.isArray(val)) {
          for (let i = 0, len = val.length; i < len; ++i) {
            const v0 = val[i];
            const v1 = applyReviver(reviver, val, String(i), v0);
            if (v1 === void 0)
              delete val[i];
            else if (v1 !== v0)
              val[i] = v1;
          }
        } else if (val instanceof Map) {
          for (const k of Array.from(val.keys())) {
            const v0 = val.get(k);
            const v1 = applyReviver(reviver, val, k, v0);
            if (v1 === void 0)
              val.delete(k);
            else if (v1 !== v0)
              val.set(k, v1);
          }
        } else if (val instanceof Set) {
          for (const v0 of Array.from(val)) {
            const v1 = applyReviver(reviver, val, v0, v0);
            if (v1 === void 0)
              val.delete(v0);
            else if (v1 !== v0) {
              val.delete(v0);
              val.add(v1);
            }
          }
        } else {
          for (const [k, v0] of Object.entries(val)) {
            const v1 = applyReviver(reviver, val, k, v0);
            if (v1 === void 0)
              delete val[k];
            else if (v1 !== v0)
              val[k] = v1;
          }
        }
      }
      return reviver.call(obj, key, val);
    }
    exports2.applyReviver = applyReviver;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/toJS.js
var require_toJS = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/toJS.js"(exports2) {
    "use strict";
    var identity = require_identity();
    function toJS(value, arg, ctx) {
      if (Array.isArray(value))
        return value.map((v, i) => toJS(v, String(i), ctx));
      if (value && typeof value.toJSON === "function") {
        if (!ctx || !identity.hasAnchor(value))
          return value.toJSON(arg, ctx);
        const data = { aliasCount: 0, count: 1, res: void 0 };
        ctx.anchors.set(value, data);
        ctx.onCreate = (res2) => {
          data.res = res2;
          delete ctx.onCreate;
        };
        const res = value.toJSON(arg, ctx);
        if (ctx.onCreate)
          ctx.onCreate(res);
        return res;
      }
      if (typeof value === "bigint" && !ctx?.keep)
        return Number(value);
      return value;
    }
    exports2.toJS = toJS;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Node.js
var require_Node = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Node.js"(exports2) {
    "use strict";
    var applyReviver = require_applyReviver();
    var identity = require_identity();
    var toJS = require_toJS();
    var NodeBase = class {
      constructor(type) {
        Object.defineProperty(this, identity.NODE_TYPE, { value: type });
      }
      /** Create a copy of this node.  */
      clone() {
        const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /** A plain JavaScript representation of this node. */
      toJS(doc, { mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
        if (!identity.isDocument(doc))
          throw new TypeError("A document argument is required");
        const ctx = {
          anchors: /* @__PURE__ */ new Map(),
          doc,
          keep: true,
          mapAsMap: mapAsMap === true,
          mapKeyWarned: false,
          maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
        };
        const res = toJS.toJS(this, "", ctx);
        if (typeof onAnchor === "function")
          for (const { count, res: res2 } of ctx.anchors.values())
            onAnchor(res2, count);
        return typeof reviver === "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
      }
    };
    exports2.NodeBase = NodeBase;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Alias.js
var require_Alias = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Alias.js"(exports2) {
    "use strict";
    var anchors = require_anchors();
    var visit = require_visit();
    var identity = require_identity();
    var Node = require_Node();
    var toJS = require_toJS();
    var Alias = class extends Node.NodeBase {
      constructor(source) {
        super(identity.ALIAS);
        this.source = source;
        Object.defineProperty(this, "tag", {
          set() {
            throw new Error("Alias nodes cannot have tags");
          }
        });
      }
      /**
       * Resolve the value of this alias within `doc`, finding the last
       * instance of the `source` anchor before this node.
       */
      resolve(doc, ctx) {
        if (ctx?.maxAliasCount === 0)
          throw new ReferenceError("Alias resolution is disabled");
        let nodes;
        if (ctx?.aliasResolveCache) {
          nodes = ctx.aliasResolveCache;
        } else {
          nodes = [];
          visit.visit(doc, {
            Node: (_key, node) => {
              if (identity.isAlias(node) || identity.hasAnchor(node))
                nodes.push(node);
            }
          });
          if (ctx)
            ctx.aliasResolveCache = nodes;
        }
        let found = void 0;
        for (const node of nodes) {
          if (node === this)
            break;
          if (node.anchor === this.source)
            found = node;
        }
        if (found && ctx) {
          const { anchors: anchors2, doc: doc2, maxAliasCount } = ctx;
          let data = anchors2.get(found);
          if (!data) {
            toJS.toJS(found, null, ctx);
            data = anchors2.get(found);
          }
          if (data?.res === void 0) {
            const msg = "This should not happen: Alias anchor was not resolved?";
            throw new ReferenceError(msg);
          }
          if (maxAliasCount >= 0) {
            data.count += 1;
            if (data.aliasCount === 0)
              data.aliasCount = getAliasCount(doc2, found, anchors2);
            if (data.count * data.aliasCount > maxAliasCount) {
              const msg = "Excessive alias count indicates a resource exhaustion attack";
              throw new ReferenceError(msg);
            }
          }
        }
        return found;
      }
      toJSON(_arg, ctx) {
        if (!ctx)
          return { source: this.source };
        const source = this.resolve(ctx.doc, ctx);
        if (!source) {
          const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
          throw new ReferenceError(msg);
        }
        return ctx.anchors.get(source).res;
      }
      toString(ctx, _onComment, _onChompKeep) {
        const src = `*${this.source}`;
        if (ctx) {
          anchors.anchorIsValid(this.source);
          if (ctx.options.verifyAliasOrder && !ctx.anchors.has(this.source)) {
            const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
            throw new Error(msg);
          }
          if (ctx.implicitKey)
            return `${src} `;
        }
        return src;
      }
    };
    function getAliasCount(doc, node, anchors2) {
      if (identity.isAlias(node)) {
        const source = node.resolve(doc);
        const anchor = anchors2 && source && anchors2.get(source);
        return anchor ? anchor.count * anchor.aliasCount : 0;
      } else if (identity.isCollection(node)) {
        let count = 0;
        for (const item of node.items) {
          const c = getAliasCount(doc, item, anchors2);
          if (c > count)
            count = c;
        }
        return count;
      } else if (identity.isPair(node)) {
        const kc = getAliasCount(doc, node.key, anchors2);
        const vc = getAliasCount(doc, node.value, anchors2);
        return Math.max(kc, vc);
      }
      return 1;
    }
    exports2.Alias = Alias;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Scalar.js
var require_Scalar = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Scalar.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Node = require_Node();
    var toJS = require_toJS();
    var isScalarValue = (value) => !value || typeof value !== "function" && typeof value !== "object";
    var Scalar = class extends Node.NodeBase {
      constructor(value) {
        super(identity.SCALAR);
        this.value = value;
      }
      toJSON(arg, ctx) {
        return ctx?.keep ? this.value : toJS.toJS(this.value, arg, ctx);
      }
      toString() {
        return String(this.value);
      }
    };
    Scalar.BLOCK_FOLDED = "BLOCK_FOLDED";
    Scalar.BLOCK_LITERAL = "BLOCK_LITERAL";
    Scalar.PLAIN = "PLAIN";
    Scalar.QUOTE_DOUBLE = "QUOTE_DOUBLE";
    Scalar.QUOTE_SINGLE = "QUOTE_SINGLE";
    exports2.Scalar = Scalar;
    exports2.isScalarValue = isScalarValue;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/createNode.js
var require_createNode = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/createNode.js"(exports2) {
    "use strict";
    var Alias = require_Alias();
    var identity = require_identity();
    var Scalar = require_Scalar();
    var defaultTagPrefix = "tag:yaml.org,2002:";
    function findTagObject(value, tagName, tags) {
      if (tagName) {
        const match = tags.filter((t) => t.tag === tagName);
        const tagObj = match.find((t) => !t.format) ?? match[0];
        if (!tagObj)
          throw new Error(`Tag ${tagName} not found`);
        return tagObj;
      }
      return tags.find((t) => t.identify?.(value) && !t.format);
    }
    function createNode(value, tagName, ctx) {
      if (identity.isDocument(value))
        value = value.contents;
      if (identity.isNode(value))
        return value;
      if (identity.isPair(value)) {
        const map = ctx.schema[identity.MAP].createNode?.(ctx.schema, null, ctx);
        map.items.push(value);
        return map;
      }
      if (value instanceof String || value instanceof Number || value instanceof Boolean || typeof BigInt !== "undefined" && value instanceof BigInt) {
        value = value.valueOf();
      }
      const { aliasDuplicateObjects, onAnchor, onTagObj, schema, sourceObjects } = ctx;
      let ref = void 0;
      if (aliasDuplicateObjects && value && typeof value === "object") {
        ref = sourceObjects.get(value);
        if (ref) {
          ref.anchor ?? (ref.anchor = onAnchor(value));
          return new Alias.Alias(ref.anchor);
        } else {
          ref = { anchor: null, node: null };
          sourceObjects.set(value, ref);
        }
      }
      if (tagName?.startsWith("!!"))
        tagName = defaultTagPrefix + tagName.slice(2);
      let tagObj = findTagObject(value, tagName, schema.tags);
      if (!tagObj) {
        if (value && typeof value.toJSON === "function") {
          value = value.toJSON();
        }
        if (!value || typeof value !== "object") {
          const node2 = new Scalar.Scalar(value);
          if (ref)
            ref.node = node2;
          return node2;
        }
        tagObj = value instanceof Map ? schema[identity.MAP] : Symbol.iterator in Object(value) ? schema[identity.SEQ] : schema[identity.MAP];
      }
      if (onTagObj) {
        onTagObj(tagObj);
        delete ctx.onTagObj;
      }
      const node = tagObj?.createNode ? tagObj.createNode(ctx.schema, value, ctx) : typeof tagObj?.nodeClass?.from === "function" ? tagObj.nodeClass.from(ctx.schema, value, ctx) : new Scalar.Scalar(value);
      if (tagName)
        node.tag = tagName;
      else if (!tagObj.default)
        node.tag = tagObj.tag;
      if (ref)
        ref.node = node;
      return node;
    }
    exports2.createNode = createNode;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Collection.js
var require_Collection = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Collection.js"(exports2) {
    "use strict";
    var createNode = require_createNode();
    var identity = require_identity();
    var Node = require_Node();
    function collectionFromPath(schema, path, value) {
      let v = value;
      for (let i = path.length - 1; i >= 0; --i) {
        const k = path[i];
        if (typeof k === "number" && Number.isInteger(k) && k >= 0) {
          const a = [];
          a[k] = v;
          v = a;
        } else {
          v = /* @__PURE__ */ new Map([[k, v]]);
        }
      }
      return createNode.createNode(v, void 0, {
        aliasDuplicateObjects: false,
        keepUndefined: false,
        onAnchor: () => {
          throw new Error("This should not happen, please report a bug.");
        },
        schema,
        sourceObjects: /* @__PURE__ */ new Map()
      });
    }
    var isEmptyPath = (path) => path == null || typeof path === "object" && !!path[Symbol.iterator]().next().done;
    var Collection = class extends Node.NodeBase {
      constructor(type, schema) {
        super(type);
        Object.defineProperty(this, "schema", {
          value: schema,
          configurable: true,
          enumerable: false,
          writable: true
        });
      }
      /**
       * Create a copy of this collection.
       *
       * @param schema - If defined, overwrites the original's schema
       */
      clone(schema) {
        const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
        if (schema)
          copy.schema = schema;
        copy.items = copy.items.map((it) => identity.isNode(it) || identity.isPair(it) ? it.clone(schema) : it);
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /**
       * Adds a value to the collection. For `!!map` and `!!omap` the value must
       * be a Pair instance or a `{ key, value }` object, which may not have a key
       * that already exists in the map.
       */
      addIn(path, value) {
        if (isEmptyPath(path))
          this.add(value);
        else {
          const [key, ...rest] = path;
          const node = this.get(key, true);
          if (identity.isCollection(node))
            node.addIn(rest, value);
          else if (node === void 0 && this.schema)
            this.set(key, collectionFromPath(this.schema, rest, value));
          else
            throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
        }
      }
      /**
       * Removes a value from the collection.
       * @returns `true` if the item was found and removed.
       */
      deleteIn(path) {
        const [key, ...rest] = path;
        if (rest.length === 0)
          return this.delete(key);
        const node = this.get(key, true);
        if (identity.isCollection(node))
          return node.deleteIn(rest);
        else
          throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
      }
      /**
       * Returns item at `key`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      getIn(path, keepScalar) {
        const [key, ...rest] = path;
        const node = this.get(key, true);
        if (rest.length === 0)
          return !keepScalar && identity.isScalar(node) ? node.value : node;
        else
          return identity.isCollection(node) ? node.getIn(rest, keepScalar) : void 0;
      }
      hasAllNullValues(allowScalar) {
        return this.items.every((node) => {
          if (!identity.isPair(node))
            return false;
          const n = node.value;
          return n == null || allowScalar && identity.isScalar(n) && n.value == null && !n.commentBefore && !n.comment && !n.tag;
        });
      }
      /**
       * Checks if the collection includes a value with the key `key`.
       */
      hasIn(path) {
        const [key, ...rest] = path;
        if (rest.length === 0)
          return this.has(key);
        const node = this.get(key, true);
        return identity.isCollection(node) ? node.hasIn(rest) : false;
      }
      /**
       * Sets a value in this collection. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      setIn(path, value) {
        const [key, ...rest] = path;
        if (rest.length === 0) {
          this.set(key, value);
        } else {
          const node = this.get(key, true);
          if (identity.isCollection(node))
            node.setIn(rest, value);
          else if (node === void 0 && this.schema)
            this.set(key, collectionFromPath(this.schema, rest, value));
          else
            throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
        }
      }
    };
    exports2.Collection = Collection;
    exports2.collectionFromPath = collectionFromPath;
    exports2.isEmptyPath = isEmptyPath;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyComment.js
var require_stringifyComment = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyComment.js"(exports2) {
    "use strict";
    var stringifyComment = (str) => str.replace(/^(?!$)(?: $)?/gm, "#");
    function indentComment(comment, indent) {
      if (/^\n+$/.test(comment))
        return comment.substring(1);
      return indent ? comment.replace(/^(?! *$)/gm, indent) : comment;
    }
    var lineComment = (str, indent, comment) => str.endsWith("\n") ? indentComment(comment, indent) : comment.includes("\n") ? "\n" + indentComment(comment, indent) : (str.endsWith(" ") ? "" : " ") + comment;
    exports2.indentComment = indentComment;
    exports2.lineComment = lineComment;
    exports2.stringifyComment = stringifyComment;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/foldFlowLines.js
var require_foldFlowLines = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/foldFlowLines.js"(exports2) {
    "use strict";
    var FOLD_FLOW = "flow";
    var FOLD_BLOCK = "block";
    var FOLD_QUOTED = "quoted";
    function foldFlowLines(text2, indent, mode = "flow", { indentAtStart, lineWidth = 80, minContentWidth = 20, onFold, onOverflow } = {}) {
      if (!lineWidth || lineWidth < 0)
        return text2;
      if (lineWidth < minContentWidth)
        minContentWidth = 0;
      const endStep = Math.max(1 + minContentWidth, 1 + lineWidth - indent.length);
      if (text2.length <= endStep)
        return text2;
      const folds = [];
      const escapedFolds = {};
      let end = lineWidth - indent.length;
      if (typeof indentAtStart === "number") {
        if (indentAtStart > lineWidth - Math.max(2, minContentWidth))
          folds.push(0);
        else
          end = lineWidth - indentAtStart;
      }
      let split = void 0;
      let prev = void 0;
      let overflow = false;
      let i = -1;
      let escStart = -1;
      let escEnd = -1;
      if (mode === FOLD_BLOCK) {
        i = consumeMoreIndentedLines(text2, i, indent.length);
        if (i !== -1)
          end = i + endStep;
      }
      for (let ch; ch = text2[i += 1]; ) {
        if (mode === FOLD_QUOTED && ch === "\\") {
          escStart = i;
          switch (text2[i + 1]) {
            case "x":
              i += 3;
              break;
            case "u":
              i += 5;
              break;
            case "U":
              i += 9;
              break;
            default:
              i += 1;
          }
          escEnd = i;
        }
        if (ch === "\n") {
          if (mode === FOLD_BLOCK)
            i = consumeMoreIndentedLines(text2, i, indent.length);
          end = i + indent.length + endStep;
          split = void 0;
        } else {
          if (ch === " " && prev && prev !== " " && prev !== "\n" && prev !== "	") {
            const next = text2[i + 1];
            if (next && next !== " " && next !== "\n" && next !== "	")
              split = i;
          }
          if (i >= end) {
            if (split) {
              folds.push(split);
              end = split + endStep;
              split = void 0;
            } else if (mode === FOLD_QUOTED) {
              while (prev === " " || prev === "	") {
                prev = ch;
                ch = text2[i += 1];
                overflow = true;
              }
              const j = i > escEnd + 1 ? i - 2 : escStart - 1;
              if (escapedFolds[j])
                return text2;
              folds.push(j);
              escapedFolds[j] = true;
              end = j + endStep;
              split = void 0;
            } else {
              overflow = true;
            }
          }
        }
        prev = ch;
      }
      if (overflow && onOverflow)
        onOverflow();
      if (folds.length === 0)
        return text2;
      if (onFold)
        onFold();
      let res = text2.slice(0, folds[0]);
      for (let i2 = 0; i2 < folds.length; ++i2) {
        const fold = folds[i2];
        const end2 = folds[i2 + 1] || text2.length;
        if (fold === 0)
          res = `
${indent}${text2.slice(0, end2)}`;
        else {
          if (mode === FOLD_QUOTED && escapedFolds[fold])
            res += `${text2[fold]}\\`;
          res += `
${indent}${text2.slice(fold + 1, end2)}`;
        }
      }
      return res;
    }
    function consumeMoreIndentedLines(text2, i, indent) {
      let end = i;
      let start = i + 1;
      let ch = text2[start];
      while (ch === " " || ch === "	") {
        if (i < start + indent) {
          ch = text2[++i];
        } else {
          do {
            ch = text2[++i];
          } while (ch && ch !== "\n");
          end = i;
          start = i + 1;
          ch = text2[start];
        }
      }
      return end;
    }
    exports2.FOLD_BLOCK = FOLD_BLOCK;
    exports2.FOLD_FLOW = FOLD_FLOW;
    exports2.FOLD_QUOTED = FOLD_QUOTED;
    exports2.foldFlowLines = foldFlowLines;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyString.js
var require_stringifyString = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyString.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var foldFlowLines = require_foldFlowLines();
    var getFoldOptions = (ctx, isBlock) => ({
      indentAtStart: isBlock ? ctx.indent.length : ctx.indentAtStart,
      lineWidth: ctx.options.lineWidth,
      minContentWidth: ctx.options.minContentWidth
    });
    var containsDocumentMarker = (str) => /^(%|---|\.\.\.)/m.test(str);
    function lineLengthOverLimit(str, lineWidth, indentLength) {
      if (!lineWidth || lineWidth < 0)
        return false;
      const limit = lineWidth - indentLength;
      const strLen = str.length;
      if (strLen <= limit)
        return false;
      for (let i = 0, start = 0; i < strLen; ++i) {
        if (str[i] === "\n") {
          if (i - start > limit)
            return true;
          start = i + 1;
          if (strLen - start <= limit)
            return false;
        }
      }
      return true;
    }
    function doubleQuotedString(value, ctx) {
      const json = JSON.stringify(value);
      if (ctx.options.doubleQuotedAsJSON)
        return json;
      const { implicitKey } = ctx;
      const minMultiLineLength = ctx.options.doubleQuotedMinMultiLineLength;
      const indent = ctx.indent || (containsDocumentMarker(value) ? "  " : "");
      let str = "";
      let start = 0;
      for (let i = 0, ch = json[i]; ch; ch = json[++i]) {
        if (ch === " " && json[i + 1] === "\\" && json[i + 2] === "n") {
          str += json.slice(start, i) + "\\ ";
          i += 1;
          start = i;
          ch = "\\";
        }
        if (ch === "\\")
          switch (json[i + 1]) {
            case "u":
              {
                str += json.slice(start, i);
                const code = json.substr(i + 2, 4);
                switch (code) {
                  case "0000":
                    str += "\\0";
                    break;
                  case "0007":
                    str += "\\a";
                    break;
                  case "000b":
                    str += "\\v";
                    break;
                  case "001b":
                    str += "\\e";
                    break;
                  case "0085":
                    str += "\\N";
                    break;
                  case "00a0":
                    str += "\\_";
                    break;
                  case "2028":
                    str += "\\L";
                    break;
                  case "2029":
                    str += "\\P";
                    break;
                  default:
                    if (code.substr(0, 2) === "00")
                      str += "\\x" + code.substr(2);
                    else
                      str += json.substr(i, 6);
                }
                i += 5;
                start = i + 1;
              }
              break;
            case "n":
              if (implicitKey || json[i + 2] === '"' || json.length < minMultiLineLength) {
                i += 1;
              } else {
                str += json.slice(start, i) + "\n\n";
                while (json[i + 2] === "\\" && json[i + 3] === "n" && json[i + 4] !== '"') {
                  str += "\n";
                  i += 2;
                }
                str += indent;
                if (json[i + 2] === " ")
                  str += "\\";
                i += 1;
                start = i + 1;
              }
              break;
            default:
              i += 1;
          }
      }
      str = start ? str + json.slice(start) : json;
      return implicitKey ? str : foldFlowLines.foldFlowLines(str, indent, foldFlowLines.FOLD_QUOTED, getFoldOptions(ctx, false));
    }
    function singleQuotedString(value, ctx) {
      if (ctx.options.singleQuote === false || ctx.implicitKey && value.includes("\n") || /[ \t]\n|\n[ \t]/.test(value))
        return doubleQuotedString(value, ctx);
      const indent = ctx.indent || (containsDocumentMarker(value) ? "  " : "");
      const res = "'" + value.replace(/'/g, "''").replace(/\n+/g, `$&
${indent}`) + "'";
      return ctx.implicitKey ? res : foldFlowLines.foldFlowLines(res, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx, false));
    }
    function quotedString(value, ctx) {
      const { singleQuote } = ctx.options;
      let qs;
      if (singleQuote === false)
        qs = doubleQuotedString;
      else {
        const hasDouble = value.includes('"');
        const hasSingle = value.includes("'");
        if (hasDouble && !hasSingle)
          qs = singleQuotedString;
        else if (hasSingle && !hasDouble)
          qs = doubleQuotedString;
        else
          qs = singleQuote ? singleQuotedString : doubleQuotedString;
      }
      return qs(value, ctx);
    }
    var blockEndNewlines;
    try {
      blockEndNewlines = new RegExp("(^|(?<!\n))\n+(?!\n|$)", "g");
    } catch {
      blockEndNewlines = /\n+(?!\n|$)/g;
    }
    function blockString({ comment, type, value }, ctx, onComment, onChompKeep) {
      const { blockQuote, commentString, lineWidth } = ctx.options;
      if (!blockQuote || /\n[\t ]+$/.test(value)) {
        return quotedString(value, ctx);
      }
      const indent = ctx.indent || (ctx.forceBlockIndent || containsDocumentMarker(value) ? "  " : "");
      const literal = blockQuote === "literal" ? true : blockQuote === "folded" || type === Scalar.Scalar.BLOCK_FOLDED ? false : type === Scalar.Scalar.BLOCK_LITERAL ? true : !lineLengthOverLimit(value, lineWidth, indent.length);
      if (!value)
        return literal ? "|\n" : ">\n";
      let chomp;
      let endStart;
      for (endStart = value.length; endStart > 0; --endStart) {
        const ch = value[endStart - 1];
        if (ch !== "\n" && ch !== "	" && ch !== " ")
          break;
      }
      let end = value.substring(endStart);
      const endNlPos = end.indexOf("\n");
      if (endNlPos === -1) {
        chomp = "-";
      } else if (value === end || endNlPos !== end.length - 1) {
        chomp = "+";
        if (onChompKeep)
          onChompKeep();
      } else {
        chomp = "";
      }
      if (end) {
        value = value.slice(0, -end.length);
        if (end[end.length - 1] === "\n")
          end = end.slice(0, -1);
        end = end.replace(blockEndNewlines, `$&${indent}`);
      }
      let startWithSpace = false;
      let startEnd;
      let startNlPos = -1;
      for (startEnd = 0; startEnd < value.length; ++startEnd) {
        const ch = value[startEnd];
        if (ch === " ")
          startWithSpace = true;
        else if (ch === "\n")
          startNlPos = startEnd;
        else
          break;
      }
      let start = value.substring(0, startNlPos < startEnd ? startNlPos + 1 : startEnd);
      if (start) {
        value = value.substring(start.length);
        start = start.replace(/\n+/g, `$&${indent}`);
      }
      const indentSize = indent ? "2" : "1";
      let header = (startWithSpace ? indentSize : "") + chomp;
      if (comment) {
        header += " " + commentString(comment.replace(/ ?[\r\n]+/g, " "));
        if (onComment)
          onComment();
      }
      if (!literal) {
        const foldedValue = value.replace(/\n+/g, "\n$&").replace(/(?:^|\n)([\t ].*)(?:([\n\t ]*)\n(?![\n\t ]))?/g, "$1$2").replace(/\n+/g, `$&${indent}`);
        let literalFallback = false;
        const foldOptions = getFoldOptions(ctx, true);
        if (blockQuote !== "folded" && type !== Scalar.Scalar.BLOCK_FOLDED) {
          foldOptions.onOverflow = () => {
            literalFallback = true;
          };
        }
        const body = foldFlowLines.foldFlowLines(`${start}${foldedValue}${end}`, indent, foldFlowLines.FOLD_BLOCK, foldOptions);
        if (!literalFallback)
          return `>${header}
${indent}${body}`;
      }
      value = value.replace(/\n+/g, `$&${indent}`);
      return `|${header}
${indent}${start}${value}${end}`;
    }
    function plainString(item, ctx, onComment, onChompKeep) {
      const { type, value } = item;
      const { actualString, implicitKey, indent, indentStep, inFlow } = ctx;
      if (implicitKey && value.includes("\n") || inFlow && /[[\]{},]/.test(value)) {
        return quotedString(value, ctx);
      }
      if (/^[\n\t ,[\]{}#&*!|>'"%@`]|^[?-]$|^[?-][ \t]|[\n:][ \t]|[ \t]\n|[\n\t ]#|[\n\t :]$/.test(value)) {
        return implicitKey || inFlow || !value.includes("\n") ? quotedString(value, ctx) : blockString(item, ctx, onComment, onChompKeep);
      }
      if (!implicitKey && !inFlow && type !== Scalar.Scalar.PLAIN && value.includes("\n")) {
        return blockString(item, ctx, onComment, onChompKeep);
      }
      if (containsDocumentMarker(value)) {
        if (indent === "") {
          ctx.forceBlockIndent = true;
          return blockString(item, ctx, onComment, onChompKeep);
        } else if (implicitKey && indent === indentStep) {
          return quotedString(value, ctx);
        }
      }
      const str = value.replace(/\n+/g, `$&
${indent}`);
      if (actualString) {
        const test = (tag) => tag.default && tag.tag !== "tag:yaml.org,2002:str" && tag.test?.test(str);
        const { compat, tags } = ctx.doc.schema;
        if (tags.some(test) || compat?.some(test))
          return quotedString(value, ctx);
      }
      return implicitKey ? str : foldFlowLines.foldFlowLines(str, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx, false));
    }
    function stringifyString(item, ctx, onComment, onChompKeep) {
      const { implicitKey, inFlow } = ctx;
      const ss = typeof item.value === "string" ? item : Object.assign({}, item, { value: String(item.value) });
      let { type } = item;
      if (type !== Scalar.Scalar.QUOTE_DOUBLE) {
        if (/[\x00-\x08\x0b-\x1f\x7f-\x9f\u{D800}-\u{DFFF}]/u.test(ss.value))
          type = Scalar.Scalar.QUOTE_DOUBLE;
      }
      const _stringify = (_type) => {
        switch (_type) {
          case Scalar.Scalar.BLOCK_FOLDED:
          case Scalar.Scalar.BLOCK_LITERAL:
            return implicitKey || inFlow ? quotedString(ss.value, ctx) : blockString(ss, ctx, onComment, onChompKeep);
          case Scalar.Scalar.QUOTE_DOUBLE:
            return doubleQuotedString(ss.value, ctx);
          case Scalar.Scalar.QUOTE_SINGLE:
            return singleQuotedString(ss.value, ctx);
          case Scalar.Scalar.PLAIN:
            return plainString(ss, ctx, onComment, onChompKeep);
          default:
            return null;
        }
      };
      let res = _stringify(type);
      if (res === null) {
        const { defaultKeyType, defaultStringType } = ctx.options;
        const t = implicitKey && defaultKeyType || defaultStringType;
        res = _stringify(t);
        if (res === null)
          throw new Error(`Unsupported default string type ${t}`);
      }
      return res;
    }
    exports2.stringifyString = stringifyString;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringify.js
var require_stringify = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringify.js"(exports2) {
    "use strict";
    var anchors = require_anchors();
    var identity = require_identity();
    var stringifyComment = require_stringifyComment();
    var stringifyString = require_stringifyString();
    function createStringifyContext(doc, options) {
      const opt = Object.assign({
        blockQuote: true,
        commentString: stringifyComment.stringifyComment,
        defaultKeyType: null,
        defaultStringType: "PLAIN",
        directives: null,
        doubleQuotedAsJSON: false,
        doubleQuotedMinMultiLineLength: 40,
        falseStr: "false",
        flowCollectionPadding: true,
        indentSeq: true,
        lineWidth: 80,
        minContentWidth: 20,
        nullStr: "null",
        simpleKeys: false,
        singleQuote: null,
        trailingComma: false,
        trueStr: "true",
        verifyAliasOrder: true
      }, doc.schema.toStringOptions, options);
      let inFlow;
      switch (opt.collectionStyle) {
        case "block":
          inFlow = false;
          break;
        case "flow":
          inFlow = true;
          break;
        default:
          inFlow = null;
      }
      return {
        anchors: /* @__PURE__ */ new Set(),
        doc,
        flowCollectionPadding: opt.flowCollectionPadding ? " " : "",
        indent: "",
        indentStep: typeof opt.indent === "number" ? " ".repeat(opt.indent) : "  ",
        inFlow,
        options: opt
      };
    }
    function getTagObject(tags, item) {
      if (item.tag) {
        const match = tags.filter((t) => t.tag === item.tag);
        if (match.length > 0)
          return match.find((t) => t.format === item.format) ?? match[0];
      }
      let tagObj = void 0;
      let obj;
      if (identity.isScalar(item)) {
        obj = item.value;
        let match = tags.filter((t) => t.identify?.(obj));
        if (match.length > 1) {
          const testMatch = match.filter((t) => t.test);
          if (testMatch.length > 0)
            match = testMatch;
        }
        tagObj = match.find((t) => t.format === item.format) ?? match.find((t) => !t.format);
      } else {
        obj = item;
        tagObj = tags.find((t) => t.nodeClass && obj instanceof t.nodeClass);
      }
      if (!tagObj) {
        const name = obj?.constructor?.name ?? (obj === null ? "null" : typeof obj);
        throw new Error(`Tag not resolved for ${name} value`);
      }
      return tagObj;
    }
    function stringifyProps(node, tagObj, { anchors: anchors$1, doc }) {
      if (!doc.directives)
        return "";
      const props = [];
      const anchor = (identity.isScalar(node) || identity.isCollection(node)) && node.anchor;
      if (anchor && anchors.anchorIsValid(anchor)) {
        anchors$1.add(anchor);
        props.push(`&${anchor}`);
      }
      const tag = node.tag ?? (tagObj.default ? null : tagObj.tag);
      if (tag)
        props.push(doc.directives.tagString(tag));
      return props.join(" ");
    }
    function stringify(item, ctx, onComment, onChompKeep) {
      if (identity.isPair(item))
        return item.toString(ctx, onComment, onChompKeep);
      if (identity.isAlias(item)) {
        if (ctx.doc.directives)
          return item.toString(ctx);
        if (ctx.resolvedAliases?.has(item)) {
          throw new TypeError(`Cannot stringify circular structure without alias nodes`);
        } else {
          if (ctx.resolvedAliases)
            ctx.resolvedAliases.add(item);
          else
            ctx.resolvedAliases = /* @__PURE__ */ new Set([item]);
          item = item.resolve(ctx.doc);
        }
      }
      let tagObj = void 0;
      const node = identity.isNode(item) ? item : ctx.doc.createNode(item, { onTagObj: (o) => tagObj = o });
      tagObj ?? (tagObj = getTagObject(ctx.doc.schema.tags, node));
      const props = stringifyProps(node, tagObj, ctx);
      if (props.length > 0)
        ctx.indentAtStart = (ctx.indentAtStart ?? 0) + props.length + 1;
      const str = typeof tagObj.stringify === "function" ? tagObj.stringify(node, ctx, onComment, onChompKeep) : identity.isScalar(node) ? stringifyString.stringifyString(node, ctx, onComment, onChompKeep) : node.toString(ctx, onComment, onChompKeep);
      if (!props)
        return str;
      return identity.isScalar(node) || str[0] === "{" || str[0] === "[" ? `${props} ${str}` : `${props}
${ctx.indent}${str}`;
    }
    exports2.createStringifyContext = createStringifyContext;
    exports2.stringify = stringify;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyPair.js
var require_stringifyPair = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyPair.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyPair({ key, value }, ctx, onComment, onChompKeep) {
      const { allNullValues, doc, indent, indentStep, options: { commentString, indentSeq, simpleKeys } } = ctx;
      let keyComment = identity.isNode(key) && key.comment || null;
      if (simpleKeys) {
        if (keyComment) {
          throw new Error("With simple keys, key nodes cannot have comments");
        }
        if (identity.isCollection(key) || !identity.isNode(key) && typeof key === "object") {
          const msg = "With simple keys, collection cannot be used as a key value";
          throw new Error(msg);
        }
      }
      let explicitKey = !simpleKeys && (!key || keyComment && value == null && !ctx.inFlow || identity.isCollection(key) || (identity.isScalar(key) ? key.type === Scalar.Scalar.BLOCK_FOLDED || key.type === Scalar.Scalar.BLOCK_LITERAL : typeof key === "object"));
      ctx = Object.assign({}, ctx, {
        allNullValues: false,
        implicitKey: !explicitKey && (simpleKeys || !allNullValues),
        indent: indent + indentStep
      });
      let keyCommentDone = false;
      let chompKeep = false;
      let str = stringify.stringify(key, ctx, () => keyCommentDone = true, () => chompKeep = true);
      if (!explicitKey && !ctx.inFlow && str.length > 1024) {
        if (simpleKeys)
          throw new Error("With simple keys, single line scalar must not span more than 1024 characters");
        explicitKey = true;
      }
      if (ctx.inFlow) {
        if (allNullValues || value == null) {
          if (keyCommentDone && onComment)
            onComment();
          return str === "" ? "?" : explicitKey ? `? ${str}` : str;
        }
      } else if (allNullValues && !simpleKeys || value == null && explicitKey) {
        str = `? ${str}`;
        if (keyComment && !keyCommentDone) {
          str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
        } else if (chompKeep && onChompKeep)
          onChompKeep();
        return str;
      }
      if (keyCommentDone)
        keyComment = null;
      if (explicitKey) {
        if (keyComment)
          str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
        str = `? ${str}
${indent}:`;
      } else {
        str = `${str}:`;
        if (keyComment)
          str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
      }
      let vsb, vcb, valueComment;
      if (identity.isNode(value)) {
        vsb = !!value.spaceBefore;
        vcb = value.commentBefore;
        valueComment = value.comment;
      } else {
        vsb = false;
        vcb = null;
        valueComment = null;
        if (value && typeof value === "object")
          value = doc.createNode(value);
      }
      ctx.implicitKey = false;
      if (!explicitKey && !keyComment && identity.isScalar(value))
        ctx.indentAtStart = str.length + 1;
      chompKeep = false;
      if (!indentSeq && indentStep.length >= 2 && !ctx.inFlow && !explicitKey && identity.isSeq(value) && !value.flow && !value.tag && !value.anchor) {
        ctx.indent = ctx.indent.substring(2);
      }
      let valueCommentDone = false;
      const valueStr = stringify.stringify(value, ctx, () => valueCommentDone = true, () => chompKeep = true);
      let ws = " ";
      if (keyComment || vsb || vcb) {
        ws = vsb ? "\n" : "";
        if (vcb) {
          const cs = commentString(vcb);
          ws += `
${stringifyComment.indentComment(cs, ctx.indent)}`;
        }
        if (valueStr === "" && !ctx.inFlow) {
          if (ws === "\n" && valueComment)
            ws = "\n\n";
        } else {
          ws += `
${ctx.indent}`;
        }
      } else if (!explicitKey && identity.isCollection(value)) {
        const vs0 = valueStr[0];
        const nl0 = valueStr.indexOf("\n");
        const hasNewline = nl0 !== -1;
        const flow = ctx.inFlow ?? value.flow ?? value.items.length === 0;
        if (hasNewline || !flow) {
          let hasPropsLine = false;
          if (hasNewline && (vs0 === "&" || vs0 === "!")) {
            let sp0 = valueStr.indexOf(" ");
            if (vs0 === "&" && sp0 !== -1 && sp0 < nl0 && valueStr[sp0 + 1] === "!") {
              sp0 = valueStr.indexOf(" ", sp0 + 1);
            }
            if (sp0 === -1 || nl0 < sp0)
              hasPropsLine = true;
          }
          if (!hasPropsLine)
            ws = `
${ctx.indent}`;
        }
      } else if (valueStr === "" || valueStr[0] === "\n") {
        ws = "";
      }
      str += ws + valueStr;
      if (ctx.inFlow) {
        if (valueCommentDone && onComment)
          onComment();
      } else if (valueComment && !valueCommentDone) {
        str += stringifyComment.lineComment(str, ctx.indent, commentString(valueComment));
      } else if (chompKeep && onChompKeep) {
        onChompKeep();
      }
      return str;
    }
    exports2.stringifyPair = stringifyPair;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/log.js
var require_log = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/log.js"(exports2) {
    "use strict";
    var node_process = require("process");
    function debug(logLevel, ...messages) {
      if (logLevel === "debug")
        console.log(...messages);
    }
    function warn(logLevel, warning) {
      if (logLevel === "debug" || logLevel === "warn") {
        if (typeof node_process.emitWarning === "function")
          node_process.emitWarning(warning);
        else
          console.warn(warning);
      }
    }
    exports2.debug = debug;
    exports2.warn = warn;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/merge.js
var require_merge = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/merge.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var MERGE_KEY = "<<";
    var merge = {
      identify: (value) => value === MERGE_KEY || typeof value === "symbol" && value.description === MERGE_KEY,
      default: "key",
      tag: "tag:yaml.org,2002:merge",
      test: /^<<$/,
      resolve: () => Object.assign(new Scalar.Scalar(Symbol(MERGE_KEY)), {
        addToJSMap: addMergeToJSMap
      }),
      stringify: () => MERGE_KEY
    };
    var isMergeKey = (ctx, key) => (merge.identify(key) || identity.isScalar(key) && (!key.type || key.type === Scalar.Scalar.PLAIN) && merge.identify(key.value)) && ctx?.doc.schema.tags.some((tag) => tag.tag === merge.tag && tag.default);
    function addMergeToJSMap(ctx, map, value) {
      const source = resolveAliasValue(ctx, value);
      if (identity.isSeq(source))
        for (const it of source.items)
          mergeValue(ctx, map, it);
      else if (Array.isArray(source))
        for (const it of source)
          mergeValue(ctx, map, it);
      else
        mergeValue(ctx, map, source);
    }
    function mergeValue(ctx, map, value) {
      const source = resolveAliasValue(ctx, value);
      if (!identity.isMap(source))
        throw new Error("Merge sources must be maps or map aliases");
      const srcMap = source.toJSON(null, ctx, Map);
      for (const [key, value2] of srcMap) {
        if (map instanceof Map) {
          if (!map.has(key))
            map.set(key, value2);
        } else if (map instanceof Set) {
          map.add(key);
        } else if (!Object.prototype.hasOwnProperty.call(map, key)) {
          Object.defineProperty(map, key, {
            value: value2,
            writable: true,
            enumerable: true,
            configurable: true
          });
        }
      }
      return map;
    }
    function resolveAliasValue(ctx, value) {
      return ctx && identity.isAlias(value) ? value.resolve(ctx.doc, ctx) : value;
    }
    exports2.addMergeToJSMap = addMergeToJSMap;
    exports2.isMergeKey = isMergeKey;
    exports2.merge = merge;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/addPairToJSMap.js
var require_addPairToJSMap = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/addPairToJSMap.js"(exports2) {
    "use strict";
    var log2 = require_log();
    var merge = require_merge();
    var stringify = require_stringify();
    var identity = require_identity();
    var toJS = require_toJS();
    function addPairToJSMap(ctx, map, { key, value }) {
      if (identity.isNode(key) && key.addToJSMap)
        key.addToJSMap(ctx, map, value);
      else if (merge.isMergeKey(ctx, key))
        merge.addMergeToJSMap(ctx, map, value);
      else {
        const jsKey = toJS.toJS(key, "", ctx);
        if (map instanceof Map) {
          map.set(jsKey, toJS.toJS(value, jsKey, ctx));
        } else if (map instanceof Set) {
          map.add(jsKey);
        } else {
          const stringKey = stringifyKey(key, jsKey, ctx);
          const jsValue = toJS.toJS(value, stringKey, ctx);
          if (stringKey in map)
            Object.defineProperty(map, stringKey, {
              value: jsValue,
              writable: true,
              enumerable: true,
              configurable: true
            });
          else
            map[stringKey] = jsValue;
        }
      }
      return map;
    }
    function stringifyKey(key, jsKey, ctx) {
      if (jsKey === null)
        return "";
      if (typeof jsKey !== "object")
        return String(jsKey);
      if (identity.isNode(key) && ctx?.doc) {
        const strCtx = stringify.createStringifyContext(ctx.doc, {});
        strCtx.anchors = /* @__PURE__ */ new Set();
        for (const node of ctx.anchors.keys())
          strCtx.anchors.add(node.anchor);
        strCtx.inFlow = true;
        strCtx.inStringifyKey = true;
        const strKey = key.toString(strCtx);
        if (!ctx.mapKeyWarned) {
          let jsonStr = JSON.stringify(strKey);
          if (jsonStr.length > 40)
            jsonStr = jsonStr.substring(0, 36) + '..."';
          log2.warn(ctx.doc.options.logLevel, `Keys with collection values will be stringified due to JS Object restrictions: ${jsonStr}. Set mapAsMap: true to use object keys.`);
          ctx.mapKeyWarned = true;
        }
        return strKey;
      }
      return JSON.stringify(jsKey);
    }
    exports2.addPairToJSMap = addPairToJSMap;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Pair.js
var require_Pair = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Pair.js"(exports2) {
    "use strict";
    var createNode = require_createNode();
    var stringifyPair = require_stringifyPair();
    var addPairToJSMap = require_addPairToJSMap();
    var identity = require_identity();
    function createPair(key, value, ctx) {
      const k = createNode.createNode(key, void 0, ctx);
      const v = createNode.createNode(value, void 0, ctx);
      return new Pair(k, v);
    }
    var Pair = class _Pair {
      constructor(key, value = null) {
        Object.defineProperty(this, identity.NODE_TYPE, { value: identity.PAIR });
        this.key = key;
        this.value = value;
      }
      clone(schema) {
        let { key, value } = this;
        if (identity.isNode(key))
          key = key.clone(schema);
        if (identity.isNode(value))
          value = value.clone(schema);
        return new _Pair(key, value);
      }
      toJSON(_, ctx) {
        const pair = ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
        return addPairToJSMap.addPairToJSMap(ctx, pair, this);
      }
      toString(ctx, onComment, onChompKeep) {
        return ctx?.doc ? stringifyPair.stringifyPair(this, ctx, onComment, onChompKeep) : JSON.stringify(this);
      }
    };
    exports2.Pair = Pair;
    exports2.createPair = createPair;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyCollection.js
var require_stringifyCollection = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyCollection.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyCollection(collection, ctx, options) {
      const flow = ctx.inFlow ?? collection.flow;
      const stringify2 = flow ? stringifyFlowCollection : stringifyBlockCollection;
      return stringify2(collection, ctx, options);
    }
    function stringifyBlockCollection({ comment, items }, ctx, { blockItemPrefix, flowChars, itemIndent, onChompKeep, onComment }) {
      const { indent, options: { commentString } } = ctx;
      const itemCtx = Object.assign({}, ctx, { indent: itemIndent, type: null });
      let chompKeep = false;
      const lines = [];
      for (let i = 0; i < items.length; ++i) {
        const item = items[i];
        let comment2 = null;
        if (identity.isNode(item)) {
          if (!chompKeep && item.spaceBefore)
            lines.push("");
          addCommentBefore(ctx, lines, item.commentBefore, chompKeep);
          if (item.comment)
            comment2 = item.comment;
        } else if (identity.isPair(item)) {
          const ik = identity.isNode(item.key) ? item.key : null;
          if (ik) {
            if (!chompKeep && ik.spaceBefore)
              lines.push("");
            addCommentBefore(ctx, lines, ik.commentBefore, chompKeep);
          }
        }
        chompKeep = false;
        let str2 = stringify.stringify(item, itemCtx, () => comment2 = null, () => chompKeep = true);
        if (comment2)
          str2 += stringifyComment.lineComment(str2, itemIndent, commentString(comment2));
        if (chompKeep && comment2)
          chompKeep = false;
        lines.push(blockItemPrefix + str2);
      }
      let str;
      if (lines.length === 0) {
        str = flowChars.start + flowChars.end;
      } else {
        str = lines[0];
        for (let i = 1; i < lines.length; ++i) {
          const line = lines[i];
          str += line ? `
${indent}${line}` : "\n";
        }
      }
      if (comment) {
        str += "\n" + stringifyComment.indentComment(commentString(comment), indent);
        if (onComment)
          onComment();
      } else if (chompKeep && onChompKeep)
        onChompKeep();
      return str;
    }
    function stringifyFlowCollection({ items }, ctx, { flowChars, itemIndent }) {
      const { indent, indentStep, flowCollectionPadding: fcPadding, options: { commentString } } = ctx;
      itemIndent += indentStep;
      const itemCtx = Object.assign({}, ctx, {
        indent: itemIndent,
        inFlow: true,
        type: null
      });
      let reqNewline = false;
      let linesAtValue = 0;
      const lines = [];
      for (let i = 0; i < items.length; ++i) {
        const item = items[i];
        let comment = null;
        if (identity.isNode(item)) {
          if (item.spaceBefore)
            lines.push("");
          addCommentBefore(ctx, lines, item.commentBefore, false);
          if (item.comment)
            comment = item.comment;
        } else if (identity.isPair(item)) {
          const ik = identity.isNode(item.key) ? item.key : null;
          if (ik) {
            if (ik.spaceBefore)
              lines.push("");
            addCommentBefore(ctx, lines, ik.commentBefore, false);
            if (ik.comment)
              reqNewline = true;
          }
          const iv = identity.isNode(item.value) ? item.value : null;
          if (iv) {
            if (iv.comment)
              comment = iv.comment;
            if (iv.commentBefore)
              reqNewline = true;
          } else if (item.value == null && ik?.comment) {
            comment = ik.comment;
          }
        }
        if (comment)
          reqNewline = true;
        let str = stringify.stringify(item, itemCtx, () => comment = null);
        reqNewline || (reqNewline = lines.length > linesAtValue || str.includes("\n"));
        if (i < items.length - 1) {
          str += ",";
        } else if (ctx.options.trailingComma) {
          if (ctx.options.lineWidth > 0) {
            reqNewline || (reqNewline = lines.reduce((sum, line) => sum + line.length + 2, 2) + (str.length + 2) > ctx.options.lineWidth);
          }
          if (reqNewline) {
            str += ",";
          }
        }
        if (comment)
          str += stringifyComment.lineComment(str, itemIndent, commentString(comment));
        lines.push(str);
        linesAtValue = lines.length;
      }
      const { start, end } = flowChars;
      if (lines.length === 0) {
        return start + end;
      } else {
        if (!reqNewline) {
          const len = lines.reduce((sum, line) => sum + line.length + 2, 2);
          reqNewline = ctx.options.lineWidth > 0 && len > ctx.options.lineWidth;
        }
        if (reqNewline) {
          let str = start;
          for (const line of lines)
            str += line ? `
${indentStep}${indent}${line}` : "\n";
          return `${str}
${indent}${end}`;
        } else {
          return `${start}${fcPadding}${lines.join(" ")}${fcPadding}${end}`;
        }
      }
    }
    function addCommentBefore({ indent, options: { commentString } }, lines, comment, chompKeep) {
      if (comment && chompKeep)
        comment = comment.replace(/^\n+/, "");
      if (comment) {
        const ic = stringifyComment.indentComment(commentString(comment), indent);
        lines.push(ic.trimStart());
      }
    }
    exports2.stringifyCollection = stringifyCollection;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/YAMLMap.js
var require_YAMLMap = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/YAMLMap.js"(exports2) {
    "use strict";
    var stringifyCollection = require_stringifyCollection();
    var addPairToJSMap = require_addPairToJSMap();
    var Collection = require_Collection();
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    function findPair(items, key) {
      const k = identity.isScalar(key) ? key.value : key;
      for (const it of items) {
        if (identity.isPair(it)) {
          if (it.key === key || it.key === k)
            return it;
          if (identity.isScalar(it.key) && it.key.value === k)
            return it;
        }
      }
      return void 0;
    }
    var YAMLMap = class extends Collection.Collection {
      static get tagName() {
        return "tag:yaml.org,2002:map";
      }
      constructor(schema) {
        super(identity.MAP, schema);
        this.items = [];
      }
      /**
       * A generic collection parsing method that can be extended
       * to other node classes that inherit from YAMLMap
       */
      static from(schema, obj, ctx) {
        const { keepUndefined, replacer } = ctx;
        const map = new this(schema);
        const add = (key, value) => {
          if (typeof replacer === "function")
            value = replacer.call(obj, key, value);
          else if (Array.isArray(replacer) && !replacer.includes(key))
            return;
          if (value !== void 0 || keepUndefined)
            map.items.push(Pair.createPair(key, value, ctx));
        };
        if (obj instanceof Map) {
          for (const [key, value] of obj)
            add(key, value);
        } else if (obj && typeof obj === "object") {
          for (const key of Object.keys(obj))
            add(key, obj[key]);
        }
        if (typeof schema.sortMapEntries === "function") {
          map.items.sort(schema.sortMapEntries);
        }
        return map;
      }
      /**
       * Adds a value to the collection.
       *
       * @param overwrite - If not set `true`, using a key that is already in the
       *   collection will throw. Otherwise, overwrites the previous value.
       */
      add(pair, overwrite) {
        let _pair;
        if (identity.isPair(pair))
          _pair = pair;
        else if (!pair || typeof pair !== "object" || !("key" in pair)) {
          _pair = new Pair.Pair(pair, pair?.value);
        } else
          _pair = new Pair.Pair(pair.key, pair.value);
        const prev = findPair(this.items, _pair.key);
        const sortEntries = this.schema?.sortMapEntries;
        if (prev) {
          if (!overwrite)
            throw new Error(`Key ${_pair.key} already set`);
          if (identity.isScalar(prev.value) && Scalar.isScalarValue(_pair.value))
            prev.value.value = _pair.value;
          else
            prev.value = _pair.value;
        } else if (sortEntries) {
          const i = this.items.findIndex((item) => sortEntries(_pair, item) < 0);
          if (i === -1)
            this.items.push(_pair);
          else
            this.items.splice(i, 0, _pair);
        } else {
          this.items.push(_pair);
        }
      }
      delete(key) {
        const it = findPair(this.items, key);
        if (!it)
          return false;
        const del = this.items.splice(this.items.indexOf(it), 1);
        return del.length > 0;
      }
      get(key, keepScalar) {
        const it = findPair(this.items, key);
        const node = it?.value;
        return (!keepScalar && identity.isScalar(node) ? node.value : node) ?? void 0;
      }
      has(key) {
        return !!findPair(this.items, key);
      }
      set(key, value) {
        this.add(new Pair.Pair(key, value), true);
      }
      /**
       * @param ctx - Conversion context, originally set in Document#toJS()
       * @param {Class} Type - If set, forces the returned collection type
       * @returns Instance of Type, Map, or Object
       */
      toJSON(_, ctx, Type) {
        const map = Type ? new Type() : ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
        if (ctx?.onCreate)
          ctx.onCreate(map);
        for (const item of this.items)
          addPairToJSMap.addPairToJSMap(ctx, map, item);
        return map;
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        for (const item of this.items) {
          if (!identity.isPair(item))
            throw new Error(`Map items must all be pairs; found ${JSON.stringify(item)} instead`);
        }
        if (!ctx.allNullValues && this.hasAllNullValues(false))
          ctx = Object.assign({}, ctx, { allNullValues: true });
        return stringifyCollection.stringifyCollection(this, ctx, {
          blockItemPrefix: "",
          flowChars: { start: "{", end: "}" },
          itemIndent: ctx.indent || "",
          onChompKeep,
          onComment
        });
      }
    };
    exports2.YAMLMap = YAMLMap;
    exports2.findPair = findPair;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/map.js
var require_map = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/map.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var YAMLMap = require_YAMLMap();
    var map = {
      collection: "map",
      default: true,
      nodeClass: YAMLMap.YAMLMap,
      tag: "tag:yaml.org,2002:map",
      resolve(map2, onError) {
        if (!identity.isMap(map2))
          onError("Expected a mapping for this tag");
        return map2;
      },
      createNode: (schema, obj, ctx) => YAMLMap.YAMLMap.from(schema, obj, ctx)
    };
    exports2.map = map;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/YAMLSeq.js
var require_YAMLSeq = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/YAMLSeq.js"(exports2) {
    "use strict";
    var createNode = require_createNode();
    var stringifyCollection = require_stringifyCollection();
    var Collection = require_Collection();
    var identity = require_identity();
    var Scalar = require_Scalar();
    var toJS = require_toJS();
    var YAMLSeq = class extends Collection.Collection {
      static get tagName() {
        return "tag:yaml.org,2002:seq";
      }
      constructor(schema) {
        super(identity.SEQ, schema);
        this.items = [];
      }
      add(value) {
        this.items.push(value);
      }
      /**
       * Removes a value from the collection.
       *
       * `key` must contain a representation of an integer for this to succeed.
       * It may be wrapped in a `Scalar`.
       *
       * @returns `true` if the item was found and removed.
       */
      delete(key) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          return false;
        const del = this.items.splice(idx, 1);
        return del.length > 0;
      }
      get(key, keepScalar) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          return void 0;
        const it = this.items[idx];
        return !keepScalar && identity.isScalar(it) ? it.value : it;
      }
      /**
       * Checks if the collection includes a value with the key `key`.
       *
       * `key` must contain a representation of an integer for this to succeed.
       * It may be wrapped in a `Scalar`.
       */
      has(key) {
        const idx = asItemIndex(key);
        return typeof idx === "number" && idx < this.items.length;
      }
      /**
       * Sets a value in this collection. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       *
       * If `key` does not contain a representation of an integer, this will throw.
       * It may be wrapped in a `Scalar`.
       */
      set(key, value) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          throw new Error(`Expected a valid index, not ${key}.`);
        const prev = this.items[idx];
        if (identity.isScalar(prev) && Scalar.isScalarValue(value))
          prev.value = value;
        else
          this.items[idx] = value;
      }
      toJSON(_, ctx) {
        const seq = [];
        if (ctx?.onCreate)
          ctx.onCreate(seq);
        let i = 0;
        for (const item of this.items)
          seq.push(toJS.toJS(item, String(i++), ctx));
        return seq;
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        return stringifyCollection.stringifyCollection(this, ctx, {
          blockItemPrefix: "- ",
          flowChars: { start: "[", end: "]" },
          itemIndent: (ctx.indent || "") + "  ",
          onChompKeep,
          onComment
        });
      }
      static from(schema, obj, ctx) {
        const { replacer } = ctx;
        const seq = new this(schema);
        if (obj && Symbol.iterator in Object(obj)) {
          let i = 0;
          for (let it of obj) {
            if (typeof replacer === "function") {
              const key = obj instanceof Set ? it : String(i++);
              it = replacer.call(obj, key, it);
            }
            seq.items.push(createNode.createNode(it, void 0, ctx));
          }
        }
        return seq;
      }
    };
    function asItemIndex(key) {
      let idx = identity.isScalar(key) ? key.value : key;
      if (idx && typeof idx === "string")
        idx = Number(idx);
      return typeof idx === "number" && Number.isInteger(idx) && idx >= 0 ? idx : null;
    }
    exports2.YAMLSeq = YAMLSeq;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/seq.js
var require_seq = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/seq.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var YAMLSeq = require_YAMLSeq();
    var seq = {
      collection: "seq",
      default: true,
      nodeClass: YAMLSeq.YAMLSeq,
      tag: "tag:yaml.org,2002:seq",
      resolve(seq2, onError) {
        if (!identity.isSeq(seq2))
          onError("Expected a sequence for this tag");
        return seq2;
      },
      createNode: (schema, obj, ctx) => YAMLSeq.YAMLSeq.from(schema, obj, ctx)
    };
    exports2.seq = seq;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/string.js
var require_string = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/string.js"(exports2) {
    "use strict";
    var stringifyString = require_stringifyString();
    var string = {
      identify: (value) => typeof value === "string",
      default: true,
      tag: "tag:yaml.org,2002:str",
      resolve: (str) => str,
      stringify(item, ctx, onComment, onChompKeep) {
        ctx = Object.assign({ actualString: true }, ctx);
        return stringifyString.stringifyString(item, ctx, onComment, onChompKeep);
      }
    };
    exports2.string = string;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/null.js
var require_null = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/null.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var nullTag = {
      identify: (value) => value == null,
      createNode: () => new Scalar.Scalar(null),
      default: true,
      tag: "tag:yaml.org,2002:null",
      test: /^(?:~|[Nn]ull|NULL)?$/,
      resolve: () => new Scalar.Scalar(null),
      stringify: ({ source }, ctx) => typeof source === "string" && nullTag.test.test(source) ? source : ctx.options.nullStr
    };
    exports2.nullTag = nullTag;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/bool.js
var require_bool = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/bool.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var boolTag = {
      identify: (value) => typeof value === "boolean",
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:[Tt]rue|TRUE|[Ff]alse|FALSE)$/,
      resolve: (str) => new Scalar.Scalar(str[0] === "t" || str[0] === "T"),
      stringify({ source, value }, ctx) {
        if (source && boolTag.test.test(source)) {
          const sv = source[0] === "t" || source[0] === "T";
          if (value === sv)
            return source;
        }
        return value ? ctx.options.trueStr : ctx.options.falseStr;
      }
    };
    exports2.boolTag = boolTag;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyNumber.js
var require_stringifyNumber = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyNumber.js"(exports2) {
    "use strict";
    function stringifyNumber({ format, minFractionDigits, tag, value }) {
      if (typeof value === "bigint")
        return String(value);
      const num = typeof value === "number" ? value : Number(value);
      if (!isFinite(num))
        return isNaN(num) ? ".nan" : num < 0 ? "-.inf" : ".inf";
      let n = Object.is(value, -0) ? "-0" : JSON.stringify(value);
      if (!format && minFractionDigits && (!tag || tag === "tag:yaml.org,2002:float") && /^-?\d/.test(n) && !n.includes("e")) {
        let i = n.indexOf(".");
        if (i < 0) {
          i = n.length;
          n += ".";
        }
        let d = minFractionDigits - (n.length - i - 1);
        while (d-- > 0)
          n += "0";
      }
      return n;
    }
    exports2.stringifyNumber = stringifyNumber;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/float.js
var require_float = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/float.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var stringifyNumber = require_stringifyNumber();
    var floatNaN = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
      resolve: (str) => str.slice(-3).toLowerCase() === "nan" ? NaN : str[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
      stringify: stringifyNumber.stringifyNumber
    };
    var floatExp = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "EXP",
      test: /^[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)[eE][-+]?[0-9]+$/,
      resolve: (str) => parseFloat(str),
      stringify(node) {
        const num = Number(node.value);
        return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node);
      }
    };
    var float = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^[-+]?(?:\.[0-9]+|[0-9]+\.[0-9]*)$/,
      resolve(str) {
        const node = new Scalar.Scalar(parseFloat(str));
        const dot = str.indexOf(".");
        if (dot !== -1 && str[str.length - 1] === "0")
          node.minFractionDigits = str.length - dot - 1;
        return node;
      },
      stringify: stringifyNumber.stringifyNumber
    };
    exports2.float = float;
    exports2.floatExp = floatExp;
    exports2.floatNaN = floatNaN;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/int.js
var require_int = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/int.js"(exports2) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    var intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
    var intResolve = (str, offset, radix, { intAsBigInt }) => intAsBigInt ? BigInt(str) : parseInt(str.substring(offset), radix);
    function intStringify(node, radix, prefix) {
      const { value } = node;
      if (intIdentify(value) && value >= 0)
        return prefix + value.toString(radix);
      return stringifyNumber.stringifyNumber(node);
    }
    var intOct = {
      identify: (value) => intIdentify(value) && value >= 0,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "OCT",
      test: /^0o[0-7]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 8, opt),
      stringify: (node) => intStringify(node, 8, "0o")
    };
    var int = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      test: /^[-+]?[0-9]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 0, 10, opt),
      stringify: stringifyNumber.stringifyNumber
    };
    var intHex = {
      identify: (value) => intIdentify(value) && value >= 0,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "HEX",
      test: /^0x[0-9a-fA-F]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 16, opt),
      stringify: (node) => intStringify(node, 16, "0x")
    };
    exports2.int = int;
    exports2.intHex = intHex;
    exports2.intOct = intOct;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/schema.js
var require_schema = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/schema.js"(exports2) {
    "use strict";
    var map = require_map();
    var _null = require_null();
    var seq = require_seq();
    var string = require_string();
    var bool = require_bool();
    var float = require_float();
    var int = require_int();
    var schema = [
      map.map,
      seq.seq,
      string.string,
      _null.nullTag,
      bool.boolTag,
      int.intOct,
      int.int,
      int.intHex,
      float.floatNaN,
      float.floatExp,
      float.float
    ];
    exports2.schema = schema;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/json/schema.js
var require_schema2 = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/json/schema.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var map = require_map();
    var seq = require_seq();
    function intIdentify(value) {
      return typeof value === "bigint" || Number.isInteger(value);
    }
    var stringifyJSON = ({ value }) => JSON.stringify(value);
    var jsonScalars = [
      {
        identify: (value) => typeof value === "string",
        default: true,
        tag: "tag:yaml.org,2002:str",
        resolve: (str) => str,
        stringify: stringifyJSON
      },
      {
        identify: (value) => value == null,
        createNode: () => new Scalar.Scalar(null),
        default: true,
        tag: "tag:yaml.org,2002:null",
        test: /^null$/,
        resolve: () => null,
        stringify: stringifyJSON
      },
      {
        identify: (value) => typeof value === "boolean",
        default: true,
        tag: "tag:yaml.org,2002:bool",
        test: /^true$|^false$/,
        resolve: (str) => str === "true",
        stringify: stringifyJSON
      },
      {
        identify: intIdentify,
        default: true,
        tag: "tag:yaml.org,2002:int",
        test: /^-?(?:0|[1-9][0-9]*)$/,
        resolve: (str, _onError, { intAsBigInt }) => intAsBigInt ? BigInt(str) : parseInt(str, 10),
        stringify: ({ value }) => intIdentify(value) ? value.toString() : JSON.stringify(value)
      },
      {
        identify: (value) => typeof value === "number",
        default: true,
        tag: "tag:yaml.org,2002:float",
        test: /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?$/,
        resolve: (str) => parseFloat(str),
        stringify: stringifyJSON
      }
    ];
    var jsonError = {
      default: true,
      tag: "",
      test: /^/,
      resolve(str, onError) {
        onError(`Unresolved plain scalar ${JSON.stringify(str)}`);
        return str;
      }
    };
    var schema = [map.map, seq.seq].concat(jsonScalars, jsonError);
    exports2.schema = schema;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/binary.js
var require_binary = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/binary.js"(exports2) {
    "use strict";
    var node_buffer = require("buffer");
    var Scalar = require_Scalar();
    var stringifyString = require_stringifyString();
    var binary = {
      identify: (value) => value instanceof Uint8Array,
      // Buffer inherits from Uint8Array
      default: false,
      tag: "tag:yaml.org,2002:binary",
      /**
       * Returns a Buffer in node and an Uint8Array in browsers
       *
       * To use the resulting buffer as an image, you'll want to do something like:
       *
       *   const blob = new Blob([buffer], { type: 'image/jpeg' })
       *   document.querySelector('#photo').src = URL.createObjectURL(blob)
       */
      resolve(src, onError) {
        if (typeof node_buffer.Buffer === "function") {
          return node_buffer.Buffer.from(src, "base64");
        } else if (typeof atob === "function") {
          const str = atob(src.replace(/[\n\r]/g, ""));
          const buffer = new Uint8Array(str.length);
          for (let i = 0; i < str.length; ++i)
            buffer[i] = str.charCodeAt(i);
          return buffer;
        } else {
          onError("This environment does not support reading binary tags; either Buffer or atob is required");
          return src;
        }
      },
      stringify({ comment, type, value }, ctx, onComment, onChompKeep) {
        if (!value)
          return "";
        const buf = value;
        let str;
        if (typeof node_buffer.Buffer === "function") {
          str = buf instanceof node_buffer.Buffer ? buf.toString("base64") : node_buffer.Buffer.from(buf.buffer).toString("base64");
        } else if (typeof btoa === "function") {
          let s = "";
          for (let i = 0; i < buf.length; ++i)
            s += String.fromCharCode(buf[i]);
          str = btoa(s);
        } else {
          throw new Error("This environment does not support writing binary tags; either Buffer or btoa is required");
        }
        type ?? (type = Scalar.Scalar.BLOCK_LITERAL);
        if (type !== Scalar.Scalar.QUOTE_DOUBLE) {
          const lineWidth = Math.max(ctx.options.lineWidth - ctx.indent.length, ctx.options.minContentWidth);
          const n = Math.ceil(str.length / lineWidth);
          const lines = new Array(n);
          for (let i = 0, o = 0; i < n; ++i, o += lineWidth) {
            lines[i] = str.substr(o, lineWidth);
          }
          str = lines.join(type === Scalar.Scalar.BLOCK_LITERAL ? "\n" : " ");
        }
        return stringifyString.stringifyString({ comment, type, value: str }, ctx, onComment, onChompKeep);
      }
    };
    exports2.binary = binary;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/pairs.js
var require_pairs = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/pairs.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    var YAMLSeq = require_YAMLSeq();
    function resolvePairs(seq, onError) {
      if (identity.isSeq(seq)) {
        for (let i = 0; i < seq.items.length; ++i) {
          let item = seq.items[i];
          if (identity.isPair(item))
            continue;
          else if (identity.isMap(item)) {
            if (item.items.length > 1)
              onError("Each pair must have its own sequence indicator");
            const pair = item.items[0] || new Pair.Pair(new Scalar.Scalar(null));
            if (item.commentBefore)
              pair.key.commentBefore = pair.key.commentBefore ? `${item.commentBefore}
${pair.key.commentBefore}` : item.commentBefore;
            if (item.comment) {
              const cn = pair.value ?? pair.key;
              cn.comment = cn.comment ? `${item.comment}
${cn.comment}` : item.comment;
            }
            item = pair;
          }
          seq.items[i] = identity.isPair(item) ? item : new Pair.Pair(item);
        }
      } else
        onError("Expected a sequence for this tag");
      return seq;
    }
    function createPairs(schema, iterable, ctx) {
      const { replacer } = ctx;
      const pairs2 = new YAMLSeq.YAMLSeq(schema);
      pairs2.tag = "tag:yaml.org,2002:pairs";
      let i = 0;
      if (iterable && Symbol.iterator in Object(iterable))
        for (let it of iterable) {
          if (typeof replacer === "function")
            it = replacer.call(iterable, String(i++), it);
          let key, value;
          if (Array.isArray(it)) {
            if (it.length === 2) {
              key = it[0];
              value = it[1];
            } else
              throw new TypeError(`Expected [key, value] tuple: ${it}`);
          } else if (it && it instanceof Object) {
            const keys = Object.keys(it);
            if (keys.length === 1) {
              key = keys[0];
              value = it[key];
            } else {
              throw new TypeError(`Expected tuple with one key, not ${keys.length} keys`);
            }
          } else {
            key = it;
          }
          pairs2.items.push(Pair.createPair(key, value, ctx));
        }
      return pairs2;
    }
    var pairs = {
      collection: "seq",
      default: false,
      tag: "tag:yaml.org,2002:pairs",
      resolve: resolvePairs,
      createNode: createPairs
    };
    exports2.createPairs = createPairs;
    exports2.pairs = pairs;
    exports2.resolvePairs = resolvePairs;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/omap.js
var require_omap = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/omap.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var toJS = require_toJS();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var pairs = require_pairs();
    var YAMLOMap = class _YAMLOMap extends YAMLSeq.YAMLSeq {
      constructor() {
        super();
        this.add = YAMLMap.YAMLMap.prototype.add.bind(this);
        this.delete = YAMLMap.YAMLMap.prototype.delete.bind(this);
        this.get = YAMLMap.YAMLMap.prototype.get.bind(this);
        this.has = YAMLMap.YAMLMap.prototype.has.bind(this);
        this.set = YAMLMap.YAMLMap.prototype.set.bind(this);
        this.tag = _YAMLOMap.tag;
      }
      /**
       * If `ctx` is given, the return type is actually `Map<unknown, unknown>`,
       * but TypeScript won't allow widening the signature of a child method.
       */
      toJSON(_, ctx) {
        if (!ctx)
          return super.toJSON(_);
        const map = /* @__PURE__ */ new Map();
        if (ctx?.onCreate)
          ctx.onCreate(map);
        for (const pair of this.items) {
          let key, value;
          if (identity.isPair(pair)) {
            key = toJS.toJS(pair.key, "", ctx);
            value = toJS.toJS(pair.value, key, ctx);
          } else {
            key = toJS.toJS(pair, "", ctx);
          }
          if (map.has(key))
            throw new Error("Ordered maps must not include duplicate keys");
          map.set(key, value);
        }
        return map;
      }
      static from(schema, iterable, ctx) {
        const pairs$1 = pairs.createPairs(schema, iterable, ctx);
        const omap2 = new this();
        omap2.items = pairs$1.items;
        return omap2;
      }
    };
    YAMLOMap.tag = "tag:yaml.org,2002:omap";
    var omap = {
      collection: "seq",
      identify: (value) => value instanceof Map,
      nodeClass: YAMLOMap,
      default: false,
      tag: "tag:yaml.org,2002:omap",
      resolve(seq, onError) {
        const pairs$1 = pairs.resolvePairs(seq, onError);
        const seenKeys = [];
        for (const { key } of pairs$1.items) {
          if (identity.isScalar(key)) {
            if (seenKeys.includes(key.value)) {
              onError(`Ordered maps must not include duplicate keys: ${key.value}`);
            } else {
              seenKeys.push(key.value);
            }
          }
        }
        return Object.assign(new YAMLOMap(), pairs$1);
      },
      createNode: (schema, iterable, ctx) => YAMLOMap.from(schema, iterable, ctx)
    };
    exports2.YAMLOMap = YAMLOMap;
    exports2.omap = omap;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/bool.js
var require_bool2 = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/bool.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    function boolStringify({ value, source }, ctx) {
      const boolObj = value ? trueTag : falseTag;
      if (source && boolObj.test.test(source))
        return source;
      return value ? ctx.options.trueStr : ctx.options.falseStr;
    }
    var trueTag = {
      identify: (value) => value === true,
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:Y|y|[Yy]es|YES|[Tt]rue|TRUE|[Oo]n|ON)$/,
      resolve: () => new Scalar.Scalar(true),
      stringify: boolStringify
    };
    var falseTag = {
      identify: (value) => value === false,
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:N|n|[Nn]o|NO|[Ff]alse|FALSE|[Oo]ff|OFF)$/,
      resolve: () => new Scalar.Scalar(false),
      stringify: boolStringify
    };
    exports2.falseTag = falseTag;
    exports2.trueTag = trueTag;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/float.js
var require_float2 = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/float.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var stringifyNumber = require_stringifyNumber();
    var floatNaN = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
      resolve: (str) => str.slice(-3).toLowerCase() === "nan" ? NaN : str[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
      stringify: stringifyNumber.stringifyNumber
    };
    var floatExp = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "EXP",
      test: /^[-+]?(?:[0-9][0-9_]*)?(?:\.[0-9_]*)?[eE][-+]?[0-9]+$/,
      resolve: (str) => parseFloat(str.replace(/_/g, "")),
      stringify(node) {
        const num = Number(node.value);
        return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node);
      }
    };
    var float = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^[-+]?(?:[0-9][0-9_]*)?\.[0-9_]*$/,
      resolve(str) {
        const node = new Scalar.Scalar(parseFloat(str.replace(/_/g, "")));
        const dot = str.indexOf(".");
        if (dot !== -1) {
          const f = str.substring(dot + 1).replace(/_/g, "");
          if (f[f.length - 1] === "0")
            node.minFractionDigits = f.length;
        }
        return node;
      },
      stringify: stringifyNumber.stringifyNumber
    };
    exports2.float = float;
    exports2.floatExp = floatExp;
    exports2.floatNaN = floatNaN;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/int.js
var require_int2 = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/int.js"(exports2) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    var intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
    function intResolve(str, offset, radix, { intAsBigInt }) {
      const sign = str[0];
      if (sign === "-" || sign === "+")
        offset += 1;
      str = str.substring(offset).replace(/_/g, "");
      if (intAsBigInt) {
        switch (radix) {
          case 2:
            str = `0b${str}`;
            break;
          case 8:
            str = `0o${str}`;
            break;
          case 16:
            str = `0x${str}`;
            break;
        }
        const n2 = BigInt(str);
        return sign === "-" ? BigInt(-1) * n2 : n2;
      }
      const n = parseInt(str, radix);
      return sign === "-" ? -1 * n : n;
    }
    function intStringify(node, radix, prefix) {
      const { value } = node;
      if (intIdentify(value)) {
        const str = value.toString(radix);
        return value < 0 ? "-" + prefix + str.substr(1) : prefix + str;
      }
      return stringifyNumber.stringifyNumber(node);
    }
    var intBin = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "BIN",
      test: /^[-+]?0b[0-1_]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 2, opt),
      stringify: (node) => intStringify(node, 2, "0b")
    };
    var intOct = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "OCT",
      test: /^[-+]?0[0-7_]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 1, 8, opt),
      stringify: (node) => intStringify(node, 8, "0")
    };
    var int = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      test: /^[-+]?[0-9][0-9_]*$/,
      resolve: (str, _onError, opt) => intResolve(str, 0, 10, opt),
      stringify: stringifyNumber.stringifyNumber
    };
    var intHex = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "HEX",
      test: /^[-+]?0x[0-9a-fA-F_]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 16, opt),
      stringify: (node) => intStringify(node, 16, "0x")
    };
    exports2.int = int;
    exports2.intBin = intBin;
    exports2.intHex = intHex;
    exports2.intOct = intOct;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/set.js
var require_set = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/set.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var YAMLSet = class _YAMLSet extends YAMLMap.YAMLMap {
      constructor(schema) {
        super(schema);
        this.tag = _YAMLSet.tag;
      }
      add(key) {
        let pair;
        if (identity.isPair(key))
          pair = key;
        else if (key && typeof key === "object" && "key" in key && "value" in key && key.value === null)
          pair = new Pair.Pair(key.key, null);
        else
          pair = new Pair.Pair(key, null);
        const prev = YAMLMap.findPair(this.items, pair.key);
        if (!prev)
          this.items.push(pair);
      }
      /**
       * If `keepPair` is `true`, returns the Pair matching `key`.
       * Otherwise, returns the value of that Pair's key.
       */
      get(key, keepPair) {
        const pair = YAMLMap.findPair(this.items, key);
        return !keepPair && identity.isPair(pair) ? identity.isScalar(pair.key) ? pair.key.value : pair.key : pair;
      }
      set(key, value) {
        if (typeof value !== "boolean")
          throw new Error(`Expected boolean value for set(key, value) in a YAML set, not ${typeof value}`);
        const prev = YAMLMap.findPair(this.items, key);
        if (prev && !value) {
          this.items.splice(this.items.indexOf(prev), 1);
        } else if (!prev && value) {
          this.items.push(new Pair.Pair(key));
        }
      }
      toJSON(_, ctx) {
        return super.toJSON(_, ctx, Set);
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        if (this.hasAllNullValues(true))
          return super.toString(Object.assign({}, ctx, { allNullValues: true }), onComment, onChompKeep);
        else
          throw new Error("Set items must all have null values");
      }
      static from(schema, iterable, ctx) {
        const { replacer } = ctx;
        const set2 = new this(schema);
        if (iterable && Symbol.iterator in Object(iterable))
          for (let value of iterable) {
            if (typeof replacer === "function")
              value = replacer.call(iterable, value, value);
            set2.items.push(Pair.createPair(value, null, ctx));
          }
        return set2;
      }
    };
    YAMLSet.tag = "tag:yaml.org,2002:set";
    var set = {
      collection: "map",
      identify: (value) => value instanceof Set,
      nodeClass: YAMLSet,
      default: false,
      tag: "tag:yaml.org,2002:set",
      createNode: (schema, iterable, ctx) => YAMLSet.from(schema, iterable, ctx),
      resolve(map, onError) {
        if (identity.isMap(map)) {
          if (map.hasAllNullValues(true))
            return Object.assign(new YAMLSet(), map);
          else
            onError("Set items must all have null values");
        } else
          onError("Expected a mapping for this tag");
        return map;
      }
    };
    exports2.YAMLSet = YAMLSet;
    exports2.set = set;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/timestamp.js
var require_timestamp = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/timestamp.js"(exports2) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    function parseSexagesimal(str, asBigInt) {
      const sign = str[0];
      const parts = sign === "-" || sign === "+" ? str.substring(1) : str;
      const num = (n) => asBigInt ? BigInt(n) : Number(n);
      const res = parts.replace(/_/g, "").split(":").reduce((res2, p) => res2 * num(60) + num(p), num(0));
      return sign === "-" ? num(-1) * res : res;
    }
    function stringifySexagesimal(node) {
      let { value } = node;
      let num = (n) => n;
      if (typeof value === "bigint")
        num = (n) => BigInt(n);
      else if (isNaN(value) || !isFinite(value))
        return stringifyNumber.stringifyNumber(node);
      let sign = "";
      if (value < 0) {
        sign = "-";
        value *= num(-1);
      }
      const _60 = num(60);
      const parts = [value % _60];
      if (value < 60) {
        parts.unshift(0);
      } else {
        value = (value - parts[0]) / _60;
        parts.unshift(value % _60);
        if (value >= 60) {
          value = (value - parts[0]) / _60;
          parts.unshift(value);
        }
      }
      return sign + parts.map((n) => String(n).padStart(2, "0")).join(":").replace(/000000\d*$/, "");
    }
    var intTime = {
      identify: (value) => typeof value === "bigint" || Number.isInteger(value),
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "TIME",
      test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+$/,
      resolve: (str, _onError, { intAsBigInt }) => parseSexagesimal(str, intAsBigInt),
      stringify: stringifySexagesimal
    };
    var floatTime = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "TIME",
      test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\.[0-9_]*$/,
      resolve: (str) => parseSexagesimal(str, false),
      stringify: stringifySexagesimal
    };
    var timestamp2 = {
      identify: (value) => value instanceof Date,
      default: true,
      tag: "tag:yaml.org,2002:timestamp",
      // If the time zone is omitted, the timestamp is assumed to be specified in UTC. The time part
      // may be omitted altogether, resulting in a date format. In such a case, the time part is
      // assumed to be 00:00:00Z (start of day, UTC).
      test: RegExp("^([0-9]{4})-([0-9]{1,2})-([0-9]{1,2})(?:(?:t|T|[ \\t]+)([0-9]{1,2}):([0-9]{1,2}):([0-9]{1,2}(\\.[0-9]+)?)(?:[ \\t]*(Z|[-+][012]?[0-9](?::[0-9]{2})?))?)?$"),
      resolve(str) {
        const match = str.match(timestamp2.test);
        if (!match)
          throw new Error("!!timestamp expects a date, starting with yyyy-mm-dd");
        const [, year, month, day, hour, minute, second] = match.map(Number);
        const millisec = match[7] ? Number((match[7] + "00").substr(1, 3)) : 0;
        let date = Date.UTC(year, month - 1, day, hour || 0, minute || 0, second || 0, millisec);
        const tz = match[8];
        if (tz && tz !== "Z") {
          let d = parseSexagesimal(tz, false);
          if (Math.abs(d) < 30)
            d *= 60;
          date -= 6e4 * d;
        }
        return new Date(date);
      },
      stringify: ({ value }) => value?.toISOString().replace(/(T00:00:00)?\.000Z$/, "") ?? ""
    };
    exports2.floatTime = floatTime;
    exports2.intTime = intTime;
    exports2.timestamp = timestamp2;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/schema.js
var require_schema3 = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/schema.js"(exports2) {
    "use strict";
    var map = require_map();
    var _null = require_null();
    var seq = require_seq();
    var string = require_string();
    var binary = require_binary();
    var bool = require_bool2();
    var float = require_float2();
    var int = require_int2();
    var merge = require_merge();
    var omap = require_omap();
    var pairs = require_pairs();
    var set = require_set();
    var timestamp2 = require_timestamp();
    var schema = [
      map.map,
      seq.seq,
      string.string,
      _null.nullTag,
      bool.trueTag,
      bool.falseTag,
      int.intBin,
      int.intOct,
      int.int,
      int.intHex,
      float.floatNaN,
      float.floatExp,
      float.float,
      binary.binary,
      merge.merge,
      omap.omap,
      pairs.pairs,
      set.set,
      timestamp2.intTime,
      timestamp2.floatTime,
      timestamp2.timestamp
    ];
    exports2.schema = schema;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/tags.js
var require_tags = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/tags.js"(exports2) {
    "use strict";
    var map = require_map();
    var _null = require_null();
    var seq = require_seq();
    var string = require_string();
    var bool = require_bool();
    var float = require_float();
    var int = require_int();
    var schema = require_schema();
    var schema$1 = require_schema2();
    var binary = require_binary();
    var merge = require_merge();
    var omap = require_omap();
    var pairs = require_pairs();
    var schema$2 = require_schema3();
    var set = require_set();
    var timestamp2 = require_timestamp();
    var schemas = /* @__PURE__ */ new Map([
      ["core", schema.schema],
      ["failsafe", [map.map, seq.seq, string.string]],
      ["json", schema$1.schema],
      ["yaml11", schema$2.schema],
      ["yaml-1.1", schema$2.schema]
    ]);
    var tagsByName = {
      binary: binary.binary,
      bool: bool.boolTag,
      float: float.float,
      floatExp: float.floatExp,
      floatNaN: float.floatNaN,
      floatTime: timestamp2.floatTime,
      int: int.int,
      intHex: int.intHex,
      intOct: int.intOct,
      intTime: timestamp2.intTime,
      map: map.map,
      merge: merge.merge,
      null: _null.nullTag,
      omap: omap.omap,
      pairs: pairs.pairs,
      seq: seq.seq,
      set: set.set,
      timestamp: timestamp2.timestamp
    };
    var coreKnownTags = {
      "tag:yaml.org,2002:binary": binary.binary,
      "tag:yaml.org,2002:merge": merge.merge,
      "tag:yaml.org,2002:omap": omap.omap,
      "tag:yaml.org,2002:pairs": pairs.pairs,
      "tag:yaml.org,2002:set": set.set,
      "tag:yaml.org,2002:timestamp": timestamp2.timestamp
    };
    function getTags(customTags, schemaName, addMergeTag) {
      const schemaTags = schemas.get(schemaName);
      if (schemaTags && !customTags) {
        return addMergeTag && !schemaTags.includes(merge.merge) ? schemaTags.concat(merge.merge) : schemaTags.slice();
      }
      let tags = schemaTags;
      if (!tags) {
        if (Array.isArray(customTags))
          tags = [];
        else {
          const keys = Array.from(schemas.keys()).filter((key) => key !== "yaml11").map((key) => JSON.stringify(key)).join(", ");
          throw new Error(`Unknown schema "${schemaName}"; use one of ${keys} or define customTags array`);
        }
      }
      if (Array.isArray(customTags)) {
        for (const tag of customTags)
          tags = tags.concat(tag);
      } else if (typeof customTags === "function") {
        tags = customTags(tags.slice());
      }
      if (addMergeTag)
        tags = tags.concat(merge.merge);
      return tags.reduce((tags2, tag) => {
        const tagObj = typeof tag === "string" ? tagsByName[tag] : tag;
        if (!tagObj) {
          const tagName = JSON.stringify(tag);
          const keys = Object.keys(tagsByName).map((key) => JSON.stringify(key)).join(", ");
          throw new Error(`Unknown custom tag ${tagName}; use one of ${keys}`);
        }
        if (!tags2.includes(tagObj))
          tags2.push(tagObj);
        return tags2;
      }, []);
    }
    exports2.coreKnownTags = coreKnownTags;
    exports2.getTags = getTags;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/Schema.js
var require_Schema = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/Schema.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var map = require_map();
    var seq = require_seq();
    var string = require_string();
    var tags = require_tags();
    var sortMapEntriesByKey = (a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
    var Schema = class _Schema {
      constructor({ compat, customTags, merge, resolveKnownTags, schema, sortMapEntries, toStringDefaults }) {
        this.compat = Array.isArray(compat) ? tags.getTags(compat, "compat") : compat ? tags.getTags(null, compat) : null;
        this.name = typeof schema === "string" && schema || "core";
        this.knownTags = resolveKnownTags ? tags.coreKnownTags : {};
        this.tags = tags.getTags(customTags, this.name, merge);
        this.toStringOptions = toStringDefaults ?? null;
        Object.defineProperty(this, identity.MAP, { value: map.map });
        Object.defineProperty(this, identity.SCALAR, { value: string.string });
        Object.defineProperty(this, identity.SEQ, { value: seq.seq });
        this.sortMapEntries = typeof sortMapEntries === "function" ? sortMapEntries : sortMapEntries === true ? sortMapEntriesByKey : null;
      }
      clone() {
        const copy = Object.create(_Schema.prototype, Object.getOwnPropertyDescriptors(this));
        copy.tags = this.tags.slice();
        return copy;
      }
    };
    exports2.Schema = Schema;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyDocument.js
var require_stringifyDocument = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyDocument.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyDocument(doc, options) {
      const lines = [];
      let hasDirectives = options.directives === true;
      if (options.directives !== false && doc.directives) {
        const dir = doc.directives.toString(doc);
        if (dir) {
          lines.push(dir);
          hasDirectives = true;
        } else if (doc.directives.docStart)
          hasDirectives = true;
      }
      if (hasDirectives)
        lines.push("---");
      const ctx = stringify.createStringifyContext(doc, options);
      const { commentString } = ctx.options;
      if (doc.commentBefore) {
        if (lines.length !== 1)
          lines.unshift("");
        const cs = commentString(doc.commentBefore);
        lines.unshift(stringifyComment.indentComment(cs, ""));
      }
      let chompKeep = false;
      let contentComment = null;
      if (doc.contents) {
        if (identity.isNode(doc.contents)) {
          if (doc.contents.spaceBefore && hasDirectives)
            lines.push("");
          if (doc.contents.commentBefore) {
            const cs = commentString(doc.contents.commentBefore);
            lines.push(stringifyComment.indentComment(cs, ""));
          }
          ctx.forceBlockIndent = !!doc.comment;
          contentComment = doc.contents.comment;
        }
        const onChompKeep = contentComment ? void 0 : () => chompKeep = true;
        let body = stringify.stringify(doc.contents, ctx, () => contentComment = null, onChompKeep);
        if (contentComment)
          body += stringifyComment.lineComment(body, "", commentString(contentComment));
        if ((body[0] === "|" || body[0] === ">") && lines[lines.length - 1] === "---") {
          lines[lines.length - 1] = `--- ${body}`;
        } else
          lines.push(body);
      } else {
        lines.push(stringify.stringify(doc.contents, ctx));
      }
      if (doc.directives?.docEnd) {
        if (doc.comment) {
          const cs = commentString(doc.comment);
          if (cs.includes("\n")) {
            lines.push("...");
            lines.push(stringifyComment.indentComment(cs, ""));
          } else {
            lines.push(`... ${cs}`);
          }
        } else {
          lines.push("...");
        }
      } else {
        let dc = doc.comment;
        if (dc && chompKeep)
          dc = dc.replace(/^\n+/, "");
        if (dc) {
          if ((!chompKeep || contentComment) && lines[lines.length - 1] !== "")
            lines.push("");
          lines.push(stringifyComment.indentComment(commentString(dc), ""));
        }
      }
      return lines.join("\n") + "\n";
    }
    exports2.stringifyDocument = stringifyDocument;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/Document.js
var require_Document = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/Document.js"(exports2) {
    "use strict";
    var Alias = require_Alias();
    var Collection = require_Collection();
    var identity = require_identity();
    var Pair = require_Pair();
    var toJS = require_toJS();
    var Schema = require_Schema();
    var stringifyDocument = require_stringifyDocument();
    var anchors = require_anchors();
    var applyReviver = require_applyReviver();
    var createNode = require_createNode();
    var directives = require_directives();
    var Document = class _Document {
      constructor(value, replacer, options) {
        this.commentBefore = null;
        this.comment = null;
        this.errors = [];
        this.warnings = [];
        Object.defineProperty(this, identity.NODE_TYPE, { value: identity.DOC });
        let _replacer = null;
        if (typeof replacer === "function" || Array.isArray(replacer)) {
          _replacer = replacer;
        } else if (options === void 0 && replacer) {
          options = replacer;
          replacer = void 0;
        }
        const opt = Object.assign({
          intAsBigInt: false,
          keepSourceTokens: false,
          logLevel: "warn",
          prettyErrors: true,
          strict: true,
          stringKeys: false,
          uniqueKeys: true,
          version: "1.2"
        }, options);
        this.options = opt;
        let { version } = opt;
        if (options?._directives) {
          this.directives = options._directives.atDocument();
          if (this.directives.yaml.explicit)
            version = this.directives.yaml.version;
        } else
          this.directives = new directives.Directives({ version });
        this.setSchema(version, options);
        this.contents = value === void 0 ? null : this.createNode(value, _replacer, options);
      }
      /**
       * Create a deep copy of this Document and its contents.
       *
       * Custom Node values that inherit from `Object` still refer to their original instances.
       */
      clone() {
        const copy = Object.create(_Document.prototype, {
          [identity.NODE_TYPE]: { value: identity.DOC }
        });
        copy.commentBefore = this.commentBefore;
        copy.comment = this.comment;
        copy.errors = this.errors.slice();
        copy.warnings = this.warnings.slice();
        copy.options = Object.assign({}, this.options);
        if (this.directives)
          copy.directives = this.directives.clone();
        copy.schema = this.schema.clone();
        copy.contents = identity.isNode(this.contents) ? this.contents.clone(copy.schema) : this.contents;
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /** Adds a value to the document. */
      add(value) {
        if (assertCollection(this.contents))
          this.contents.add(value);
      }
      /** Adds a value to the document. */
      addIn(path, value) {
        if (assertCollection(this.contents))
          this.contents.addIn(path, value);
      }
      /**
       * Create a new `Alias` node, ensuring that the target `node` has the required anchor.
       *
       * If `node` already has an anchor, `name` is ignored.
       * Otherwise, the `node.anchor` value will be set to `name`,
       * or if an anchor with that name is already present in the document,
       * `name` will be used as a prefix for a new unique anchor.
       * If `name` is undefined, the generated anchor will use 'a' as a prefix.
       */
      createAlias(node, name) {
        if (!node.anchor) {
          const prev = anchors.anchorNames(this);
          node.anchor = // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          !name || prev.has(name) ? anchors.findNewAnchor(name || "a", prev) : name;
        }
        return new Alias.Alias(node.anchor);
      }
      createNode(value, replacer, options) {
        let _replacer = void 0;
        if (typeof replacer === "function") {
          value = replacer.call({ "": value }, "", value);
          _replacer = replacer;
        } else if (Array.isArray(replacer)) {
          const keyToStr = (v) => typeof v === "number" || v instanceof String || v instanceof Number;
          const asStr = replacer.filter(keyToStr).map(String);
          if (asStr.length > 0)
            replacer = replacer.concat(asStr);
          _replacer = replacer;
        } else if (options === void 0 && replacer) {
          options = replacer;
          replacer = void 0;
        }
        const { aliasDuplicateObjects, anchorPrefix, flow, keepUndefined, onTagObj, tag } = options ?? {};
        const { onAnchor, setAnchors, sourceObjects } = anchors.createNodeAnchors(
          this,
          // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          anchorPrefix || "a"
        );
        const ctx = {
          aliasDuplicateObjects: aliasDuplicateObjects ?? true,
          keepUndefined: keepUndefined ?? false,
          onAnchor,
          onTagObj,
          replacer: _replacer,
          schema: this.schema,
          sourceObjects
        };
        const node = createNode.createNode(value, tag, ctx);
        if (flow && identity.isCollection(node))
          node.flow = true;
        setAnchors();
        return node;
      }
      /**
       * Convert a key and a value into a `Pair` using the current schema,
       * recursively wrapping all values as `Scalar` or `Collection` nodes.
       */
      createPair(key, value, options = {}) {
        const k = this.createNode(key, null, options);
        const v = this.createNode(value, null, options);
        return new Pair.Pair(k, v);
      }
      /**
       * Removes a value from the document.
       * @returns `true` if the item was found and removed.
       */
      delete(key) {
        return assertCollection(this.contents) ? this.contents.delete(key) : false;
      }
      /**
       * Removes a value from the document.
       * @returns `true` if the item was found and removed.
       */
      deleteIn(path) {
        if (Collection.isEmptyPath(path)) {
          if (this.contents == null)
            return false;
          this.contents = null;
          return true;
        }
        return assertCollection(this.contents) ? this.contents.deleteIn(path) : false;
      }
      /**
       * Returns item at `key`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      get(key, keepScalar) {
        return identity.isCollection(this.contents) ? this.contents.get(key, keepScalar) : void 0;
      }
      /**
       * Returns item at `path`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      getIn(path, keepScalar) {
        if (Collection.isEmptyPath(path))
          return !keepScalar && identity.isScalar(this.contents) ? this.contents.value : this.contents;
        return identity.isCollection(this.contents) ? this.contents.getIn(path, keepScalar) : void 0;
      }
      /**
       * Checks if the document includes a value with the key `key`.
       */
      has(key) {
        return identity.isCollection(this.contents) ? this.contents.has(key) : false;
      }
      /**
       * Checks if the document includes a value at `path`.
       */
      hasIn(path) {
        if (Collection.isEmptyPath(path))
          return this.contents !== void 0;
        return identity.isCollection(this.contents) ? this.contents.hasIn(path) : false;
      }
      /**
       * Sets a value in this document. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      set(key, value) {
        if (this.contents == null) {
          this.contents = Collection.collectionFromPath(this.schema, [key], value);
        } else if (assertCollection(this.contents)) {
          this.contents.set(key, value);
        }
      }
      /**
       * Sets a value in this document. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      setIn(path, value) {
        if (Collection.isEmptyPath(path)) {
          this.contents = value;
        } else if (this.contents == null) {
          this.contents = Collection.collectionFromPath(this.schema, Array.from(path), value);
        } else if (assertCollection(this.contents)) {
          this.contents.setIn(path, value);
        }
      }
      /**
       * Change the YAML version and schema used by the document.
       * A `null` version disables support for directives, explicit tags, anchors, and aliases.
       * It also requires the `schema` option to be given as a `Schema` instance value.
       *
       * Overrides all previously set schema options.
       */
      setSchema(version, options = {}) {
        if (typeof version === "number")
          version = String(version);
        let opt;
        switch (version) {
          case "1.1":
            if (this.directives)
              this.directives.yaml.version = "1.1";
            else
              this.directives = new directives.Directives({ version: "1.1" });
            opt = { resolveKnownTags: false, schema: "yaml-1.1" };
            break;
          case "1.2":
          case "next":
            if (this.directives)
              this.directives.yaml.version = version;
            else
              this.directives = new directives.Directives({ version });
            opt = { resolveKnownTags: true, schema: "core" };
            break;
          case null:
            if (this.directives)
              delete this.directives;
            opt = null;
            break;
          default: {
            const sv = JSON.stringify(version);
            throw new Error(`Expected '1.1', '1.2' or null as first argument, but found: ${sv}`);
          }
        }
        if (options.schema instanceof Object)
          this.schema = options.schema;
        else if (opt)
          this.schema = new Schema.Schema(Object.assign(opt, options));
        else
          throw new Error(`With a null YAML version, the { schema: Schema } option is required`);
      }
      // json & jsonArg are only used from toJSON()
      toJS({ json, jsonArg, mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
        const ctx = {
          anchors: /* @__PURE__ */ new Map(),
          doc: this,
          keep: !json,
          mapAsMap: mapAsMap === true,
          mapKeyWarned: false,
          maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
        };
        const res = toJS.toJS(this.contents, jsonArg ?? "", ctx);
        if (typeof onAnchor === "function")
          for (const { count, res: res2 } of ctx.anchors.values())
            onAnchor(res2, count);
        return typeof reviver === "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
      }
      /**
       * A JSON representation of the document `contents`.
       *
       * @param jsonArg Used by `JSON.stringify` to indicate the array index or
       *   property name.
       */
      toJSON(jsonArg, onAnchor) {
        return this.toJS({ json: true, jsonArg, mapAsMap: false, onAnchor });
      }
      /** A YAML representation of the document. */
      toString(options = {}) {
        if (this.errors.length > 0)
          throw new Error("Document with errors cannot be stringified");
        if ("indent" in options && (!Number.isInteger(options.indent) || Number(options.indent) <= 0)) {
          const s = JSON.stringify(options.indent);
          throw new Error(`"indent" option must be a positive integer, not ${s}`);
        }
        return stringifyDocument.stringifyDocument(this, options);
      }
    };
    function assertCollection(contents) {
      if (identity.isCollection(contents))
        return true;
      throw new Error("Expected a YAML collection as document contents");
    }
    exports2.Document = Document;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/errors.js
var require_errors = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/errors.js"(exports2) {
    "use strict";
    var YAMLError = class extends Error {
      constructor(name, pos, code, message) {
        super();
        this.name = name;
        this.code = code;
        this.message = message;
        this.pos = pos;
      }
    };
    var YAMLParseError = class extends YAMLError {
      constructor(pos, code, message) {
        super("YAMLParseError", pos, code, message);
      }
    };
    var YAMLWarning = class extends YAMLError {
      constructor(pos, code, message) {
        super("YAMLWarning", pos, code, message);
      }
    };
    var prettifyError = (src, lc) => (error2) => {
      if (error2.pos[0] === -1)
        return;
      error2.linePos = error2.pos.map((pos) => lc.linePos(pos));
      const { line, col } = error2.linePos[0];
      error2.message += ` at line ${line}, column ${col}`;
      let ci = col - 1;
      let lineStr = src.substring(lc.lineStarts[line - 1], lc.lineStarts[line]).replace(/[\n\r]+$/, "");
      if (ci >= 60 && lineStr.length > 80) {
        const trimStart = Math.min(ci - 39, lineStr.length - 79);
        lineStr = "\u2026" + lineStr.substring(trimStart);
        ci -= trimStart - 1;
      }
      if (lineStr.length > 80)
        lineStr = lineStr.substring(0, 79) + "\u2026";
      if (line > 1 && /^ *$/.test(lineStr.substring(0, ci))) {
        let prev = src.substring(lc.lineStarts[line - 2], lc.lineStarts[line - 1]);
        if (prev.length > 80)
          prev = prev.substring(0, 79) + "\u2026\n";
        lineStr = prev + lineStr;
      }
      if (/[^ ]/.test(lineStr)) {
        let count = 1;
        const end = error2.linePos[1];
        if (end?.line === line && end.col > col) {
          count = Math.max(1, Math.min(end.col - col, 80 - ci));
        }
        const pointer = " ".repeat(ci) + "^".repeat(count);
        error2.message += `:

${lineStr}
${pointer}
`;
      }
    };
    exports2.YAMLError = YAMLError;
    exports2.YAMLParseError = YAMLParseError;
    exports2.YAMLWarning = YAMLWarning;
    exports2.prettifyError = prettifyError;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-props.js
var require_resolve_props = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-props.js"(exports2) {
    "use strict";
    function resolveProps(tokens2, { flow, indicator, next, offset, onError, parentIndent, startOnNewline }) {
      let spaceBefore = false;
      let atNewline = startOnNewline;
      let hasSpace = startOnNewline;
      let comment = "";
      let commentSep = "";
      let hasNewline = false;
      let reqSpace = false;
      let tab = null;
      let anchor = null;
      let tag = null;
      let newlineAfterProp = null;
      let comma = null;
      let found = null;
      let start = null;
      for (const token of tokens2) {
        if (reqSpace) {
          if (token.type !== "space" && token.type !== "newline" && token.type !== "comma")
            onError(token.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
          reqSpace = false;
        }
        if (tab) {
          if (atNewline && token.type !== "comment" && token.type !== "newline") {
            onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
          }
          tab = null;
        }
        switch (token.type) {
          case "space":
            if (!flow && (indicator !== "doc-start" || next?.type !== "flow-collection") && token.source.includes("	")) {
              tab = token;
            }
            hasSpace = true;
            break;
          case "comment": {
            if (!hasSpace)
              onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
            const cb = token.source.substring(1) || " ";
            if (!comment)
              comment = cb;
            else
              comment += commentSep + cb;
            commentSep = "";
            atNewline = false;
            break;
          }
          case "newline":
            if (atNewline) {
              if (comment)
                comment += token.source;
              else if (!found || indicator !== "seq-item-ind")
                spaceBefore = true;
            } else
              commentSep += token.source;
            atNewline = true;
            hasNewline = true;
            if (anchor || tag)
              newlineAfterProp = token;
            hasSpace = true;
            break;
          case "anchor":
            if (anchor)
              onError(token, "MULTIPLE_ANCHORS", "A node can have at most one anchor");
            if (token.source.endsWith(":"))
              onError(token.offset + token.source.length - 1, "BAD_ALIAS", "Anchor ending in : is ambiguous", true);
            anchor = token;
            start ?? (start = token.offset);
            atNewline = false;
            hasSpace = false;
            reqSpace = true;
            break;
          case "tag": {
            if (tag)
              onError(token, "MULTIPLE_TAGS", "A node can have at most one tag");
            tag = token;
            start ?? (start = token.offset);
            atNewline = false;
            hasSpace = false;
            reqSpace = true;
            break;
          }
          case indicator:
            if (anchor || tag)
              onError(token, "BAD_PROP_ORDER", `Anchors and tags must be after the ${token.source} indicator`);
            if (found)
              onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.source} in ${flow ?? "collection"}`);
            found = token;
            atNewline = indicator === "seq-item-ind" || indicator === "explicit-key-ind";
            hasSpace = false;
            break;
          case "comma":
            if (flow) {
              if (comma)
                onError(token, "UNEXPECTED_TOKEN", `Unexpected , in ${flow}`);
              comma = token;
              atNewline = false;
              hasSpace = false;
              break;
            }
          // else fallthrough
          default:
            onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.type} token`);
            atNewline = false;
            hasSpace = false;
        }
      }
      const last = tokens2[tokens2.length - 1];
      const end = last ? last.offset + last.source.length : offset;
      if (reqSpace && next && next.type !== "space" && next.type !== "newline" && next.type !== "comma" && (next.type !== "scalar" || next.source !== "")) {
        onError(next.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
      }
      if (tab && (atNewline && tab.indent <= parentIndent || next?.type === "block-map" || next?.type === "block-seq"))
        onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
      return {
        comma,
        found,
        spaceBefore,
        comment,
        hasNewline,
        anchor,
        tag,
        newlineAfterProp,
        end,
        start: start ?? end
      };
    }
    exports2.resolveProps = resolveProps;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-contains-newline.js
var require_util_contains_newline = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-contains-newline.js"(exports2) {
    "use strict";
    function containsNewline(key) {
      if (!key)
        return null;
      switch (key.type) {
        case "alias":
        case "scalar":
        case "double-quoted-scalar":
        case "single-quoted-scalar":
          if (key.source.includes("\n"))
            return true;
          if (key.end) {
            for (const st of key.end)
              if (st.type === "newline")
                return true;
          }
          return false;
        case "flow-collection":
          for (const it of key.items) {
            for (const st of it.start)
              if (st.type === "newline")
                return true;
            if (it.sep) {
              for (const st of it.sep)
                if (st.type === "newline")
                  return true;
            }
            if (containsNewline(it.key) || containsNewline(it.value))
              return true;
          }
          return false;
        default:
          return true;
      }
    }
    exports2.containsNewline = containsNewline;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-flow-indent-check.js
var require_util_flow_indent_check = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-flow-indent-check.js"(exports2) {
    "use strict";
    var utilContainsNewline = require_util_contains_newline();
    function flowIndentCheck(indent, fc, onError) {
      if (fc?.type === "flow-collection") {
        const end = fc.end[0];
        if (end.indent === indent && (end.source === "]" || end.source === "}") && utilContainsNewline.containsNewline(fc)) {
          const msg = "Flow end indicator should be more indented than parent";
          onError(end, "BAD_INDENT", msg, true);
        }
      }
    }
    exports2.flowIndentCheck = flowIndentCheck;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-map-includes.js
var require_util_map_includes = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-map-includes.js"(exports2) {
    "use strict";
    var identity = require_identity();
    function mapIncludes(ctx, items, search) {
      const { uniqueKeys } = ctx.options;
      if (uniqueKeys === false)
        return false;
      const isEqual = typeof uniqueKeys === "function" ? uniqueKeys : (a, b) => a === b || identity.isScalar(a) && identity.isScalar(b) && a.value === b.value;
      return items.some((pair) => isEqual(pair.key, search));
    }
    exports2.mapIncludes = mapIncludes;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-block-map.js
var require_resolve_block_map = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-block-map.js"(exports2) {
    "use strict";
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var resolveProps = require_resolve_props();
    var utilContainsNewline = require_util_contains_newline();
    var utilFlowIndentCheck = require_util_flow_indent_check();
    var utilMapIncludes = require_util_map_includes();
    var startColMsg = "All mapping items must start at the same column";
    function resolveBlockMap({ composeNode, composeEmptyNode }, ctx, bm, onError, tag) {
      const NodeClass = tag?.nodeClass ?? YAMLMap.YAMLMap;
      const map = new NodeClass(ctx.schema);
      if (ctx.atRoot)
        ctx.atRoot = false;
      let offset = bm.offset;
      let commentEnd = null;
      for (const collItem of bm.items) {
        const { start, key, sep: sep2, value } = collItem;
        const keyProps = resolveProps.resolveProps(start, {
          indicator: "explicit-key-ind",
          next: key ?? sep2?.[0],
          offset,
          onError,
          parentIndent: bm.indent,
          startOnNewline: true
        });
        const implicitKey = !keyProps.found;
        if (implicitKey) {
          if (key) {
            if (key.type === "block-seq")
              onError(offset, "BLOCK_AS_IMPLICIT_KEY", "A block sequence may not be used as an implicit map key");
            else if ("indent" in key && key.indent !== bm.indent)
              onError(offset, "BAD_INDENT", startColMsg);
          }
          if (!keyProps.anchor && !keyProps.tag && !sep2) {
            commentEnd = keyProps.end;
            if (keyProps.comment) {
              if (map.comment)
                map.comment += "\n" + keyProps.comment;
              else
                map.comment = keyProps.comment;
            }
            continue;
          }
          if (keyProps.newlineAfterProp || utilContainsNewline.containsNewline(key)) {
            onError(key ?? start[start.length - 1], "MULTILINE_IMPLICIT_KEY", "Implicit keys need to be on a single line");
          }
        } else if (keyProps.found?.indent !== bm.indent) {
          onError(offset, "BAD_INDENT", startColMsg);
        }
        ctx.atKey = true;
        const keyStart = keyProps.end;
        const keyNode = key ? composeNode(ctx, key, keyProps, onError) : composeEmptyNode(ctx, keyStart, start, null, keyProps, onError);
        if (ctx.schema.compat)
          utilFlowIndentCheck.flowIndentCheck(bm.indent, key, onError);
        ctx.atKey = false;
        if (utilMapIncludes.mapIncludes(ctx, map.items, keyNode))
          onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
        const valueProps = resolveProps.resolveProps(sep2 ?? [], {
          indicator: "map-value-ind",
          next: value,
          offset: keyNode.range[2],
          onError,
          parentIndent: bm.indent,
          startOnNewline: !key || key.type === "block-scalar"
        });
        offset = valueProps.end;
        if (valueProps.found) {
          if (implicitKey) {
            if (value?.type === "block-map" && !valueProps.hasNewline)
              onError(offset, "BLOCK_AS_IMPLICIT_KEY", "Nested mappings are not allowed in compact mappings");
            if (ctx.options.strict && keyProps.start < valueProps.found.offset - 1024)
              onError(keyNode.range, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit block mapping key");
          }
          const valueNode = value ? composeNode(ctx, value, valueProps, onError) : composeEmptyNode(ctx, offset, sep2, null, valueProps, onError);
          if (ctx.schema.compat)
            utilFlowIndentCheck.flowIndentCheck(bm.indent, value, onError);
          offset = valueNode.range[2];
          const pair = new Pair.Pair(keyNode, valueNode);
          if (ctx.options.keepSourceTokens)
            pair.srcToken = collItem;
          map.items.push(pair);
        } else {
          if (implicitKey)
            onError(keyNode.range, "MISSING_CHAR", "Implicit map keys need to be followed by map values");
          if (valueProps.comment) {
            if (keyNode.comment)
              keyNode.comment += "\n" + valueProps.comment;
            else
              keyNode.comment = valueProps.comment;
          }
          const pair = new Pair.Pair(keyNode);
          if (ctx.options.keepSourceTokens)
            pair.srcToken = collItem;
          map.items.push(pair);
        }
      }
      if (commentEnd && commentEnd < offset)
        onError(commentEnd, "IMPOSSIBLE", "Map comment with trailing content");
      map.range = [bm.offset, offset, commentEnd ?? offset];
      return map;
    }
    exports2.resolveBlockMap = resolveBlockMap;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-block-seq.js
var require_resolve_block_seq = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-block-seq.js"(exports2) {
    "use strict";
    var YAMLSeq = require_YAMLSeq();
    var resolveProps = require_resolve_props();
    var utilFlowIndentCheck = require_util_flow_indent_check();
    function resolveBlockSeq({ composeNode, composeEmptyNode }, ctx, bs, onError, tag) {
      const NodeClass = tag?.nodeClass ?? YAMLSeq.YAMLSeq;
      const seq = new NodeClass(ctx.schema);
      if (ctx.atRoot)
        ctx.atRoot = false;
      if (ctx.atKey)
        ctx.atKey = false;
      let offset = bs.offset;
      let commentEnd = null;
      for (const { start, value } of bs.items) {
        const props = resolveProps.resolveProps(start, {
          indicator: "seq-item-ind",
          next: value,
          offset,
          onError,
          parentIndent: bs.indent,
          startOnNewline: true
        });
        if (!props.found) {
          if (props.anchor || props.tag || value) {
            if (value?.type === "block-seq")
              onError(props.end, "BAD_INDENT", "All sequence items must start at the same column");
            else
              onError(offset, "MISSING_CHAR", "Sequence item without - indicator");
          } else {
            commentEnd = props.end;
            if (props.comment)
              seq.comment = props.comment;
            continue;
          }
        }
        const node = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, start, null, props, onError);
        if (ctx.schema.compat)
          utilFlowIndentCheck.flowIndentCheck(bs.indent, value, onError);
        offset = node.range[2];
        seq.items.push(node);
      }
      seq.range = [bs.offset, offset, commentEnd ?? offset];
      return seq;
    }
    exports2.resolveBlockSeq = resolveBlockSeq;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-end.js
var require_resolve_end = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-end.js"(exports2) {
    "use strict";
    function resolveEnd(end, offset, reqSpace, onError) {
      let comment = "";
      if (end) {
        let hasSpace = false;
        let sep2 = "";
        for (const token of end) {
          const { source, type } = token;
          switch (type) {
            case "space":
              hasSpace = true;
              break;
            case "comment": {
              if (reqSpace && !hasSpace)
                onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
              const cb = source.substring(1) || " ";
              if (!comment)
                comment = cb;
              else
                comment += sep2 + cb;
              sep2 = "";
              break;
            }
            case "newline":
              if (comment)
                sep2 += source;
              hasSpace = true;
              break;
            default:
              onError(token, "UNEXPECTED_TOKEN", `Unexpected ${type} at node end`);
          }
          offset += source.length;
        }
      }
      return { comment, offset };
    }
    exports2.resolveEnd = resolveEnd;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-flow-collection.js
var require_resolve_flow_collection = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-flow-collection.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var resolveEnd = require_resolve_end();
    var resolveProps = require_resolve_props();
    var utilContainsNewline = require_util_contains_newline();
    var utilMapIncludes = require_util_map_includes();
    var blockMsg = "Block collections are not allowed within flow collections";
    var isBlock = (token) => token && (token.type === "block-map" || token.type === "block-seq");
    function resolveFlowCollection({ composeNode, composeEmptyNode }, ctx, fc, onError, tag) {
      const isMap = fc.start.source === "{";
      const fcName = isMap ? "flow map" : "flow sequence";
      const NodeClass = tag?.nodeClass ?? (isMap ? YAMLMap.YAMLMap : YAMLSeq.YAMLSeq);
      const coll = new NodeClass(ctx.schema);
      coll.flow = true;
      const atRoot = ctx.atRoot;
      if (atRoot)
        ctx.atRoot = false;
      if (ctx.atKey)
        ctx.atKey = false;
      let offset = fc.offset + fc.start.source.length;
      for (let i = 0; i < fc.items.length; ++i) {
        const collItem = fc.items[i];
        const { start, key, sep: sep2, value } = collItem;
        const props = resolveProps.resolveProps(start, {
          flow: fcName,
          indicator: "explicit-key-ind",
          next: key ?? sep2?.[0],
          offset,
          onError,
          parentIndent: fc.indent,
          startOnNewline: false
        });
        if (!props.found) {
          if (!props.anchor && !props.tag && !sep2 && !value) {
            if (i === 0 && props.comma)
              onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
            else if (i < fc.items.length - 1)
              onError(props.start, "UNEXPECTED_TOKEN", `Unexpected empty item in ${fcName}`);
            if (props.comment) {
              if (coll.comment)
                coll.comment += "\n" + props.comment;
              else
                coll.comment = props.comment;
            }
            offset = props.end;
            continue;
          }
          if (!isMap && ctx.options.strict && utilContainsNewline.containsNewline(key))
            onError(
              key,
              // checked by containsNewline()
              "MULTILINE_IMPLICIT_KEY",
              "Implicit keys of flow sequence pairs need to be on a single line"
            );
        }
        if (i === 0) {
          if (props.comma)
            onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
        } else {
          if (!props.comma)
            onError(props.start, "MISSING_CHAR", `Missing , between ${fcName} items`);
          if (props.comment) {
            let prevItemComment = "";
            loop: for (const st of start) {
              switch (st.type) {
                case "comma":
                case "space":
                  break;
                case "comment":
                  prevItemComment = st.source.substring(1);
                  break loop;
                default:
                  break loop;
              }
            }
            if (prevItemComment) {
              let prev = coll.items[coll.items.length - 1];
              if (identity.isPair(prev))
                prev = prev.value ?? prev.key;
              if (prev.comment)
                prev.comment += "\n" + prevItemComment;
              else
                prev.comment = prevItemComment;
              props.comment = props.comment.substring(prevItemComment.length + 1);
            }
          }
        }
        if (!isMap && !sep2 && !props.found) {
          const valueNode = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, sep2, null, props, onError);
          coll.items.push(valueNode);
          offset = valueNode.range[2];
          if (isBlock(value))
            onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
        } else {
          ctx.atKey = true;
          const keyStart = props.end;
          const keyNode = key ? composeNode(ctx, key, props, onError) : composeEmptyNode(ctx, keyStart, start, null, props, onError);
          if (isBlock(key))
            onError(keyNode.range, "BLOCK_IN_FLOW", blockMsg);
          ctx.atKey = false;
          const valueProps = resolveProps.resolveProps(sep2 ?? [], {
            flow: fcName,
            indicator: "map-value-ind",
            next: value,
            offset: keyNode.range[2],
            onError,
            parentIndent: fc.indent,
            startOnNewline: false
          });
          if (valueProps.found) {
            if (!isMap && !props.found && ctx.options.strict) {
              if (sep2)
                for (const st of sep2) {
                  if (st === valueProps.found)
                    break;
                  if (st.type === "newline") {
                    onError(st, "MULTILINE_IMPLICIT_KEY", "Implicit keys of flow sequence pairs need to be on a single line");
                    break;
                  }
                }
              if (props.start < valueProps.found.offset - 1024)
                onError(valueProps.found, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit flow sequence key");
            }
          } else if (value) {
            if ("source" in value && value.source?.[0] === ":")
              onError(value, "MISSING_CHAR", `Missing space after : in ${fcName}`);
            else
              onError(valueProps.start, "MISSING_CHAR", `Missing , or : between ${fcName} items`);
          }
          const valueNode = value ? composeNode(ctx, value, valueProps, onError) : valueProps.found ? composeEmptyNode(ctx, valueProps.end, sep2, null, valueProps, onError) : null;
          if (valueNode) {
            if (isBlock(value))
              onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
          } else if (valueProps.comment) {
            if (keyNode.comment)
              keyNode.comment += "\n" + valueProps.comment;
            else
              keyNode.comment = valueProps.comment;
          }
          const pair = new Pair.Pair(keyNode, valueNode);
          if (ctx.options.keepSourceTokens)
            pair.srcToken = collItem;
          if (isMap) {
            const map = coll;
            if (utilMapIncludes.mapIncludes(ctx, map.items, keyNode))
              onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
            map.items.push(pair);
          } else {
            const map = new YAMLMap.YAMLMap(ctx.schema);
            map.flow = true;
            map.items.push(pair);
            const endRange = (valueNode ?? keyNode).range;
            map.range = [keyNode.range[0], endRange[1], endRange[2]];
            coll.items.push(map);
          }
          offset = valueNode ? valueNode.range[2] : valueProps.end;
        }
      }
      const expectedEnd = isMap ? "}" : "]";
      const [ce, ...ee] = fc.end;
      let cePos = offset;
      if (ce?.source === expectedEnd)
        cePos = ce.offset + ce.source.length;
      else {
        const name = fcName[0].toUpperCase() + fcName.substring(1);
        const msg = atRoot ? `${name} must end with a ${expectedEnd}` : `${name} in block collection must be sufficiently indented and end with a ${expectedEnd}`;
        onError(offset, atRoot ? "MISSING_CHAR" : "BAD_INDENT", msg);
        if (ce && ce.source.length !== 1)
          ee.unshift(ce);
      }
      if (ee.length > 0) {
        const end = resolveEnd.resolveEnd(ee, cePos, ctx.options.strict, onError);
        if (end.comment) {
          if (coll.comment)
            coll.comment += "\n" + end.comment;
          else
            coll.comment = end.comment;
        }
        coll.range = [fc.offset, cePos, end.offset];
      } else {
        coll.range = [fc.offset, cePos, cePos];
      }
      return coll;
    }
    exports2.resolveFlowCollection = resolveFlowCollection;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-collection.js
var require_compose_collection = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-collection.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var resolveBlockMap = require_resolve_block_map();
    var resolveBlockSeq = require_resolve_block_seq();
    var resolveFlowCollection = require_resolve_flow_collection();
    function resolveCollection(CN, ctx, token, onError, tagName, tag) {
      const coll = token.type === "block-map" ? resolveBlockMap.resolveBlockMap(CN, ctx, token, onError, tag) : token.type === "block-seq" ? resolveBlockSeq.resolveBlockSeq(CN, ctx, token, onError, tag) : resolveFlowCollection.resolveFlowCollection(CN, ctx, token, onError, tag);
      const Coll = coll.constructor;
      if (tagName === "!" || tagName === Coll.tagName) {
        coll.tag = Coll.tagName;
        return coll;
      }
      if (tagName)
        coll.tag = tagName;
      return coll;
    }
    function composeCollection(CN, ctx, token, props, onError) {
      const tagToken = props.tag;
      const tagName = !tagToken ? null : ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg));
      if (token.type === "block-seq") {
        const { anchor, newlineAfterProp: nl } = props;
        const lastProp = anchor && tagToken ? anchor.offset > tagToken.offset ? anchor : tagToken : anchor ?? tagToken;
        if (lastProp && (!nl || nl.offset < lastProp.offset)) {
          const message = "Missing newline after block sequence props";
          onError(lastProp, "MISSING_CHAR", message);
        }
      }
      const expType = token.type === "block-map" ? "map" : token.type === "block-seq" ? "seq" : token.start.source === "{" ? "map" : "seq";
      if (!tagToken || !tagName || tagName === "!" || tagName === YAMLMap.YAMLMap.tagName && expType === "map" || tagName === YAMLSeq.YAMLSeq.tagName && expType === "seq") {
        return resolveCollection(CN, ctx, token, onError, tagName);
      }
      let tag = ctx.schema.tags.find((t) => t.tag === tagName && t.collection === expType);
      if (!tag) {
        const kt = ctx.schema.knownTags[tagName];
        if (kt?.collection === expType) {
          ctx.schema.tags.push(Object.assign({}, kt, { default: false }));
          tag = kt;
        } else {
          if (kt) {
            onError(tagToken, "BAD_COLLECTION_TYPE", `${kt.tag} used for ${expType} collection, but expects ${kt.collection ?? "scalar"}`, true);
          } else {
            onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, true);
          }
          return resolveCollection(CN, ctx, token, onError, tagName);
        }
      }
      const coll = resolveCollection(CN, ctx, token, onError, tagName, tag);
      const res = tag.resolve?.(coll, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg), ctx.options) ?? coll;
      const node = identity.isNode(res) ? res : new Scalar.Scalar(res);
      node.range = coll.range;
      node.tag = tagName;
      if (tag?.format)
        node.format = tag.format;
      return node;
    }
    exports2.composeCollection = composeCollection;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-block-scalar.js
var require_resolve_block_scalar = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-block-scalar.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    function resolveBlockScalar(ctx, scalar, onError) {
      const start = scalar.offset;
      const header = parseBlockScalarHeader(scalar, ctx.options.strict, onError);
      if (!header)
        return { value: "", type: null, comment: "", range: [start, start, start] };
      const type = header.mode === ">" ? Scalar.Scalar.BLOCK_FOLDED : Scalar.Scalar.BLOCK_LITERAL;
      const lines = scalar.source ? splitLines(scalar.source) : [];
      let chompStart = lines.length;
      for (let i = lines.length - 1; i >= 0; --i) {
        const content = lines[i][1];
        if (content === "" || content === "\r")
          chompStart = i;
        else
          break;
      }
      if (chompStart === 0) {
        const value2 = header.chomp === "+" && lines.length > 0 ? "\n".repeat(Math.max(1, lines.length - 1)) : "";
        let end2 = start + header.length;
        if (scalar.source)
          end2 += scalar.source.length;
        return { value: value2, type, comment: header.comment, range: [start, end2, end2] };
      }
      let trimIndent = scalar.indent + header.indent;
      let offset = scalar.offset + header.length;
      let contentStart = 0;
      for (let i = 0; i < chompStart; ++i) {
        const [indent, content] = lines[i];
        if (content === "" || content === "\r") {
          if (header.indent === 0 && indent.length > trimIndent)
            trimIndent = indent.length;
        } else {
          if (indent.length < trimIndent) {
            const message = "Block scalars with more-indented leading empty lines must use an explicit indentation indicator";
            onError(offset + indent.length, "MISSING_CHAR", message);
          }
          if (header.indent === 0)
            trimIndent = indent.length;
          contentStart = i;
          if (trimIndent === 0 && !ctx.atRoot) {
            const message = "Block scalar values in collections must be indented";
            onError(offset, "BAD_INDENT", message);
          }
          break;
        }
        offset += indent.length + content.length + 1;
      }
      for (let i = lines.length - 1; i >= chompStart; --i) {
        if (lines[i][0].length > trimIndent)
          chompStart = i + 1;
      }
      let value = "";
      let sep2 = "";
      let prevMoreIndented = false;
      for (let i = 0; i < contentStart; ++i)
        value += lines[i][0].slice(trimIndent) + "\n";
      for (let i = contentStart; i < chompStart; ++i) {
        let [indent, content] = lines[i];
        offset += indent.length + content.length + 1;
        const crlf = content[content.length - 1] === "\r";
        if (crlf)
          content = content.slice(0, -1);
        if (content && indent.length < trimIndent) {
          const src = header.indent ? "explicit indentation indicator" : "first line";
          const message = `Block scalar lines must not be less indented than their ${src}`;
          onError(offset - content.length - (crlf ? 2 : 1), "BAD_INDENT", message);
          indent = "";
        }
        if (type === Scalar.Scalar.BLOCK_LITERAL) {
          value += sep2 + indent.slice(trimIndent) + content;
          sep2 = "\n";
        } else if (indent.length > trimIndent || content[0] === "	") {
          if (sep2 === " ")
            sep2 = "\n";
          else if (!prevMoreIndented && sep2 === "\n")
            sep2 = "\n\n";
          value += sep2 + indent.slice(trimIndent) + content;
          sep2 = "\n";
          prevMoreIndented = true;
        } else if (content === "") {
          if (sep2 === "\n")
            value += "\n";
          else
            sep2 = "\n";
        } else {
          value += sep2 + content;
          sep2 = " ";
          prevMoreIndented = false;
        }
      }
      switch (header.chomp) {
        case "-":
          break;
        case "+":
          for (let i = chompStart; i < lines.length; ++i)
            value += "\n" + lines[i][0].slice(trimIndent);
          if (value[value.length - 1] !== "\n")
            value += "\n";
          break;
        default:
          value += "\n";
      }
      const end = start + header.length + scalar.source.length;
      return { value, type, comment: header.comment, range: [start, end, end] };
    }
    function parseBlockScalarHeader({ offset, props }, strict, onError) {
      if (props[0].type !== "block-scalar-header") {
        onError(props[0], "IMPOSSIBLE", "Block scalar header not found");
        return null;
      }
      const { source } = props[0];
      const mode = source[0];
      let indent = 0;
      let chomp = "";
      let error2 = -1;
      for (let i = 1; i < source.length; ++i) {
        const ch = source[i];
        if (!chomp && (ch === "-" || ch === "+"))
          chomp = ch;
        else {
          const n = Number(ch);
          if (!indent && n)
            indent = n;
          else if (error2 === -1)
            error2 = offset + i;
        }
      }
      if (error2 !== -1)
        onError(error2, "UNEXPECTED_TOKEN", `Block scalar header includes extra characters: ${source}`);
      let hasSpace = false;
      let comment = "";
      let length = source.length;
      for (let i = 1; i < props.length; ++i) {
        const token = props[i];
        switch (token.type) {
          case "space":
            hasSpace = true;
          // fallthrough
          case "newline":
            length += token.source.length;
            break;
          case "comment":
            if (strict && !hasSpace) {
              const message = "Comments must be separated from other tokens by white space characters";
              onError(token, "MISSING_CHAR", message);
            }
            length += token.source.length;
            comment = token.source.substring(1);
            break;
          case "error":
            onError(token, "UNEXPECTED_TOKEN", token.message);
            length += token.source.length;
            break;
          /* istanbul ignore next should not happen */
          default: {
            const message = `Unexpected token in block scalar header: ${token.type}`;
            onError(token, "UNEXPECTED_TOKEN", message);
            const ts = token.source;
            if (ts && typeof ts === "string")
              length += ts.length;
          }
        }
      }
      return { mode, indent, chomp, comment, length };
    }
    function splitLines(source) {
      const split = source.split(/\n( *)/);
      const first = split[0];
      const m = first.match(/^( *)/);
      const line0 = m?.[1] ? [m[1], first.slice(m[1].length)] : ["", first];
      const lines = [line0];
      for (let i = 1; i < split.length; i += 2)
        lines.push([split[i], split[i + 1]]);
      return lines;
    }
    exports2.resolveBlockScalar = resolveBlockScalar;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-flow-scalar.js
var require_resolve_flow_scalar = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-flow-scalar.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var resolveEnd = require_resolve_end();
    function resolveFlowScalar(scalar, strict, onError) {
      const { offset, type, source, end } = scalar;
      let _type;
      let value;
      const _onError = (rel, code, msg) => onError(offset + rel, code, msg);
      switch (type) {
        case "scalar":
          _type = Scalar.Scalar.PLAIN;
          value = plainValue(source, _onError);
          break;
        case "single-quoted-scalar":
          _type = Scalar.Scalar.QUOTE_SINGLE;
          value = singleQuotedValue(source, _onError);
          break;
        case "double-quoted-scalar":
          _type = Scalar.Scalar.QUOTE_DOUBLE;
          value = doubleQuotedValue(source, _onError);
          break;
        /* istanbul ignore next should not happen */
        default:
          onError(scalar, "UNEXPECTED_TOKEN", `Expected a flow scalar value, but found: ${type}`);
          return {
            value: "",
            type: null,
            comment: "",
            range: [offset, offset + source.length, offset + source.length]
          };
      }
      const valueEnd = offset + source.length;
      const re = resolveEnd.resolveEnd(end, valueEnd, strict, onError);
      return {
        value,
        type: _type,
        comment: re.comment,
        range: [offset, valueEnd, re.offset]
      };
    }
    function plainValue(source, onError) {
      let badChar = "";
      switch (source[0]) {
        /* istanbul ignore next should not happen */
        case "	":
          badChar = "a tab character";
          break;
        case ",":
          badChar = "flow indicator character ,";
          break;
        case "%":
          badChar = "directive indicator character %";
          break;
        case "|":
        case ">": {
          badChar = `block scalar indicator ${source[0]}`;
          break;
        }
        case "@":
        case "`": {
          badChar = `reserved character ${source[0]}`;
          break;
        }
      }
      if (badChar)
        onError(0, "BAD_SCALAR_START", `Plain value cannot start with ${badChar}`);
      return unfoldLines(source);
    }
    function singleQuotedValue(source, onError) {
      if (source[source.length - 1] !== "'" || source.length === 1)
        onError(source.length, "MISSING_CHAR", "Missing closing 'quote");
      return unfoldLines(source.slice(1, -1)).replace(/''/g, "'");
    }
    function unfoldLines(source) {
      const line = /(.*?)\r?\n/sy;
      let match = line.exec(source);
      if (!match)
        return source;
      let trimEnd, trimBoth;
      try {
        trimEnd = new RegExp("(?<![ 	])[ 	]+$");
        trimBoth = new RegExp("^[ 	]+|(?<![ 	])[ 	]+$", "g");
      } catch {
        trimEnd = /[ \t]+$/;
        trimBoth = /^[ \t]+|[ \t]+$/g;
      }
      let res = match[1].replace(trimEnd, "");
      let sep2 = " ";
      let pos = line.lastIndex;
      while (match = line.exec(source)) {
        const lm = match[1].replace(trimBoth, "");
        if (lm === "") {
          if (sep2 === "\n")
            res += sep2;
          else
            sep2 = "\n";
        } else {
          res += sep2 + lm;
          sep2 = " ";
        }
        pos = line.lastIndex;
      }
      const last = /[ \t]*(.*)/sy;
      last.lastIndex = pos;
      match = last.exec(source);
      return res + sep2 + (match?.[1] ?? "");
    }
    function doubleQuotedValue(source, onError) {
      let res = "";
      for (let i = 1; i < source.length - 1; ++i) {
        const ch = source[i];
        if (ch === "\r" && source[i + 1] === "\n")
          continue;
        if (ch === "\n") {
          const { fold, offset } = foldNewline(source, i);
          res += fold;
          i = offset;
        } else if (ch === "\\") {
          let next = source[++i];
          const cc = escapeCodes[next];
          if (cc)
            res += cc;
          else if (next === "\n") {
            next = source[i + 1];
            while (next === " " || next === "	")
              next = source[++i + 1];
          } else if (next === "\r" && source[i + 1] === "\n") {
            next = source[++i + 1];
            while (next === " " || next === "	")
              next = source[++i + 1];
          } else if (next === "x" || next === "u" || next === "U") {
            const length = next === "x" ? 2 : next === "u" ? 4 : 8;
            res += parseCharCode(source, i + 1, length, onError);
            i += length;
          } else {
            const raw = source.substr(i - 1, 2);
            onError(i - 1, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
            res += raw;
          }
        } else if (ch === " " || ch === "	") {
          const wsStart = i;
          let next = source[i + 1];
          while (next === " " || next === "	")
            next = source[++i + 1];
          if (next !== "\n" && !(next === "\r" && source[i + 2] === "\n"))
            res += i > wsStart ? source.slice(wsStart, i + 1) : ch;
        } else {
          res += ch;
        }
      }
      if (source[source.length - 1] !== '"' || source.length === 1)
        onError(source.length, "MISSING_CHAR", 'Missing closing "quote');
      return res;
    }
    function foldNewline(source, offset) {
      let fold = "";
      let ch = source[offset + 1];
      while (ch === " " || ch === "	" || ch === "\n" || ch === "\r") {
        if (ch === "\r" && source[offset + 2] !== "\n")
          break;
        if (ch === "\n")
          fold += "\n";
        offset += 1;
        ch = source[offset + 1];
      }
      if (!fold)
        fold = " ";
      return { fold, offset };
    }
    var escapeCodes = {
      "0": "\0",
      // null character
      a: "\x07",
      // bell character
      b: "\b",
      // backspace
      e: "\x1B",
      // escape character
      f: "\f",
      // form feed
      n: "\n",
      // line feed
      r: "\r",
      // carriage return
      t: "	",
      // horizontal tab
      v: "\v",
      // vertical tab
      N: "\x85",
      // Unicode next line
      _: "\xA0",
      // Unicode non-breaking space
      L: "\u2028",
      // Unicode line separator
      P: "\u2029",
      // Unicode paragraph separator
      " ": " ",
      '"': '"',
      "/": "/",
      "\\": "\\",
      "	": "	"
    };
    function parseCharCode(source, offset, length, onError) {
      const cc = source.substr(offset, length);
      const ok = cc.length === length && /^[0-9a-fA-F]+$/.test(cc);
      const code = ok ? parseInt(cc, 16) : NaN;
      try {
        return String.fromCodePoint(code);
      } catch {
        const raw = source.substr(offset - 2, length + 2);
        onError(offset - 2, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
        return raw;
      }
    }
    exports2.resolveFlowScalar = resolveFlowScalar;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-scalar.js
var require_compose_scalar = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-scalar.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var resolveBlockScalar = require_resolve_block_scalar();
    var resolveFlowScalar = require_resolve_flow_scalar();
    function composeScalar(ctx, token, tagToken, onError) {
      const { value, type, comment, range } = token.type === "block-scalar" ? resolveBlockScalar.resolveBlockScalar(ctx, token, onError) : resolveFlowScalar.resolveFlowScalar(token, ctx.options.strict, onError);
      const tagName = tagToken ? ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg)) : null;
      let tag;
      if (ctx.options.stringKeys && ctx.atKey) {
        tag = ctx.schema[identity.SCALAR];
      } else if (tagName)
        tag = findScalarTagByName(ctx.schema, value, tagName, tagToken, onError);
      else if (token.type === "scalar")
        tag = findScalarTagByTest(ctx, value, token, onError);
      else
        tag = ctx.schema[identity.SCALAR];
      let scalar;
      try {
        const res = tag.resolve(value, (msg) => onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg), ctx.options);
        scalar = identity.isScalar(res) ? res : new Scalar.Scalar(res);
      } catch (error2) {
        const msg = error2 instanceof Error ? error2.message : String(error2);
        onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg);
        scalar = new Scalar.Scalar(value);
      }
      scalar.range = range;
      scalar.source = value;
      if (type)
        scalar.type = type;
      if (tagName)
        scalar.tag = tagName;
      if (tag.format)
        scalar.format = tag.format;
      if (comment)
        scalar.comment = comment;
      return scalar;
    }
    function findScalarTagByName(schema, value, tagName, tagToken, onError) {
      if (tagName === "!")
        return schema[identity.SCALAR];
      const matchWithTest = [];
      for (const tag of schema.tags) {
        if (!tag.collection && tag.tag === tagName) {
          if (tag.default && tag.test)
            matchWithTest.push(tag);
          else
            return tag;
        }
      }
      for (const tag of matchWithTest)
        if (tag.test?.test(value))
          return tag;
      const kt = schema.knownTags[tagName];
      if (kt && !kt.collection) {
        schema.tags.push(Object.assign({}, kt, { default: false, test: void 0 }));
        return kt;
      }
      onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, tagName !== "tag:yaml.org,2002:str");
      return schema[identity.SCALAR];
    }
    function findScalarTagByTest({ atKey, directives, schema }, value, token, onError) {
      const tag = schema.tags.find((tag2) => (tag2.default === true || atKey && tag2.default === "key") && tag2.test?.test(value)) || schema[identity.SCALAR];
      if (schema.compat) {
        const compat = schema.compat.find((tag2) => tag2.default && tag2.test?.test(value)) ?? schema[identity.SCALAR];
        if (tag.tag !== compat.tag) {
          const ts = directives.tagString(tag.tag);
          const cs = directives.tagString(compat.tag);
          const msg = `Value may be parsed as either ${ts} or ${cs}`;
          onError(token, "TAG_RESOLVE_FAILED", msg, true);
        }
      }
      return tag;
    }
    exports2.composeScalar = composeScalar;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-empty-scalar-position.js
var require_util_empty_scalar_position = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-empty-scalar-position.js"(exports2) {
    "use strict";
    function emptyScalarPosition(offset, before, pos) {
      if (before) {
        pos ?? (pos = before.length);
        for (let i = pos - 1; i >= 0; --i) {
          let st = before[i];
          switch (st.type) {
            case "space":
            case "comment":
            case "newline":
              offset -= st.source.length;
              continue;
          }
          st = before[++i];
          while (st?.type === "space") {
            offset += st.source.length;
            st = before[++i];
          }
          break;
        }
      }
      return offset;
    }
    exports2.emptyScalarPosition = emptyScalarPosition;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-node.js
var require_compose_node = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-node.js"(exports2) {
    "use strict";
    var Alias = require_Alias();
    var identity = require_identity();
    var composeCollection = require_compose_collection();
    var composeScalar = require_compose_scalar();
    var resolveEnd = require_resolve_end();
    var utilEmptyScalarPosition = require_util_empty_scalar_position();
    var CN = { composeNode, composeEmptyNode };
    function composeNode(ctx, token, props, onError) {
      const atKey = ctx.atKey;
      const { spaceBefore, comment, anchor, tag } = props;
      let node;
      let isSrcToken = true;
      switch (token.type) {
        case "alias":
          node = composeAlias(ctx, token, onError);
          if (anchor || tag)
            onError(token, "ALIAS_PROPS", "An alias node must not specify any properties");
          break;
        case "scalar":
        case "single-quoted-scalar":
        case "double-quoted-scalar":
        case "block-scalar":
          node = composeScalar.composeScalar(ctx, token, tag, onError);
          if (anchor)
            node.anchor = anchor.source.substring(1);
          break;
        case "block-map":
        case "block-seq":
        case "flow-collection":
          try {
            node = composeCollection.composeCollection(CN, ctx, token, props, onError);
            if (anchor)
              node.anchor = anchor.source.substring(1);
          } catch (error2) {
            const message = error2 instanceof Error ? error2.message : String(error2);
            onError(token, "RESOURCE_EXHAUSTION", message);
          }
          break;
        default: {
          const message = token.type === "error" ? token.message : `Unsupported token (type: ${token.type})`;
          onError(token, "UNEXPECTED_TOKEN", message);
          isSrcToken = false;
        }
      }
      node ?? (node = composeEmptyNode(ctx, token.offset, void 0, null, props, onError));
      if (anchor && node.anchor === "")
        onError(anchor, "BAD_ALIAS", "Anchor cannot be an empty string");
      if (atKey && ctx.options.stringKeys && (!identity.isScalar(node) || typeof node.value !== "string" || node.tag && node.tag !== "tag:yaml.org,2002:str")) {
        const msg = "With stringKeys, all keys must be strings";
        onError(tag ?? token, "NON_STRING_KEY", msg);
      }
      if (spaceBefore)
        node.spaceBefore = true;
      if (comment) {
        if (token.type === "scalar" && token.source === "")
          node.comment = comment;
        else
          node.commentBefore = comment;
      }
      if (ctx.options.keepSourceTokens && isSrcToken)
        node.srcToken = token;
      return node;
    }
    function composeEmptyNode(ctx, offset, before, pos, { spaceBefore, comment, anchor, tag, end }, onError) {
      const token = {
        type: "scalar",
        offset: utilEmptyScalarPosition.emptyScalarPosition(offset, before, pos),
        indent: -1,
        source: ""
      };
      const node = composeScalar.composeScalar(ctx, token, tag, onError);
      if (anchor) {
        node.anchor = anchor.source.substring(1);
        if (node.anchor === "")
          onError(anchor, "BAD_ALIAS", "Anchor cannot be an empty string");
      }
      if (spaceBefore)
        node.spaceBefore = true;
      if (comment) {
        node.comment = comment;
        node.range[2] = end;
      }
      return node;
    }
    function composeAlias({ options }, { offset, source, end }, onError) {
      const alias = new Alias.Alias(source.substring(1));
      if (alias.source === "")
        onError(offset, "BAD_ALIAS", "Alias cannot be an empty string");
      if (alias.source.endsWith(":"))
        onError(offset + source.length - 1, "BAD_ALIAS", "Alias ending in : is ambiguous", true);
      const valueEnd = offset + source.length;
      const re = resolveEnd.resolveEnd(end, valueEnd, options.strict, onError);
      alias.range = [offset, valueEnd, re.offset];
      if (re.comment)
        alias.comment = re.comment;
      return alias;
    }
    exports2.composeEmptyNode = composeEmptyNode;
    exports2.composeNode = composeNode;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-doc.js
var require_compose_doc = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-doc.js"(exports2) {
    "use strict";
    var Document = require_Document();
    var composeNode = require_compose_node();
    var resolveEnd = require_resolve_end();
    var resolveProps = require_resolve_props();
    function composeDoc(options, directives, { offset, start, value, end }, onError) {
      const opts = Object.assign({ _directives: directives }, options);
      const doc = new Document.Document(void 0, opts);
      const ctx = {
        atKey: false,
        atRoot: true,
        directives: doc.directives,
        options: doc.options,
        schema: doc.schema
      };
      const props = resolveProps.resolveProps(start, {
        indicator: "doc-start",
        next: value ?? end?.[0],
        offset,
        onError,
        parentIndent: 0,
        startOnNewline: true
      });
      if (props.found) {
        doc.directives.docStart = true;
        if (value && (value.type === "block-map" || value.type === "block-seq") && !props.hasNewline)
          onError(props.end, "MISSING_CHAR", "Block collection cannot start on same line with directives-end marker");
      }
      doc.contents = value ? composeNode.composeNode(ctx, value, props, onError) : composeNode.composeEmptyNode(ctx, props.end, start, null, props, onError);
      const contentEnd = doc.contents.range[2];
      const re = resolveEnd.resolveEnd(end, contentEnd, false, onError);
      if (re.comment)
        doc.comment = re.comment;
      doc.range = [offset, contentEnd, re.offset];
      return doc;
    }
    exports2.composeDoc = composeDoc;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/composer.js
var require_composer = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/composer.js"(exports2) {
    "use strict";
    var node_process = require("process");
    var directives = require_directives();
    var Document = require_Document();
    var errors = require_errors();
    var identity = require_identity();
    var composeDoc = require_compose_doc();
    var resolveEnd = require_resolve_end();
    function getErrorPos(src) {
      if (typeof src === "number")
        return [src, src + 1];
      if (Array.isArray(src))
        return src.length === 2 ? src : [src[0], src[1]];
      const { offset, source } = src;
      return [offset, offset + (typeof source === "string" ? source.length : 1)];
    }
    function parsePrelude(prelude) {
      let comment = "";
      let atComment = false;
      let afterEmptyLine = false;
      for (let i = 0; i < prelude.length; ++i) {
        const source = prelude[i];
        switch (source[0]) {
          case "#":
            comment += (comment === "" ? "" : afterEmptyLine ? "\n\n" : "\n") + (source.substring(1) || " ");
            atComment = true;
            afterEmptyLine = false;
            break;
          case "%":
            if (prelude[i + 1]?.[0] !== "#")
              i += 1;
            atComment = false;
            break;
          default:
            if (!atComment)
              afterEmptyLine = true;
            atComment = false;
        }
      }
      return { comment, afterEmptyLine };
    }
    var Composer = class {
      constructor(options = {}) {
        this.doc = null;
        this.atDirectives = false;
        this.prelude = [];
        this.errors = [];
        this.warnings = [];
        this.onError = (source, code, message, warning) => {
          const pos = getErrorPos(source);
          if (warning)
            this.warnings.push(new errors.YAMLWarning(pos, code, message));
          else
            this.errors.push(new errors.YAMLParseError(pos, code, message));
        };
        this.directives = new directives.Directives({ version: options.version || "1.2" });
        this.options = options;
      }
      decorate(doc, afterDoc) {
        const { comment, afterEmptyLine } = parsePrelude(this.prelude);
        if (comment) {
          const dc = doc.contents;
          if (afterDoc) {
            doc.comment = doc.comment ? `${doc.comment}
${comment}` : comment;
          } else if (afterEmptyLine || doc.directives.docStart || !dc) {
            doc.commentBefore = comment;
          } else if (identity.isCollection(dc) && !dc.flow && dc.items.length > 0) {
            let it = dc.items[0];
            if (identity.isPair(it))
              it = it.key;
            const cb = it.commentBefore;
            it.commentBefore = cb ? `${comment}
${cb}` : comment;
          } else {
            const cb = dc.commentBefore;
            dc.commentBefore = cb ? `${comment}
${cb}` : comment;
          }
        }
        if (afterDoc) {
          for (let i = 0; i < this.errors.length; ++i)
            doc.errors.push(this.errors[i]);
          for (let i = 0; i < this.warnings.length; ++i)
            doc.warnings.push(this.warnings[i]);
        } else {
          doc.errors = this.errors;
          doc.warnings = this.warnings;
        }
        this.prelude = [];
        this.errors = [];
        this.warnings = [];
      }
      /**
       * Current stream status information.
       *
       * Mostly useful at the end of input for an empty stream.
       */
      streamInfo() {
        return {
          comment: parsePrelude(this.prelude).comment,
          directives: this.directives,
          errors: this.errors,
          warnings: this.warnings
        };
      }
      /**
       * Compose tokens into documents.
       *
       * @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
       * @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
       */
      *compose(tokens2, forceDoc = false, endOffset = -1) {
        for (const token of tokens2)
          yield* this.next(token);
        yield* this.end(forceDoc, endOffset);
      }
      /** Advance the composer by one CST token. */
      *next(token) {
        if (node_process.env.LOG_STREAM)
          console.dir(token, { depth: null });
        switch (token.type) {
          case "directive":
            this.directives.add(token.source, (offset, message, warning) => {
              const pos = getErrorPos(token);
              pos[0] += offset;
              this.onError(pos, "BAD_DIRECTIVE", message, warning);
            });
            this.prelude.push(token.source);
            this.atDirectives = true;
            break;
          case "document": {
            const doc = composeDoc.composeDoc(this.options, this.directives, token, this.onError);
            if (this.atDirectives && !doc.directives.docStart)
              this.onError(token, "MISSING_CHAR", "Missing directives-end/doc-start indicator line");
            this.decorate(doc, false);
            if (this.doc)
              yield this.doc;
            this.doc = doc;
            this.atDirectives = false;
            break;
          }
          case "byte-order-mark":
          case "space":
            break;
          case "comment":
          case "newline":
            this.prelude.push(token.source);
            break;
          case "error": {
            const msg = token.source ? `${token.message}: ${JSON.stringify(token.source)}` : token.message;
            const error2 = new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", msg);
            if (this.atDirectives || !this.doc)
              this.errors.push(error2);
            else
              this.doc.errors.push(error2);
            break;
          }
          case "doc-end": {
            if (!this.doc) {
              const msg = "Unexpected doc-end without preceding document";
              this.errors.push(new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", msg));
              break;
            }
            this.doc.directives.docEnd = true;
            const end = resolveEnd.resolveEnd(token.end, token.offset + token.source.length, this.doc.options.strict, this.onError);
            this.decorate(this.doc, true);
            if (end.comment) {
              const dc = this.doc.comment;
              this.doc.comment = dc ? `${dc}
${end.comment}` : end.comment;
            }
            this.doc.range[2] = end.offset;
            break;
          }
          default:
            this.errors.push(new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", `Unsupported token ${token.type}`));
        }
      }
      /**
       * Call at end of input to yield any remaining document.
       *
       * @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
       * @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
       */
      *end(forceDoc = false, endOffset = -1) {
        if (this.doc) {
          this.decorate(this.doc, true);
          yield this.doc;
          this.doc = null;
        } else if (forceDoc) {
          const opts = Object.assign({ _directives: this.directives }, this.options);
          const doc = new Document.Document(void 0, opts);
          if (this.atDirectives)
            this.onError(endOffset, "MISSING_CHAR", "Missing directives-end indicator line");
          doc.range = [0, endOffset, endOffset];
          this.decorate(doc, false);
          yield doc;
        }
      }
    };
    exports2.Composer = Composer;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst-scalar.js
var require_cst_scalar = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst-scalar.js"(exports2) {
    "use strict";
    var resolveBlockScalar = require_resolve_block_scalar();
    var resolveFlowScalar = require_resolve_flow_scalar();
    var errors = require_errors();
    var stringifyString = require_stringifyString();
    function resolveAsScalar(token, strict = true, onError) {
      if (token) {
        const _onError = (pos, code, message) => {
          const offset = typeof pos === "number" ? pos : Array.isArray(pos) ? pos[0] : pos.offset;
          if (onError)
            onError(offset, code, message);
          else
            throw new errors.YAMLParseError([offset, offset + 1], code, message);
        };
        switch (token.type) {
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return resolveFlowScalar.resolveFlowScalar(token, strict, _onError);
          case "block-scalar":
            return resolveBlockScalar.resolveBlockScalar({ options: { strict } }, token, _onError);
        }
      }
      return null;
    }
    function createScalarToken(value, context) {
      const { implicitKey = false, indent, inFlow = false, offset = -1, type = "PLAIN" } = context;
      const source = stringifyString.stringifyString({ type, value }, {
        implicitKey,
        indent: indent > 0 ? " ".repeat(indent) : "",
        inFlow,
        options: { blockQuote: true, lineWidth: -1 }
      });
      const end = context.end ?? [
        { type: "newline", offset: -1, indent, source: "\n" }
      ];
      switch (source[0]) {
        case "|":
        case ">": {
          const he = source.indexOf("\n");
          const head = source.substring(0, he);
          const body = source.substring(he + 1) + "\n";
          const props = [
            { type: "block-scalar-header", offset, indent, source: head }
          ];
          if (!addEndtoBlockProps(props, end))
            props.push({ type: "newline", offset: -1, indent, source: "\n" });
          return { type: "block-scalar", offset, indent, props, source: body };
        }
        case '"':
          return { type: "double-quoted-scalar", offset, indent, source, end };
        case "'":
          return { type: "single-quoted-scalar", offset, indent, source, end };
        default:
          return { type: "scalar", offset, indent, source, end };
      }
    }
    function setScalarValue(token, value, context = {}) {
      let { afterKey = false, implicitKey = false, inFlow = false, type } = context;
      let indent = "indent" in token ? token.indent : null;
      if (afterKey && typeof indent === "number")
        indent += 2;
      if (!type)
        switch (token.type) {
          case "single-quoted-scalar":
            type = "QUOTE_SINGLE";
            break;
          case "double-quoted-scalar":
            type = "QUOTE_DOUBLE";
            break;
          case "block-scalar": {
            const header = token.props[0];
            if (header.type !== "block-scalar-header")
              throw new Error("Invalid block scalar header");
            type = header.source[0] === ">" ? "BLOCK_FOLDED" : "BLOCK_LITERAL";
            break;
          }
          default:
            type = "PLAIN";
        }
      const source = stringifyString.stringifyString({ type, value }, {
        implicitKey: implicitKey || indent === null,
        indent: indent !== null && indent > 0 ? " ".repeat(indent) : "",
        inFlow,
        options: { blockQuote: true, lineWidth: -1 }
      });
      switch (source[0]) {
        case "|":
        case ">":
          setBlockScalarValue(token, source);
          break;
        case '"':
          setFlowScalarValue(token, source, "double-quoted-scalar");
          break;
        case "'":
          setFlowScalarValue(token, source, "single-quoted-scalar");
          break;
        default:
          setFlowScalarValue(token, source, "scalar");
      }
    }
    function setBlockScalarValue(token, source) {
      const he = source.indexOf("\n");
      const head = source.substring(0, he);
      const body = source.substring(he + 1) + "\n";
      if (token.type === "block-scalar") {
        const header = token.props[0];
        if (header.type !== "block-scalar-header")
          throw new Error("Invalid block scalar header");
        header.source = head;
        token.source = body;
      } else {
        const { offset } = token;
        const indent = "indent" in token ? token.indent : -1;
        const props = [
          { type: "block-scalar-header", offset, indent, source: head }
        ];
        if (!addEndtoBlockProps(props, "end" in token ? token.end : void 0))
          props.push({ type: "newline", offset: -1, indent, source: "\n" });
        for (const key of Object.keys(token))
          if (key !== "type" && key !== "offset")
            delete token[key];
        Object.assign(token, { type: "block-scalar", indent, props, source: body });
      }
    }
    function addEndtoBlockProps(props, end) {
      if (end)
        for (const st of end)
          switch (st.type) {
            case "space":
            case "comment":
              props.push(st);
              break;
            case "newline":
              props.push(st);
              return true;
          }
      return false;
    }
    function setFlowScalarValue(token, source, type) {
      switch (token.type) {
        case "scalar":
        case "double-quoted-scalar":
        case "single-quoted-scalar":
          token.type = type;
          token.source = source;
          break;
        case "block-scalar": {
          const end = token.props.slice(1);
          let oa = source.length;
          if (token.props[0].type === "block-scalar-header")
            oa -= token.props[0].source.length;
          for (const tok of end)
            tok.offset += oa;
          delete token.props;
          Object.assign(token, { type, source, end });
          break;
        }
        case "block-map":
        case "block-seq": {
          const offset = token.offset + source.length;
          const nl = { type: "newline", offset, indent: token.indent, source: "\n" };
          delete token.items;
          Object.assign(token, { type, source, end: [nl] });
          break;
        }
        default: {
          const indent = "indent" in token ? token.indent : -1;
          const end = "end" in token && Array.isArray(token.end) ? token.end.filter((st) => st.type === "space" || st.type === "comment" || st.type === "newline") : [];
          for (const key of Object.keys(token))
            if (key !== "type" && key !== "offset")
              delete token[key];
          Object.assign(token, { type, indent, source, end });
        }
      }
    }
    exports2.createScalarToken = createScalarToken;
    exports2.resolveAsScalar = resolveAsScalar;
    exports2.setScalarValue = setScalarValue;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst-stringify.js
var require_cst_stringify = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst-stringify.js"(exports2) {
    "use strict";
    var stringify = (cst) => "type" in cst ? stringifyToken(cst) : stringifyItem(cst);
    function stringifyToken(token) {
      switch (token.type) {
        case "block-scalar": {
          let res = "";
          for (const tok of token.props)
            res += stringifyToken(tok);
          return res + token.source;
        }
        case "block-map":
        case "block-seq": {
          let res = "";
          for (const item of token.items)
            res += stringifyItem(item);
          return res;
        }
        case "flow-collection": {
          let res = token.start.source;
          for (const item of token.items)
            res += stringifyItem(item);
          for (const st of token.end)
            res += st.source;
          return res;
        }
        case "document": {
          let res = stringifyItem(token);
          if (token.end)
            for (const st of token.end)
              res += st.source;
          return res;
        }
        default: {
          let res = token.source;
          if ("end" in token && token.end)
            for (const st of token.end)
              res += st.source;
          return res;
        }
      }
    }
    function stringifyItem({ start, key, sep: sep2, value }) {
      let res = "";
      for (const st of start)
        res += st.source;
      if (key)
        res += stringifyToken(key);
      if (sep2)
        for (const st of sep2)
          res += st.source;
      if (value)
        res += stringifyToken(value);
      return res;
    }
    exports2.stringify = stringify;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst-visit.js
var require_cst_visit = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst-visit.js"(exports2) {
    "use strict";
    var BREAK = /* @__PURE__ */ Symbol("break visit");
    var SKIP = /* @__PURE__ */ Symbol("skip children");
    var REMOVE = /* @__PURE__ */ Symbol("remove item");
    function visit(cst, visitor) {
      if ("type" in cst && cst.type === "document")
        cst = { start: cst.start, value: cst.value };
      _visit(Object.freeze([]), cst, visitor);
    }
    visit.BREAK = BREAK;
    visit.SKIP = SKIP;
    visit.REMOVE = REMOVE;
    visit.itemAtPath = (cst, path) => {
      let item = cst;
      for (const [field, index] of path) {
        const tok = item?.[field];
        if (tok && "items" in tok) {
          item = tok.items[index];
        } else
          return void 0;
      }
      return item;
    };
    visit.parentCollection = (cst, path) => {
      const parent = visit.itemAtPath(cst, path.slice(0, -1));
      const field = path[path.length - 1][0];
      const coll = parent?.[field];
      if (coll && "items" in coll)
        return coll;
      throw new Error("Parent collection not found");
    };
    function _visit(path, item, visitor) {
      let ctrl = visitor(item, path);
      if (typeof ctrl === "symbol")
        return ctrl;
      for (const field of ["key", "value"]) {
        const token = item[field];
        if (token && "items" in token) {
          for (let i = 0; i < token.items.length; ++i) {
            const ci = _visit(Object.freeze(path.concat([[field, i]])), token.items[i], visitor);
            if (typeof ci === "number")
              i = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              token.items.splice(i, 1);
              i -= 1;
            }
          }
          if (typeof ctrl === "function" && field === "key")
            ctrl = ctrl(item, path);
        }
      }
      return typeof ctrl === "function" ? ctrl(item, path) : ctrl;
    }
    exports2.visit = visit;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst.js
var require_cst = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst.js"(exports2) {
    "use strict";
    var cstScalar = require_cst_scalar();
    var cstStringify = require_cst_stringify();
    var cstVisit = require_cst_visit();
    var BOM = "\uFEFF";
    var DOCUMENT = "";
    var FLOW_END = "";
    var SCALAR = "";
    var isCollection = (token) => !!token && "items" in token;
    var isScalar = (token) => !!token && (token.type === "scalar" || token.type === "single-quoted-scalar" || token.type === "double-quoted-scalar" || token.type === "block-scalar");
    function prettyToken(token) {
      switch (token) {
        case BOM:
          return "<BOM>";
        case DOCUMENT:
          return "<DOC>";
        case FLOW_END:
          return "<FLOW_END>";
        case SCALAR:
          return "<SCALAR>";
        default:
          return JSON.stringify(token);
      }
    }
    function tokenType(source) {
      switch (source) {
        case BOM:
          return "byte-order-mark";
        case DOCUMENT:
          return "doc-mode";
        case FLOW_END:
          return "flow-error-end";
        case SCALAR:
          return "scalar";
        case "---":
          return "doc-start";
        case "...":
          return "doc-end";
        case "":
        case "\n":
        case "\r\n":
          return "newline";
        case "-":
          return "seq-item-ind";
        case "?":
          return "explicit-key-ind";
        case ":":
          return "map-value-ind";
        case "{":
          return "flow-map-start";
        case "}":
          return "flow-map-end";
        case "[":
          return "flow-seq-start";
        case "]":
          return "flow-seq-end";
        case ",":
          return "comma";
      }
      switch (source[0]) {
        case " ":
        case "	":
          return "space";
        case "#":
          return "comment";
        case "%":
          return "directive-line";
        case "*":
          return "alias";
        case "&":
          return "anchor";
        case "!":
          return "tag";
        case "'":
          return "single-quoted-scalar";
        case '"':
          return "double-quoted-scalar";
        case "|":
        case ">":
          return "block-scalar-header";
      }
      return null;
    }
    exports2.createScalarToken = cstScalar.createScalarToken;
    exports2.resolveAsScalar = cstScalar.resolveAsScalar;
    exports2.setScalarValue = cstScalar.setScalarValue;
    exports2.stringify = cstStringify.stringify;
    exports2.visit = cstVisit.visit;
    exports2.BOM = BOM;
    exports2.DOCUMENT = DOCUMENT;
    exports2.FLOW_END = FLOW_END;
    exports2.SCALAR = SCALAR;
    exports2.isCollection = isCollection;
    exports2.isScalar = isScalar;
    exports2.prettyToken = prettyToken;
    exports2.tokenType = tokenType;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/lexer.js
var require_lexer = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/lexer.js"(exports2) {
    "use strict";
    var cst = require_cst();
    function isEmpty(ch) {
      switch (ch) {
        case void 0:
        case " ":
        case "\n":
        case "\r":
        case "	":
          return true;
        default:
          return false;
      }
    }
    var hexDigits = new Set("0123456789ABCDEFabcdef");
    var tagChars = new Set("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-#;/?:@&=+$_.!~*'()");
    var flowIndicatorChars = new Set(",[]{}");
    var invalidAnchorChars = new Set(" ,[]{}\n\r	");
    var isNotAnchorChar = (ch) => !ch || invalidAnchorChars.has(ch);
    var Lexer = class {
      constructor() {
        this.atEnd = false;
        this.blockScalarIndent = -1;
        this.blockScalarKeep = false;
        this.buffer = "";
        this.flowKey = false;
        this.flowLevel = 0;
        this.indentNext = 0;
        this.indentValue = 0;
        this.lineEndPos = null;
        this.next = null;
        this.pos = 0;
      }
      /**
       * Generate YAML tokens from the `source` string. If `incomplete`,
       * a part of the last line may be left as a buffer for the next call.
       *
       * @returns A generator of lexical tokens
       */
      *lex(source, incomplete = false) {
        if (source) {
          if (typeof source !== "string")
            throw TypeError("source is not a string");
          this.buffer = this.buffer ? this.buffer + source : source;
          this.lineEndPos = null;
        }
        this.atEnd = !incomplete;
        let next = this.next ?? "stream";
        while (next && (incomplete || this.hasChars(1)))
          next = yield* this.parseNext(next);
      }
      atLineEnd() {
        let i = this.pos;
        let ch = this.buffer[i];
        while (ch === " " || ch === "	")
          ch = this.buffer[++i];
        if (!ch || ch === "#" || ch === "\n")
          return true;
        if (ch === "\r")
          return this.buffer[i + 1] === "\n";
        return false;
      }
      charAt(n) {
        return this.buffer[this.pos + n];
      }
      continueScalar(offset) {
        let ch = this.buffer[offset];
        if (this.indentNext > 0) {
          let indent = 0;
          while (ch === " ")
            ch = this.buffer[++indent + offset];
          if (ch === "\r") {
            const next = this.buffer[indent + offset + 1];
            if (next === "\n" || !next && !this.atEnd)
              return offset + indent + 1;
          }
          return ch === "\n" || indent >= this.indentNext || !ch && !this.atEnd ? offset + indent : -1;
        }
        if (ch === "-" || ch === ".") {
          const dt = this.buffer.substr(offset, 3);
          if ((dt === "---" || dt === "...") && isEmpty(this.buffer[offset + 3]))
            return -1;
        }
        return offset;
      }
      getLine() {
        let end = this.lineEndPos;
        if (typeof end !== "number" || end !== -1 && end < this.pos) {
          end = this.buffer.indexOf("\n", this.pos);
          this.lineEndPos = end;
        }
        if (end === -1)
          return this.atEnd ? this.buffer.substring(this.pos) : null;
        if (this.buffer[end - 1] === "\r")
          end -= 1;
        return this.buffer.substring(this.pos, end);
      }
      hasChars(n) {
        return this.pos + n <= this.buffer.length;
      }
      setNext(state) {
        this.buffer = this.buffer.substring(this.pos);
        this.pos = 0;
        this.lineEndPos = null;
        this.next = state;
        return null;
      }
      peek(n) {
        return this.buffer.substr(this.pos, n);
      }
      *parseNext(next) {
        switch (next) {
          case "stream":
            return yield* this.parseStream();
          case "line-start":
            return yield* this.parseLineStart();
          case "block-start":
            return yield* this.parseBlockStart();
          case "doc":
            return yield* this.parseDocument();
          case "flow":
            return yield* this.parseFlowCollection();
          case "quoted-scalar":
            return yield* this.parseQuotedScalar();
          case "block-scalar":
            return yield* this.parseBlockScalar();
          case "plain-scalar":
            return yield* this.parsePlainScalar();
        }
      }
      *parseStream() {
        let line = this.getLine();
        if (line === null)
          return this.setNext("stream");
        if (line[0] === cst.BOM) {
          yield* this.pushCount(1);
          line = line.substring(1);
        }
        if (line[0] === "%") {
          let dirEnd = line.length;
          let cs = line.indexOf("#");
          while (cs !== -1) {
            const ch = line[cs - 1];
            if (ch === " " || ch === "	") {
              dirEnd = cs - 1;
              break;
            } else {
              cs = line.indexOf("#", cs + 1);
            }
          }
          while (true) {
            const ch = line[dirEnd - 1];
            if (ch === " " || ch === "	")
              dirEnd -= 1;
            else
              break;
          }
          const n = (yield* this.pushCount(dirEnd)) + (yield* this.pushSpaces(true));
          yield* this.pushCount(line.length - n);
          this.pushNewline();
          return "stream";
        }
        if (this.atLineEnd()) {
          const sp = yield* this.pushSpaces(true);
          yield* this.pushCount(line.length - sp);
          yield* this.pushNewline();
          return "stream";
        }
        yield cst.DOCUMENT;
        return yield* this.parseLineStart();
      }
      *parseLineStart() {
        const ch = this.charAt(0);
        if (!ch && !this.atEnd)
          return this.setNext("line-start");
        if (ch === "-" || ch === ".") {
          if (!this.atEnd && !this.hasChars(4))
            return this.setNext("line-start");
          const s = this.peek(3);
          if ((s === "---" || s === "...") && isEmpty(this.charAt(3))) {
            yield* this.pushCount(3);
            this.indentValue = 0;
            this.indentNext = 0;
            return s === "---" ? "doc" : "stream";
          }
        }
        this.indentValue = yield* this.pushSpaces(false);
        if (this.indentNext > this.indentValue && !isEmpty(this.charAt(1)))
          this.indentNext = this.indentValue;
        return yield* this.parseBlockStart();
      }
      *parseBlockStart() {
        const [ch0, ch1] = this.peek(2);
        if (!ch1 && !this.atEnd)
          return this.setNext("block-start");
        if ((ch0 === "-" || ch0 === "?" || ch0 === ":") && isEmpty(ch1)) {
          const n = (yield* this.pushCount(1)) + (yield* this.pushSpaces(true));
          this.indentNext = this.indentValue + 1;
          this.indentValue += n;
          return "block-start";
        }
        return "doc";
      }
      *parseDocument() {
        yield* this.pushSpaces(true);
        const line = this.getLine();
        if (line === null)
          return this.setNext("doc");
        let n = yield* this.pushIndicators();
        switch (line[n]) {
          case "#":
            yield* this.pushCount(line.length - n);
          // fallthrough
          case void 0:
            yield* this.pushNewline();
            return yield* this.parseLineStart();
          case "{":
          case "[":
            yield* this.pushCount(1);
            this.flowKey = false;
            this.flowLevel = 1;
            return "flow";
          case "}":
          case "]":
            yield* this.pushCount(1);
            return "doc";
          case "*":
            yield* this.pushUntil(isNotAnchorChar);
            return "doc";
          case '"':
          case "'":
            return yield* this.parseQuotedScalar();
          case "|":
          case ">":
            n += yield* this.parseBlockScalarHeader();
            n += yield* this.pushSpaces(true);
            yield* this.pushCount(line.length - n);
            yield* this.pushNewline();
            return yield* this.parseBlockScalar();
          default:
            return yield* this.parsePlainScalar();
        }
      }
      *parseFlowCollection() {
        let nl, sp;
        let indent = -1;
        do {
          nl = yield* this.pushNewline();
          if (nl > 0) {
            sp = yield* this.pushSpaces(false);
            this.indentValue = indent = sp;
          } else {
            sp = 0;
          }
          sp += yield* this.pushSpaces(true);
        } while (nl + sp > 0);
        const line = this.getLine();
        if (line === null)
          return this.setNext("flow");
        if (indent !== -1 && indent < this.indentNext && line[0] !== "#" || indent === 0 && (line.startsWith("---") || line.startsWith("...")) && isEmpty(line[3])) {
          const atFlowEndMarker = indent === this.indentNext - 1 && this.flowLevel === 1 && (line[0] === "]" || line[0] === "}");
          if (!atFlowEndMarker) {
            this.flowLevel = 0;
            yield cst.FLOW_END;
            return yield* this.parseLineStart();
          }
        }
        let n = 0;
        while (line[n] === ",") {
          n += yield* this.pushCount(1);
          n += yield* this.pushSpaces(true);
          this.flowKey = false;
        }
        n += yield* this.pushIndicators();
        switch (line[n]) {
          case void 0:
            return "flow";
          case "#":
            yield* this.pushCount(line.length - n);
            return "flow";
          case "{":
          case "[":
            yield* this.pushCount(1);
            this.flowKey = false;
            this.flowLevel += 1;
            return "flow";
          case "}":
          case "]":
            yield* this.pushCount(1);
            this.flowKey = true;
            this.flowLevel -= 1;
            return this.flowLevel ? "flow" : "doc";
          case "*":
            yield* this.pushUntil(isNotAnchorChar);
            return "flow";
          case '"':
          case "'":
            this.flowKey = true;
            return yield* this.parseQuotedScalar();
          case ":": {
            const next = this.charAt(1);
            if (this.flowKey || isEmpty(next) || next === ",") {
              this.flowKey = false;
              yield* this.pushCount(1);
              yield* this.pushSpaces(true);
              return "flow";
            }
          }
          // fallthrough
          default:
            this.flowKey = false;
            return yield* this.parsePlainScalar();
        }
      }
      *parseQuotedScalar() {
        const quote = this.charAt(0);
        let end = this.buffer.indexOf(quote, this.pos + 1);
        if (quote === "'") {
          while (end !== -1 && this.buffer[end + 1] === "'")
            end = this.buffer.indexOf("'", end + 2);
        } else {
          while (end !== -1) {
            let n = 0;
            while (this.buffer[end - 1 - n] === "\\")
              n += 1;
            if (n % 2 === 0)
              break;
            end = this.buffer.indexOf('"', end + 1);
          }
        }
        const qb = this.buffer.substring(0, end);
        let nl = qb.indexOf("\n", this.pos);
        if (nl !== -1) {
          while (nl !== -1) {
            const cs = this.continueScalar(nl + 1);
            if (cs === -1)
              break;
            nl = qb.indexOf("\n", cs);
          }
          if (nl !== -1) {
            end = nl - (qb[nl - 1] === "\r" ? 2 : 1);
          }
        }
        if (end === -1) {
          if (!this.atEnd)
            return this.setNext("quoted-scalar");
          end = this.buffer.length;
        }
        yield* this.pushToIndex(end + 1, false);
        return this.flowLevel ? "flow" : "doc";
      }
      *parseBlockScalarHeader() {
        this.blockScalarIndent = -1;
        this.blockScalarKeep = false;
        let i = this.pos;
        while (true) {
          const ch = this.buffer[++i];
          if (ch === "+")
            this.blockScalarKeep = true;
          else if (ch > "0" && ch <= "9")
            this.blockScalarIndent = Number(ch) - 1;
          else if (ch !== "-")
            break;
        }
        return yield* this.pushUntil((ch) => isEmpty(ch) || ch === "#");
      }
      *parseBlockScalar() {
        let nl = this.pos - 1;
        let indent = 0;
        let ch;
        loop: for (let i2 = this.pos; ch = this.buffer[i2]; ++i2) {
          switch (ch) {
            case " ":
              indent += 1;
              break;
            case "\n":
              nl = i2;
              indent = 0;
              break;
            case "\r": {
              const next = this.buffer[i2 + 1];
              if (!next && !this.atEnd)
                return this.setNext("block-scalar");
              if (next === "\n")
                break;
            }
            // fallthrough
            default:
              break loop;
          }
        }
        if (!ch && !this.atEnd)
          return this.setNext("block-scalar");
        if (indent >= this.indentNext) {
          if (this.blockScalarIndent === -1)
            this.indentNext = indent;
          else {
            this.indentNext = this.blockScalarIndent + (this.indentNext === 0 ? 1 : this.indentNext);
          }
          do {
            const cs = this.continueScalar(nl + 1);
            if (cs === -1)
              break;
            nl = this.buffer.indexOf("\n", cs);
          } while (nl !== -1);
          if (nl === -1) {
            if (!this.atEnd)
              return this.setNext("block-scalar");
            nl = this.buffer.length;
          }
        }
        let i = nl + 1;
        ch = this.buffer[i];
        while (ch === " ")
          ch = this.buffer[++i];
        if (ch === "	") {
          while (ch === "	" || ch === " " || ch === "\r" || ch === "\n")
            ch = this.buffer[++i];
          nl = i - 1;
        } else if (!this.blockScalarKeep) {
          do {
            let i2 = nl - 1;
            let ch2 = this.buffer[i2];
            if (ch2 === "\r")
              ch2 = this.buffer[--i2];
            const lastChar = i2;
            while (ch2 === " ")
              ch2 = this.buffer[--i2];
            if (ch2 === "\n" && i2 >= this.pos && i2 + 1 + indent > lastChar)
              nl = i2;
            else
              break;
          } while (true);
        }
        yield cst.SCALAR;
        yield* this.pushToIndex(nl + 1, true);
        return yield* this.parseLineStart();
      }
      *parsePlainScalar() {
        const inFlow = this.flowLevel > 0;
        let end = this.pos - 1;
        let i = this.pos - 1;
        let ch;
        while (ch = this.buffer[++i]) {
          if (ch === ":") {
            const next = this.buffer[i + 1];
            if (isEmpty(next) || inFlow && flowIndicatorChars.has(next))
              break;
            end = i;
          } else if (isEmpty(ch)) {
            let next = this.buffer[i + 1];
            if (ch === "\r") {
              if (next === "\n") {
                i += 1;
                ch = "\n";
                next = this.buffer[i + 1];
              } else
                end = i;
            }
            if (next === "#" || inFlow && flowIndicatorChars.has(next))
              break;
            if (ch === "\n") {
              const cs = this.continueScalar(i + 1);
              if (cs === -1)
                break;
              i = Math.max(i, cs - 2);
            }
          } else {
            if (inFlow && flowIndicatorChars.has(ch))
              break;
            end = i;
          }
        }
        if (!ch && !this.atEnd)
          return this.setNext("plain-scalar");
        yield cst.SCALAR;
        yield* this.pushToIndex(end + 1, true);
        return inFlow ? "flow" : "doc";
      }
      *pushCount(n) {
        if (n > 0) {
          yield this.buffer.substr(this.pos, n);
          this.pos += n;
          return n;
        }
        return 0;
      }
      *pushToIndex(i, allowEmpty) {
        const s = this.buffer.slice(this.pos, i);
        if (s) {
          yield s;
          this.pos += s.length;
          return s.length;
        } else if (allowEmpty)
          yield "";
        return 0;
      }
      *pushIndicators() {
        let n = 0;
        loop: while (true) {
          switch (this.charAt(0)) {
            case "!":
              n += yield* this.pushTag();
              n += yield* this.pushSpaces(true);
              continue loop;
            case "&":
              n += yield* this.pushUntil(isNotAnchorChar);
              n += yield* this.pushSpaces(true);
              continue loop;
            case "-":
            // this is an error
            case "?":
            // this is an error outside flow collections
            case ":": {
              const inFlow = this.flowLevel > 0;
              const ch1 = this.charAt(1);
              if (isEmpty(ch1) || inFlow && flowIndicatorChars.has(ch1)) {
                if (!inFlow)
                  this.indentNext = this.indentValue + 1;
                else if (this.flowKey)
                  this.flowKey = false;
                n += yield* this.pushCount(1);
                n += yield* this.pushSpaces(true);
                continue loop;
              }
            }
          }
          break loop;
        }
        return n;
      }
      *pushTag() {
        if (this.charAt(1) === "<") {
          let i = this.pos + 2;
          let ch = this.buffer[i];
          while (!isEmpty(ch) && ch !== ">")
            ch = this.buffer[++i];
          return yield* this.pushToIndex(ch === ">" ? i + 1 : i, false);
        } else {
          let i = this.pos + 1;
          let ch = this.buffer[i];
          while (ch) {
            if (tagChars.has(ch))
              ch = this.buffer[++i];
            else if (ch === "%" && hexDigits.has(this.buffer[i + 1]) && hexDigits.has(this.buffer[i + 2])) {
              ch = this.buffer[i += 3];
            } else
              break;
          }
          return yield* this.pushToIndex(i, false);
        }
      }
      *pushNewline() {
        const ch = this.buffer[this.pos];
        if (ch === "\n")
          return yield* this.pushCount(1);
        else if (ch === "\r" && this.charAt(1) === "\n")
          return yield* this.pushCount(2);
        else
          return 0;
      }
      *pushSpaces(allowTabs) {
        let i = this.pos - 1;
        let ch;
        do {
          ch = this.buffer[++i];
        } while (ch === " " || allowTabs && ch === "	");
        const n = i - this.pos;
        if (n > 0) {
          yield this.buffer.substr(this.pos, n);
          this.pos = i;
        }
        return n;
      }
      *pushUntil(test) {
        let i = this.pos;
        let ch = this.buffer[i];
        while (!test(ch))
          ch = this.buffer[++i];
        return yield* this.pushToIndex(i, false);
      }
    };
    exports2.Lexer = Lexer;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/line-counter.js
var require_line_counter = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/line-counter.js"(exports2) {
    "use strict";
    var LineCounter = class {
      constructor() {
        this.lineStarts = [];
        this.addNewLine = (offset) => this.lineStarts.push(offset);
        this.linePos = (offset) => {
          let low = 0;
          let high = this.lineStarts.length;
          while (low < high) {
            const mid = low + high >> 1;
            if (this.lineStarts[mid] < offset)
              low = mid + 1;
            else
              high = mid;
          }
          if (this.lineStarts[low] === offset)
            return { line: low + 1, col: 1 };
          if (low === 0)
            return { line: 0, col: offset };
          const start = this.lineStarts[low - 1];
          return { line: low, col: offset - start + 1 };
        };
      }
    };
    exports2.LineCounter = LineCounter;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/parser.js
var require_parser = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/parser.js"(exports2) {
    "use strict";
    var node_process = require("process");
    var cst = require_cst();
    var lexer = require_lexer();
    function includesToken(list2, type) {
      for (let i = 0; i < list2.length; ++i)
        if (list2[i].type === type)
          return true;
      return false;
    }
    function findNonEmptyIndex(list2) {
      for (let i = 0; i < list2.length; ++i) {
        switch (list2[i].type) {
          case "space":
          case "comment":
          case "newline":
            break;
          default:
            return i;
        }
      }
      return -1;
    }
    function isFlowToken(token) {
      switch (token?.type) {
        case "alias":
        case "scalar":
        case "single-quoted-scalar":
        case "double-quoted-scalar":
        case "flow-collection":
          return true;
        default:
          return false;
      }
    }
    function getPrevProps(parent) {
      switch (parent.type) {
        case "document":
          return parent.start;
        case "block-map": {
          const it = parent.items[parent.items.length - 1];
          return it.sep ?? it.start;
        }
        case "block-seq":
          return parent.items[parent.items.length - 1].start;
        /* istanbul ignore next should not happen */
        default:
          return [];
      }
    }
    function getFirstKeyStartProps(prev) {
      if (prev.length === 0)
        return [];
      let i = prev.length;
      loop: while (--i >= 0) {
        switch (prev[i].type) {
          case "doc-start":
          case "explicit-key-ind":
          case "map-value-ind":
          case "seq-item-ind":
          case "newline":
            break loop;
        }
      }
      while (prev[++i]?.type === "space") {
      }
      return prev.splice(i, prev.length);
    }
    function arrayPushArray(target, source) {
      if (source.length < 1e5)
        Array.prototype.push.apply(target, source);
      else
        for (let i = 0; i < source.length; ++i)
          target.push(source[i]);
    }
    function fixFlowSeqItems(fc) {
      if (fc.start.type === "flow-seq-start") {
        for (const it of fc.items) {
          if (it.sep && !it.value && !includesToken(it.start, "explicit-key-ind") && !includesToken(it.sep, "map-value-ind")) {
            if (it.key)
              it.value = it.key;
            delete it.key;
            if (isFlowToken(it.value)) {
              if (it.value.end)
                arrayPushArray(it.value.end, it.sep);
              else
                it.value.end = it.sep;
            } else
              arrayPushArray(it.start, it.sep);
            delete it.sep;
          }
        }
      }
    }
    var Parser = class {
      /**
       * @param onNewLine - If defined, called separately with the start position of
       *   each new line (in `parse()`, including the start of input).
       */
      constructor(onNewLine) {
        this.atNewLine = true;
        this.atScalar = false;
        this.indent = 0;
        this.offset = 0;
        this.onKeyLine = false;
        this.stack = [];
        this.source = "";
        this.type = "";
        this.lexer = new lexer.Lexer();
        this.onNewLine = onNewLine;
      }
      /**
       * Parse `source` as a YAML stream.
       * If `incomplete`, a part of the last line may be left as a buffer for the next call.
       *
       * Errors are not thrown, but yielded as `{ type: 'error', message }` tokens.
       *
       * @returns A generator of tokens representing each directive, document, and other structure.
       */
      *parse(source, incomplete = false) {
        if (this.onNewLine && this.offset === 0)
          this.onNewLine(0);
        for (const lexeme of this.lexer.lex(source, incomplete))
          yield* this.next(lexeme);
        if (!incomplete)
          yield* this.end();
      }
      /**
       * Advance the parser by the `source` of one lexical token.
       */
      *next(source) {
        this.source = source;
        if (node_process.env.LOG_TOKENS)
          console.log("|", cst.prettyToken(source));
        if (this.atScalar) {
          this.atScalar = false;
          yield* this.step();
          this.offset += source.length;
          return;
        }
        const type = cst.tokenType(source);
        if (!type) {
          const message = `Not a YAML token: ${source}`;
          yield* this.pop({ type: "error", offset: this.offset, message, source });
          this.offset += source.length;
        } else if (type === "scalar") {
          this.atNewLine = false;
          this.atScalar = true;
          this.type = "scalar";
        } else {
          this.type = type;
          yield* this.step();
          switch (type) {
            case "newline":
              this.atNewLine = true;
              this.indent = 0;
              if (this.onNewLine)
                this.onNewLine(this.offset + source.length);
              break;
            case "space":
              if (this.atNewLine && source[0] === " ")
                this.indent += source.length;
              break;
            case "explicit-key-ind":
            case "map-value-ind":
            case "seq-item-ind":
              if (this.atNewLine)
                this.indent += source.length;
              break;
            case "doc-mode":
            case "flow-error-end":
              return;
            default:
              this.atNewLine = false;
          }
          this.offset += source.length;
        }
      }
      /** Call at end of input to push out any remaining constructions */
      *end() {
        while (this.stack.length > 0)
          yield* this.pop();
      }
      get sourceToken() {
        const st = {
          type: this.type,
          offset: this.offset,
          indent: this.indent,
          source: this.source
        };
        return st;
      }
      *step() {
        const top = this.peek(1);
        if (this.type === "doc-end" && top?.type !== "doc-end") {
          while (this.stack.length > 0)
            yield* this.pop();
          this.stack.push({
            type: "doc-end",
            offset: this.offset,
            source: this.source
          });
          return;
        }
        if (!top)
          return yield* this.stream();
        switch (top.type) {
          case "document":
            return yield* this.document(top);
          case "alias":
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return yield* this.scalar(top);
          case "block-scalar":
            return yield* this.blockScalar(top);
          case "block-map":
            return yield* this.blockMap(top);
          case "block-seq":
            return yield* this.blockSequence(top);
          case "flow-collection":
            return yield* this.flowCollection(top);
          case "doc-end":
            return yield* this.documentEnd(top);
        }
        yield* this.pop();
      }
      peek(n) {
        return this.stack[this.stack.length - n];
      }
      *pop(error2) {
        const token = error2 ?? this.stack.pop();
        if (!token) {
          const message = "Tried to pop an empty stack";
          yield { type: "error", offset: this.offset, source: "", message };
        } else if (this.stack.length === 0) {
          yield token;
        } else {
          const top = this.peek(1);
          if (token.type === "block-scalar") {
            token.indent = "indent" in top ? top.indent : 0;
          } else if (token.type === "flow-collection" && top.type === "document") {
            token.indent = 0;
          }
          if (token.type === "flow-collection")
            fixFlowSeqItems(token);
          switch (top.type) {
            case "document":
              top.value = token;
              break;
            case "block-scalar":
              top.props.push(token);
              break;
            case "block-map": {
              const it = top.items[top.items.length - 1];
              if (it.value) {
                top.items.push({ start: [], key: token, sep: [] });
                this.onKeyLine = true;
                return;
              } else if (it.sep) {
                it.value = token;
              } else {
                Object.assign(it, { key: token, sep: [] });
                this.onKeyLine = !it.explicitKey;
                return;
              }
              break;
            }
            case "block-seq": {
              const it = top.items[top.items.length - 1];
              if (it.value)
                top.items.push({ start: [], value: token });
              else
                it.value = token;
              break;
            }
            case "flow-collection": {
              const it = top.items[top.items.length - 1];
              if (!it || it.value)
                top.items.push({ start: [], key: token, sep: [] });
              else if (it.sep)
                it.value = token;
              else
                Object.assign(it, { key: token, sep: [] });
              return;
            }
            /* istanbul ignore next should not happen */
            default:
              yield* this.pop();
              yield* this.pop(token);
          }
          if ((top.type === "document" || top.type === "block-map" || top.type === "block-seq") && (token.type === "block-map" || token.type === "block-seq")) {
            const last = token.items[token.items.length - 1];
            if (last && !last.sep && !last.value && last.start.length > 0 && findNonEmptyIndex(last.start) === -1 && (token.indent === 0 || last.start.every((st) => st.type !== "comment" || st.indent < token.indent))) {
              if (top.type === "document")
                top.end = last.start;
              else
                top.items.push({ start: last.start });
              token.items.splice(-1, 1);
            }
          }
        }
      }
      *stream() {
        switch (this.type) {
          case "directive-line":
            yield { type: "directive", offset: this.offset, source: this.source };
            return;
          case "byte-order-mark":
          case "space":
          case "comment":
          case "newline":
            yield this.sourceToken;
            return;
          case "doc-mode":
          case "doc-start": {
            const doc = {
              type: "document",
              offset: this.offset,
              start: []
            };
            if (this.type === "doc-start")
              doc.start.push(this.sourceToken);
            this.stack.push(doc);
            return;
          }
        }
        yield {
          type: "error",
          offset: this.offset,
          message: `Unexpected ${this.type} token in YAML stream`,
          source: this.source
        };
      }
      *document(doc) {
        if (doc.value)
          return yield* this.lineEnd(doc);
        switch (this.type) {
          case "doc-start": {
            if (findNonEmptyIndex(doc.start) !== -1) {
              yield* this.pop();
              yield* this.step();
            } else
              doc.start.push(this.sourceToken);
            return;
          }
          case "anchor":
          case "tag":
          case "space":
          case "comment":
          case "newline":
            doc.start.push(this.sourceToken);
            return;
        }
        const bv = this.startBlockValue(doc);
        if (bv)
          this.stack.push(bv);
        else {
          yield {
            type: "error",
            offset: this.offset,
            message: `Unexpected ${this.type} token in YAML document`,
            source: this.source
          };
        }
      }
      *scalar(scalar) {
        if (this.type === "map-value-ind") {
          const prev = getPrevProps(this.peek(2));
          const start = getFirstKeyStartProps(prev);
          let sep2;
          if (scalar.end) {
            sep2 = scalar.end;
            sep2.push(this.sourceToken);
            delete scalar.end;
          } else
            sep2 = [this.sourceToken];
          const map = {
            type: "block-map",
            offset: scalar.offset,
            indent: scalar.indent,
            items: [{ start, key: scalar, sep: sep2 }]
          };
          this.onKeyLine = true;
          this.stack[this.stack.length - 1] = map;
        } else
          yield* this.lineEnd(scalar);
      }
      *blockScalar(scalar) {
        switch (this.type) {
          case "space":
          case "comment":
          case "newline":
            scalar.props.push(this.sourceToken);
            return;
          case "scalar":
            scalar.source = this.source;
            this.atNewLine = true;
            this.indent = 0;
            if (this.onNewLine) {
              let nl = this.source.indexOf("\n") + 1;
              while (nl !== 0) {
                this.onNewLine(this.offset + nl);
                nl = this.source.indexOf("\n", nl) + 1;
              }
            }
            yield* this.pop();
            break;
          /* istanbul ignore next should not happen */
          default:
            yield* this.pop();
            yield* this.step();
        }
      }
      *blockMap(map) {
        const it = map.items[map.items.length - 1];
        switch (this.type) {
          case "newline":
            this.onKeyLine = false;
            if (it.value) {
              const end = "end" in it.value ? it.value.end : void 0;
              const last = Array.isArray(end) ? end[end.length - 1] : void 0;
              if (last?.type === "comment")
                end?.push(this.sourceToken);
              else
                map.items.push({ start: [this.sourceToken] });
            } else if (it.sep) {
              it.sep.push(this.sourceToken);
            } else {
              it.start.push(this.sourceToken);
            }
            return;
          case "space":
          case "comment":
            if (it.value) {
              map.items.push({ start: [this.sourceToken] });
            } else if (it.sep) {
              it.sep.push(this.sourceToken);
            } else {
              if (this.atIndentedComment(it.start, map.indent)) {
                const prev = map.items[map.items.length - 2];
                const end = prev?.value?.end;
                if (Array.isArray(end)) {
                  arrayPushArray(end, it.start);
                  end.push(this.sourceToken);
                  map.items.pop();
                  return;
                }
              }
              it.start.push(this.sourceToken);
            }
            return;
        }
        if (this.indent >= map.indent) {
          const atMapIndent = !this.onKeyLine && this.indent === map.indent;
          const atNextItem = atMapIndent && (it.sep || it.explicitKey) && this.type !== "seq-item-ind";
          let start = [];
          if (atNextItem && it.sep && !it.value) {
            const nl = [];
            for (let i = 0; i < it.sep.length; ++i) {
              const st = it.sep[i];
              switch (st.type) {
                case "newline":
                  nl.push(i);
                  break;
                case "space":
                  break;
                case "comment":
                  if (st.indent > map.indent)
                    nl.length = 0;
                  break;
                default:
                  nl.length = 0;
              }
            }
            if (nl.length >= 2)
              start = it.sep.splice(nl[1]);
          }
          switch (this.type) {
            case "anchor":
            case "tag":
              if (atNextItem || it.value) {
                start.push(this.sourceToken);
                map.items.push({ start });
                this.onKeyLine = true;
              } else if (it.sep) {
                it.sep.push(this.sourceToken);
              } else {
                it.start.push(this.sourceToken);
              }
              return;
            case "explicit-key-ind":
              if (!it.sep && !it.explicitKey) {
                it.start.push(this.sourceToken);
                it.explicitKey = true;
              } else if (atNextItem || it.value) {
                start.push(this.sourceToken);
                map.items.push({ start, explicitKey: true });
              } else {
                this.stack.push({
                  type: "block-map",
                  offset: this.offset,
                  indent: this.indent,
                  items: [{ start: [this.sourceToken], explicitKey: true }]
                });
              }
              this.onKeyLine = true;
              return;
            case "map-value-ind":
              if (it.explicitKey) {
                if (!it.sep) {
                  if (includesToken(it.start, "newline")) {
                    Object.assign(it, { key: null, sep: [this.sourceToken] });
                  } else {
                    const start2 = getFirstKeyStartProps(it.start);
                    this.stack.push({
                      type: "block-map",
                      offset: this.offset,
                      indent: this.indent,
                      items: [{ start: start2, key: null, sep: [this.sourceToken] }]
                    });
                  }
                } else if (it.value) {
                  map.items.push({ start: [], key: null, sep: [this.sourceToken] });
                } else if (includesToken(it.sep, "map-value-ind")) {
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start, key: null, sep: [this.sourceToken] }]
                  });
                } else if (isFlowToken(it.key) && !includesToken(it.sep, "newline")) {
                  const start2 = getFirstKeyStartProps(it.start);
                  const key = it.key;
                  const sep2 = it.sep;
                  sep2.push(this.sourceToken);
                  delete it.key;
                  delete it.sep;
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start: start2, key, sep: sep2 }]
                  });
                } else if (start.length > 0) {
                  it.sep = it.sep.concat(start, this.sourceToken);
                } else {
                  it.sep.push(this.sourceToken);
                }
              } else {
                if (!it.sep) {
                  Object.assign(it, { key: null, sep: [this.sourceToken] });
                } else if (it.value || atNextItem) {
                  map.items.push({ start, key: null, sep: [this.sourceToken] });
                } else if (includesToken(it.sep, "map-value-ind")) {
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start: [], key: null, sep: [this.sourceToken] }]
                  });
                } else {
                  it.sep.push(this.sourceToken);
                }
              }
              this.onKeyLine = true;
              return;
            case "alias":
            case "scalar":
            case "single-quoted-scalar":
            case "double-quoted-scalar": {
              const fs = this.flowScalar(this.type);
              if (atNextItem || it.value) {
                map.items.push({ start, key: fs, sep: [] });
                this.onKeyLine = true;
              } else if (it.sep) {
                this.stack.push(fs);
              } else {
                Object.assign(it, { key: fs, sep: [] });
                this.onKeyLine = true;
              }
              return;
            }
            default: {
              const bv = this.startBlockValue(map);
              if (bv) {
                if (bv.type === "block-seq") {
                  if (!it.explicitKey && it.sep && !includesToken(it.sep, "newline")) {
                    yield* this.pop({
                      type: "error",
                      offset: this.offset,
                      message: "Unexpected block-seq-ind on same line with key",
                      source: this.source
                    });
                    return;
                  }
                } else if (atMapIndent) {
                  map.items.push({ start });
                }
                this.stack.push(bv);
                return;
              }
            }
          }
        }
        yield* this.pop();
        yield* this.step();
      }
      *blockSequence(seq) {
        const it = seq.items[seq.items.length - 1];
        switch (this.type) {
          case "newline":
            if (it.value) {
              const end = "end" in it.value ? it.value.end : void 0;
              const last = Array.isArray(end) ? end[end.length - 1] : void 0;
              if (last?.type === "comment")
                end?.push(this.sourceToken);
              else
                seq.items.push({ start: [this.sourceToken] });
            } else
              it.start.push(this.sourceToken);
            return;
          case "space":
          case "comment":
            if (it.value)
              seq.items.push({ start: [this.sourceToken] });
            else {
              if (this.atIndentedComment(it.start, seq.indent)) {
                const prev = seq.items[seq.items.length - 2];
                const end = prev?.value?.end;
                if (Array.isArray(end)) {
                  arrayPushArray(end, it.start);
                  end.push(this.sourceToken);
                  seq.items.pop();
                  return;
                }
              }
              it.start.push(this.sourceToken);
            }
            return;
          case "anchor":
          case "tag":
            if (it.value || this.indent <= seq.indent)
              break;
            it.start.push(this.sourceToken);
            return;
          case "seq-item-ind":
            if (this.indent !== seq.indent)
              break;
            if (it.value || includesToken(it.start, "seq-item-ind"))
              seq.items.push({ start: [this.sourceToken] });
            else
              it.start.push(this.sourceToken);
            return;
        }
        if (this.indent > seq.indent) {
          const bv = this.startBlockValue(seq);
          if (bv) {
            this.stack.push(bv);
            return;
          }
        }
        yield* this.pop();
        yield* this.step();
      }
      *flowCollection(fc) {
        const it = fc.items[fc.items.length - 1];
        if (this.type === "flow-error-end") {
          let top;
          do {
            yield* this.pop();
            top = this.peek(1);
          } while (top?.type === "flow-collection");
        } else if (fc.end.length === 0) {
          switch (this.type) {
            case "comma":
            case "explicit-key-ind":
              if (!it || it.sep)
                fc.items.push({ start: [this.sourceToken] });
              else
                it.start.push(this.sourceToken);
              return;
            case "map-value-ind":
              if (!it || it.value)
                fc.items.push({ start: [], key: null, sep: [this.sourceToken] });
              else if (it.sep)
                it.sep.push(this.sourceToken);
              else
                Object.assign(it, { key: null, sep: [this.sourceToken] });
              return;
            case "space":
            case "comment":
            case "newline":
            case "anchor":
            case "tag":
              if (!it || it.value)
                fc.items.push({ start: [this.sourceToken] });
              else if (it.sep)
                it.sep.push(this.sourceToken);
              else
                it.start.push(this.sourceToken);
              return;
            case "alias":
            case "scalar":
            case "single-quoted-scalar":
            case "double-quoted-scalar": {
              const fs = this.flowScalar(this.type);
              if (!it || it.value)
                fc.items.push({ start: [], key: fs, sep: [] });
              else if (it.sep)
                this.stack.push(fs);
              else
                Object.assign(it, { key: fs, sep: [] });
              return;
            }
            case "flow-map-end":
            case "flow-seq-end":
              fc.end.push(this.sourceToken);
              return;
          }
          const bv = this.startBlockValue(fc);
          if (bv)
            this.stack.push(bv);
          else {
            yield* this.pop();
            yield* this.step();
          }
        } else {
          const parent = this.peek(2);
          if (parent.type === "block-map" && (this.type === "map-value-ind" && parent.indent === fc.indent || this.type === "newline" && !parent.items[parent.items.length - 1].sep)) {
            yield* this.pop();
            yield* this.step();
          } else if (this.type === "map-value-ind" && parent.type !== "flow-collection") {
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            fixFlowSeqItems(fc);
            const sep2 = fc.end.splice(1, fc.end.length);
            sep2.push(this.sourceToken);
            const map = {
              type: "block-map",
              offset: fc.offset,
              indent: fc.indent,
              items: [{ start, key: fc, sep: sep2 }]
            };
            this.onKeyLine = true;
            this.stack[this.stack.length - 1] = map;
          } else {
            yield* this.lineEnd(fc);
          }
        }
      }
      flowScalar(type) {
        if (this.onNewLine) {
          let nl = this.source.indexOf("\n") + 1;
          while (nl !== 0) {
            this.onNewLine(this.offset + nl);
            nl = this.source.indexOf("\n", nl) + 1;
          }
        }
        return {
          type,
          offset: this.offset,
          indent: this.indent,
          source: this.source
        };
      }
      startBlockValue(parent) {
        switch (this.type) {
          case "alias":
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return this.flowScalar(this.type);
          case "block-scalar-header":
            return {
              type: "block-scalar",
              offset: this.offset,
              indent: this.indent,
              props: [this.sourceToken],
              source: ""
            };
          case "flow-map-start":
          case "flow-seq-start":
            return {
              type: "flow-collection",
              offset: this.offset,
              indent: this.indent,
              start: this.sourceToken,
              items: [],
              end: []
            };
          case "seq-item-ind":
            return {
              type: "block-seq",
              offset: this.offset,
              indent: this.indent,
              items: [{ start: [this.sourceToken] }]
            };
          case "explicit-key-ind": {
            this.onKeyLine = true;
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            start.push(this.sourceToken);
            return {
              type: "block-map",
              offset: this.offset,
              indent: this.indent,
              items: [{ start, explicitKey: true }]
            };
          }
          case "map-value-ind": {
            this.onKeyLine = true;
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            return {
              type: "block-map",
              offset: this.offset,
              indent: this.indent,
              items: [{ start, key: null, sep: [this.sourceToken] }]
            };
          }
        }
        return null;
      }
      atIndentedComment(start, indent) {
        if (this.type !== "comment")
          return false;
        if (this.indent <= indent)
          return false;
        return start.every((st) => st.type === "newline" || st.type === "space");
      }
      *documentEnd(docEnd) {
        if (this.type !== "doc-mode") {
          if (docEnd.end)
            docEnd.end.push(this.sourceToken);
          else
            docEnd.end = [this.sourceToken];
          if (this.type === "newline")
            yield* this.pop();
        }
      }
      *lineEnd(token) {
        switch (this.type) {
          case "comma":
          case "doc-start":
          case "doc-end":
          case "flow-seq-end":
          case "flow-map-end":
          case "map-value-ind":
            yield* this.pop();
            yield* this.step();
            break;
          case "newline":
            this.onKeyLine = false;
          // fallthrough
          case "space":
          case "comment":
          default:
            if (token.end)
              token.end.push(this.sourceToken);
            else
              token.end = [this.sourceToken];
            if (this.type === "newline")
              yield* this.pop();
        }
      }
    };
    exports2.Parser = Parser;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/public-api.js
var require_public_api = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/public-api.js"(exports2) {
    "use strict";
    var composer = require_composer();
    var Document = require_Document();
    var errors = require_errors();
    var log2 = require_log();
    var identity = require_identity();
    var lineCounter = require_line_counter();
    var parser = require_parser();
    function parseOptions(options) {
      const prettyErrors = options.prettyErrors !== false;
      const lineCounter$1 = options.lineCounter || prettyErrors && new lineCounter.LineCounter() || null;
      return { lineCounter: lineCounter$1, prettyErrors };
    }
    function parseAllDocuments(source, options = {}) {
      const { lineCounter: lineCounter2, prettyErrors } = parseOptions(options);
      const parser$1 = new parser.Parser(lineCounter2?.addNewLine);
      const composer$1 = new composer.Composer(options);
      const docs = Array.from(composer$1.compose(parser$1.parse(source)));
      if (prettyErrors && lineCounter2)
        for (const doc of docs) {
          doc.errors.forEach(errors.prettifyError(source, lineCounter2));
          doc.warnings.forEach(errors.prettifyError(source, lineCounter2));
        }
      if (docs.length > 0)
        return docs;
      return Object.assign([], { empty: true }, composer$1.streamInfo());
    }
    function parseDocument(source, options = {}) {
      const { lineCounter: lineCounter2, prettyErrors } = parseOptions(options);
      const parser$1 = new parser.Parser(lineCounter2?.addNewLine);
      const composer$1 = new composer.Composer(options);
      let doc = null;
      for (const _doc of composer$1.compose(parser$1.parse(source), true, source.length)) {
        if (!doc)
          doc = _doc;
        else if (doc.options.logLevel !== "silent") {
          doc.errors.push(new errors.YAMLParseError(_doc.range.slice(0, 2), "MULTIPLE_DOCS", "Source contains multiple documents; please use YAML.parseAllDocuments()"));
          break;
        }
      }
      if (prettyErrors && lineCounter2) {
        doc.errors.forEach(errors.prettifyError(source, lineCounter2));
        doc.warnings.forEach(errors.prettifyError(source, lineCounter2));
      }
      return doc;
    }
    function parse(src, reviver, options) {
      let _reviver = void 0;
      if (typeof reviver === "function") {
        _reviver = reviver;
      } else if (options === void 0 && reviver && typeof reviver === "object") {
        options = reviver;
      }
      const doc = parseDocument(src, options);
      if (!doc)
        return null;
      doc.warnings.forEach((warning) => log2.warn(doc.options.logLevel, warning));
      if (doc.errors.length > 0) {
        if (doc.options.logLevel !== "silent")
          throw doc.errors[0];
        else
          doc.errors = [];
      }
      return doc.toJS(Object.assign({ reviver: _reviver }, options));
    }
    function stringify(value, replacer, options) {
      let _replacer = null;
      if (typeof replacer === "function" || Array.isArray(replacer)) {
        _replacer = replacer;
      } else if (options === void 0 && replacer) {
        options = replacer;
      }
      if (typeof options === "string")
        options = options.length;
      if (typeof options === "number") {
        const indent = Math.round(options);
        options = indent < 1 ? void 0 : indent > 8 ? { indent: 8 } : { indent };
      }
      if (value === void 0) {
        const { keepUndefined } = options ?? replacer ?? {};
        if (!keepUndefined)
          return void 0;
      }
      if (identity.isDocument(value) && !_replacer)
        return value.toString(options);
      return new Document.Document(value, _replacer, options).toString(options);
    }
    exports2.parse = parse;
    exports2.parseAllDocuments = parseAllDocuments;
    exports2.parseDocument = parseDocument;
    exports2.stringify = stringify;
  }
});

// node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/index.js
var require_dist = __commonJS({
  "node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/index.js"(exports2) {
    "use strict";
    var composer = require_composer();
    var Document = require_Document();
    var Schema = require_Schema();
    var errors = require_errors();
    var Alias = require_Alias();
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var cst = require_cst();
    var lexer = require_lexer();
    var lineCounter = require_line_counter();
    var parser = require_parser();
    var publicApi = require_public_api();
    var visit = require_visit();
    exports2.Composer = composer.Composer;
    exports2.Document = Document.Document;
    exports2.Schema = Schema.Schema;
    exports2.YAMLError = errors.YAMLError;
    exports2.YAMLParseError = errors.YAMLParseError;
    exports2.YAMLWarning = errors.YAMLWarning;
    exports2.Alias = Alias.Alias;
    exports2.isAlias = identity.isAlias;
    exports2.isCollection = identity.isCollection;
    exports2.isDocument = identity.isDocument;
    exports2.isMap = identity.isMap;
    exports2.isNode = identity.isNode;
    exports2.isPair = identity.isPair;
    exports2.isScalar = identity.isScalar;
    exports2.isSeq = identity.isSeq;
    exports2.Pair = Pair.Pair;
    exports2.Scalar = Scalar.Scalar;
    exports2.YAMLMap = YAMLMap.YAMLMap;
    exports2.YAMLSeq = YAMLSeq.YAMLSeq;
    exports2.CST = cst;
    exports2.Lexer = lexer.Lexer;
    exports2.LineCounter = lineCounter.LineCounter;
    exports2.Parser = parser.Parser;
    exports2.parse = publicApi.parse;
    exports2.parseAllDocuments = publicApi.parseAllDocuments;
    exports2.parseDocument = publicApi.parseDocument;
    exports2.stringify = publicApi.stringify;
    exports2.visit = visit.visit;
    exports2.visitAsync = visit.visitAsync;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/internal/constants.js
var require_constants = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/internal/constants.js"(exports2, module2) {
    "use strict";
    var SEMVER_SPEC_VERSION = "2.0.0";
    var MAX_LENGTH = 256;
    var MAX_SAFE_INTEGER = Number.MAX_SAFE_INTEGER || /* istanbul ignore next */
    9007199254740991;
    var MAX_SAFE_COMPONENT_LENGTH = 16;
    var MAX_SAFE_BUILD_LENGTH = MAX_LENGTH - 6;
    var RELEASE_TYPES = [
      "major",
      "premajor",
      "minor",
      "preminor",
      "patch",
      "prepatch",
      "prerelease"
    ];
    module2.exports = {
      MAX_LENGTH,
      MAX_SAFE_COMPONENT_LENGTH,
      MAX_SAFE_BUILD_LENGTH,
      MAX_SAFE_INTEGER,
      RELEASE_TYPES,
      SEMVER_SPEC_VERSION,
      FLAG_INCLUDE_PRERELEASE: 1,
      FLAG_LOOSE: 2
    };
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/internal/debug.js
var require_debug = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/internal/debug.js"(exports2, module2) {
    "use strict";
    var debug = typeof process === "object" && process.env && process.env.NODE_DEBUG && /\bsemver\b/i.test(process.env.NODE_DEBUG) ? (...args) => console.error("SEMVER", ...args) : () => {
    };
    module2.exports = debug;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/internal/re.js
var require_re = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/internal/re.js"(exports2, module2) {
    "use strict";
    var {
      MAX_SAFE_COMPONENT_LENGTH,
      MAX_SAFE_BUILD_LENGTH,
      MAX_LENGTH
    } = require_constants();
    var debug = require_debug();
    exports2 = module2.exports = {};
    var re = exports2.re = [];
    var safeRe = exports2.safeRe = [];
    var src = exports2.src = [];
    var safeSrc = exports2.safeSrc = [];
    var t = exports2.t = {};
    var R = 0;
    var LETTERDASHNUMBER = "[a-zA-Z0-9-]";
    var safeRegexReplacements = [
      ["\\s", 1],
      ["\\d", MAX_LENGTH],
      [LETTERDASHNUMBER, MAX_SAFE_BUILD_LENGTH]
    ];
    var makeSafeRegex = (value) => {
      for (const [token, max] of safeRegexReplacements) {
        value = value.split(`${token}*`).join(`${token}{0,${max}}`).split(`${token}+`).join(`${token}{1,${max}}`);
      }
      return value;
    };
    var createToken = (name, value, isGlobal) => {
      const safe = makeSafeRegex(value);
      const index = R++;
      debug(name, index, value);
      t[name] = index;
      src[index] = value;
      safeSrc[index] = safe;
      re[index] = new RegExp(value, isGlobal ? "g" : void 0);
      safeRe[index] = new RegExp(safe, isGlobal ? "g" : void 0);
    };
    createToken("NUMERICIDENTIFIER", "0|[1-9]\\d*");
    createToken("NUMERICIDENTIFIERLOOSE", "\\d+");
    createToken("NONNUMERICIDENTIFIER", `\\d*[a-zA-Z-]${LETTERDASHNUMBER}*`);
    createToken("MAINVERSION", `(${src[t.NUMERICIDENTIFIER]})\\.(${src[t.NUMERICIDENTIFIER]})\\.(${src[t.NUMERICIDENTIFIER]})`);
    createToken("MAINVERSIONLOOSE", `(${src[t.NUMERICIDENTIFIERLOOSE]})\\.(${src[t.NUMERICIDENTIFIERLOOSE]})\\.(${src[t.NUMERICIDENTIFIERLOOSE]})`);
    createToken("PRERELEASEIDENTIFIER", `(?:${src[t.NONNUMERICIDENTIFIER]}|${src[t.NUMERICIDENTIFIER]})`);
    createToken("PRERELEASEIDENTIFIERLOOSE", `(?:${src[t.NONNUMERICIDENTIFIER]}|${src[t.NUMERICIDENTIFIERLOOSE]})`);
    createToken("PRERELEASE", `(?:-(${src[t.PRERELEASEIDENTIFIER]}(?:\\.${src[t.PRERELEASEIDENTIFIER]})*))`);
    createToken("PRERELEASELOOSE", `(?:-?(${src[t.PRERELEASEIDENTIFIERLOOSE]}(?:\\.${src[t.PRERELEASEIDENTIFIERLOOSE]})*))`);
    createToken("BUILDIDENTIFIER", `${LETTERDASHNUMBER}+`);
    createToken("BUILD", `(?:\\+(${src[t.BUILDIDENTIFIER]}(?:\\.${src[t.BUILDIDENTIFIER]})*))`);
    createToken("FULLPLAIN", `v?${src[t.MAINVERSION]}${src[t.PRERELEASE]}?${src[t.BUILD]}?`);
    createToken("FULL", `^${src[t.FULLPLAIN]}$`);
    createToken("LOOSEPLAIN", `[v=\\s]*${src[t.MAINVERSIONLOOSE]}${src[t.PRERELEASELOOSE]}?${src[t.BUILD]}?`);
    createToken("LOOSE", `^${src[t.LOOSEPLAIN]}$`);
    createToken("GTLT", "((?:<|>)?=?)");
    createToken("XRANGEIDENTIFIERLOOSE", `${src[t.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`);
    createToken("XRANGEIDENTIFIER", `${src[t.NUMERICIDENTIFIER]}|x|X|\\*`);
    createToken("XRANGEPLAIN", `[v=\\s]*(${src[t.XRANGEIDENTIFIER]})(?:\\.(${src[t.XRANGEIDENTIFIER]})(?:\\.(${src[t.XRANGEIDENTIFIER]})(?:${src[t.PRERELEASE]})?${src[t.BUILD]}?)?)?`);
    createToken("XRANGEPLAINLOOSE", `[v=\\s]*(${src[t.XRANGEIDENTIFIERLOOSE]})(?:\\.(${src[t.XRANGEIDENTIFIERLOOSE]})(?:\\.(${src[t.XRANGEIDENTIFIERLOOSE]})(?:${src[t.PRERELEASELOOSE]})?${src[t.BUILD]}?)?)?`);
    createToken("XRANGE", `^${src[t.GTLT]}\\s*${src[t.XRANGEPLAIN]}$`);
    createToken("XRANGELOOSE", `^${src[t.GTLT]}\\s*${src[t.XRANGEPLAINLOOSE]}$`);
    createToken("COERCEPLAIN", `${"(^|[^\\d])(\\d{1,"}${MAX_SAFE_COMPONENT_LENGTH}})(?:\\.(\\d{1,${MAX_SAFE_COMPONENT_LENGTH}}))?(?:\\.(\\d{1,${MAX_SAFE_COMPONENT_LENGTH}}))?`);
    createToken("COERCE", `${src[t.COERCEPLAIN]}(?:$|[^\\d])`);
    createToken("COERCEFULL", src[t.COERCEPLAIN] + `(?:${src[t.PRERELEASE]})?(?:${src[t.BUILD]})?(?:$|[^\\d])`);
    createToken("COERCERTL", src[t.COERCE], true);
    createToken("COERCERTLFULL", src[t.COERCEFULL], true);
    createToken("LONETILDE", "(?:~>?)");
    createToken("TILDETRIM", `(\\s*)${src[t.LONETILDE]}\\s+`, true);
    exports2.tildeTrimReplace = "$1~";
    createToken("TILDE", `^${src[t.LONETILDE]}${src[t.XRANGEPLAIN]}$`);
    createToken("TILDELOOSE", `^${src[t.LONETILDE]}${src[t.XRANGEPLAINLOOSE]}$`);
    createToken("LONECARET", "(?:\\^)");
    createToken("CARETTRIM", `(\\s*)${src[t.LONECARET]}\\s+`, true);
    exports2.caretTrimReplace = "$1^";
    createToken("CARET", `^${src[t.LONECARET]}${src[t.XRANGEPLAIN]}$`);
    createToken("CARETLOOSE", `^${src[t.LONECARET]}${src[t.XRANGEPLAINLOOSE]}$`);
    createToken("COMPARATORLOOSE", `^${src[t.GTLT]}\\s*(${src[t.LOOSEPLAIN]})$|^$`);
    createToken("COMPARATOR", `^${src[t.GTLT]}\\s*(${src[t.FULLPLAIN]})$|^$`);
    createToken("COMPARATORTRIM", `(\\s*)${src[t.GTLT]}\\s*(${src[t.LOOSEPLAIN]}|${src[t.XRANGEPLAIN]})`, true);
    exports2.comparatorTrimReplace = "$1$2$3";
    createToken("HYPHENRANGE", `^\\s*(${src[t.XRANGEPLAIN]})\\s+-\\s+(${src[t.XRANGEPLAIN]})\\s*$`);
    createToken("HYPHENRANGELOOSE", `^\\s*(${src[t.XRANGEPLAINLOOSE]})\\s+-\\s+(${src[t.XRANGEPLAINLOOSE]})\\s*$`);
    createToken("STAR", "(<|>)?=?\\s*\\*");
    createToken("GTE0", "^\\s*>=\\s*0\\.0\\.0\\s*$");
    createToken("GTE0PRE", "^\\s*>=\\s*0\\.0\\.0-0\\s*$");
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/internal/parse-options.js
var require_parse_options = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/internal/parse-options.js"(exports2, module2) {
    "use strict";
    var looseOption = Object.freeze({ loose: true });
    var emptyOpts = Object.freeze({});
    var parseOptions = (options) => {
      if (!options) {
        return emptyOpts;
      }
      if (typeof options !== "object") {
        return looseOption;
      }
      return options;
    };
    module2.exports = parseOptions;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/internal/identifiers.js
var require_identifiers = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/internal/identifiers.js"(exports2, module2) {
    "use strict";
    var numeric = /^[0-9]+$/;
    var compareIdentifiers = (a, b) => {
      if (typeof a === "number" && typeof b === "number") {
        return a === b ? 0 : a < b ? -1 : 1;
      }
      const anum = numeric.test(a);
      const bnum = numeric.test(b);
      if (anum && bnum) {
        a = +a;
        b = +b;
      }
      return a === b ? 0 : anum && !bnum ? -1 : bnum && !anum ? 1 : a < b ? -1 : 1;
    };
    var rcompareIdentifiers = (a, b) => compareIdentifiers(b, a);
    module2.exports = {
      compareIdentifiers,
      rcompareIdentifiers
    };
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/classes/semver.js
var require_semver = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/classes/semver.js"(exports2, module2) {
    "use strict";
    var debug = require_debug();
    var { MAX_LENGTH, MAX_SAFE_INTEGER } = require_constants();
    var { safeRe: re, t } = require_re();
    var parseOptions = require_parse_options();
    var { compareIdentifiers } = require_identifiers();
    var isPrereleaseIdentifier = (prerelease, identifier) => {
      const identifiers = identifier.split(".");
      if (identifiers.length > prerelease.length) {
        return false;
      }
      for (let i = 0; i < identifiers.length; i++) {
        if (compareIdentifiers(prerelease[i], identifiers[i]) !== 0) {
          return false;
        }
      }
      return true;
    };
    var SemVer = class _SemVer {
      constructor(version, options) {
        options = parseOptions(options);
        if (version instanceof _SemVer) {
          if (version.loose === !!options.loose && version.includePrerelease === !!options.includePrerelease) {
            return version;
          } else {
            version = version.version;
          }
        } else if (typeof version !== "string") {
          throw new TypeError(`Invalid version. Must be a string. Got type "${typeof version}".`);
        }
        if (version.length > MAX_LENGTH) {
          throw new TypeError(
            `version is longer than ${MAX_LENGTH} characters`
          );
        }
        debug("SemVer", version, options);
        this.options = options;
        this.loose = !!options.loose;
        this.includePrerelease = !!options.includePrerelease;
        const m = version.trim().match(options.loose ? re[t.LOOSE] : re[t.FULL]);
        if (!m) {
          throw new TypeError(`Invalid Version: ${version}`);
        }
        this.raw = version;
        this.major = +m[1];
        this.minor = +m[2];
        this.patch = +m[3];
        if (this.major > MAX_SAFE_INTEGER || this.major < 0) {
          throw new TypeError("Invalid major version");
        }
        if (this.minor > MAX_SAFE_INTEGER || this.minor < 0) {
          throw new TypeError("Invalid minor version");
        }
        if (this.patch > MAX_SAFE_INTEGER || this.patch < 0) {
          throw new TypeError("Invalid patch version");
        }
        if (!m[4]) {
          this.prerelease = [];
        } else {
          this.prerelease = m[4].split(".").map((id) => {
            if (/^[0-9]+$/.test(id)) {
              const num = +id;
              if (num >= 0 && num < MAX_SAFE_INTEGER) {
                return num;
              }
            }
            return id;
          });
        }
        this.build = m[5] ? m[5].split(".") : [];
        this.format();
      }
      format() {
        this.version = `${this.major}.${this.minor}.${this.patch}`;
        if (this.prerelease.length) {
          this.version += `-${this.prerelease.join(".")}`;
        }
        return this.version;
      }
      toString() {
        return this.version;
      }
      compare(other) {
        debug("SemVer.compare", this.version, this.options, other);
        if (!(other instanceof _SemVer)) {
          if (typeof other === "string" && other === this.version) {
            return 0;
          }
          other = new _SemVer(other, this.options);
        }
        if (other.version === this.version) {
          return 0;
        }
        return this.compareMain(other) || this.comparePre(other);
      }
      compareMain(other) {
        if (!(other instanceof _SemVer)) {
          other = new _SemVer(other, this.options);
        }
        if (this.major < other.major) {
          return -1;
        }
        if (this.major > other.major) {
          return 1;
        }
        if (this.minor < other.minor) {
          return -1;
        }
        if (this.minor > other.minor) {
          return 1;
        }
        if (this.patch < other.patch) {
          return -1;
        }
        if (this.patch > other.patch) {
          return 1;
        }
        return 0;
      }
      comparePre(other) {
        if (!(other instanceof _SemVer)) {
          other = new _SemVer(other, this.options);
        }
        if (this.prerelease.length && !other.prerelease.length) {
          return -1;
        } else if (!this.prerelease.length && other.prerelease.length) {
          return 1;
        } else if (!this.prerelease.length && !other.prerelease.length) {
          return 0;
        }
        let i = 0;
        do {
          const a = this.prerelease[i];
          const b = other.prerelease[i];
          debug("prerelease compare", i, a, b);
          if (a === void 0 && b === void 0) {
            return 0;
          } else if (b === void 0) {
            return 1;
          } else if (a === void 0) {
            return -1;
          } else if (a === b) {
            continue;
          } else {
            return compareIdentifiers(a, b);
          }
        } while (++i);
      }
      compareBuild(other) {
        if (!(other instanceof _SemVer)) {
          other = new _SemVer(other, this.options);
        }
        let i = 0;
        do {
          const a = this.build[i];
          const b = other.build[i];
          debug("build compare", i, a, b);
          if (a === void 0 && b === void 0) {
            return 0;
          } else if (b === void 0) {
            return 1;
          } else if (a === void 0) {
            return -1;
          } else if (a === b) {
            continue;
          } else {
            return compareIdentifiers(a, b);
          }
        } while (++i);
      }
      // preminor will bump the version up to the next minor release, and immediately
      // down to pre-release. premajor and prepatch work the same way.
      inc(release, identifier, identifierBase) {
        if (release.startsWith("pre")) {
          if (!identifier && identifierBase === false) {
            throw new Error("invalid increment argument: identifier is empty");
          }
          if (identifier) {
            const match = `-${identifier}`.match(this.options.loose ? re[t.PRERELEASELOOSE] : re[t.PRERELEASE]);
            if (!match || match[1] !== identifier) {
              throw new Error(`invalid identifier: ${identifier}`);
            }
          }
        }
        switch (release) {
          case "premajor":
            this.prerelease.length = 0;
            this.patch = 0;
            this.minor = 0;
            this.major++;
            this.inc("pre", identifier, identifierBase);
            break;
          case "preminor":
            this.prerelease.length = 0;
            this.patch = 0;
            this.minor++;
            this.inc("pre", identifier, identifierBase);
            break;
          case "prepatch":
            this.prerelease.length = 0;
            this.inc("patch", identifier, identifierBase);
            this.inc("pre", identifier, identifierBase);
            break;
          // If the input is a non-prerelease version, this acts the same as
          // prepatch.
          case "prerelease":
            if (this.prerelease.length === 0) {
              this.inc("patch", identifier, identifierBase);
            }
            this.inc("pre", identifier, identifierBase);
            break;
          case "release":
            if (this.prerelease.length === 0) {
              throw new Error(`version ${this.raw} is not a prerelease`);
            }
            this.prerelease.length = 0;
            break;
          case "major":
            if (this.minor !== 0 || this.patch !== 0 || this.prerelease.length === 0) {
              this.major++;
            }
            this.minor = 0;
            this.patch = 0;
            this.prerelease = [];
            break;
          case "minor":
            if (this.patch !== 0 || this.prerelease.length === 0) {
              this.minor++;
            }
            this.patch = 0;
            this.prerelease = [];
            break;
          case "patch":
            if (this.prerelease.length === 0) {
              this.patch++;
            }
            this.prerelease = [];
            break;
          // This probably shouldn't be used publicly.
          // 1.0.0 'pre' would become 1.0.0-0 which is the wrong direction.
          case "pre": {
            const base = Number(identifierBase) ? 1 : 0;
            if (this.prerelease.length === 0) {
              this.prerelease = [base];
            } else {
              let i = this.prerelease.length;
              while (--i >= 0) {
                if (typeof this.prerelease[i] === "number") {
                  this.prerelease[i]++;
                  i = -2;
                }
              }
              if (i === -1) {
                if (identifier === this.prerelease.join(".") && identifierBase === false) {
                  throw new Error("invalid increment argument: identifier already exists");
                }
                this.prerelease.push(base);
              }
            }
            if (identifier) {
              let prerelease = [identifier, base];
              if (identifierBase === false) {
                prerelease = [identifier];
              }
              if (isPrereleaseIdentifier(this.prerelease, identifier)) {
                const prereleaseBase = this.prerelease[identifier.split(".").length];
                if (isNaN(prereleaseBase)) {
                  this.prerelease = prerelease;
                }
              } else {
                this.prerelease = prerelease;
              }
            }
            break;
          }
          default:
            throw new Error(`invalid increment argument: ${release}`);
        }
        this.raw = this.format();
        if (this.build.length) {
          this.raw += `+${this.build.join(".")}`;
        }
        return this;
      }
    };
    module2.exports = SemVer;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/parse.js
var require_parse = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/parse.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var parse = (version, options, throwErrors = false) => {
      if (version instanceof SemVer) {
        return version;
      }
      try {
        return new SemVer(version, options);
      } catch (er) {
        if (!throwErrors) {
          return null;
        }
        throw er;
      }
    };
    module2.exports = parse;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/valid.js
var require_valid = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/valid.js"(exports2, module2) {
    "use strict";
    var parse = require_parse();
    var valid = (version, options) => {
      const v = parse(version, options);
      return v ? v.version : null;
    };
    module2.exports = valid;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/clean.js
var require_clean = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/clean.js"(exports2, module2) {
    "use strict";
    var parse = require_parse();
    var clean = (version, options) => {
      const s = parse(version.trim().replace(/^[=v]+/, ""), options);
      return s ? s.version : null;
    };
    module2.exports = clean;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/inc.js
var require_inc = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/inc.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var inc = (version, release, options, identifier, identifierBase) => {
      if (typeof options === "string") {
        identifierBase = identifier;
        identifier = options;
        options = void 0;
      }
      try {
        return new SemVer(
          version instanceof SemVer ? version.version : version,
          options
        ).inc(release, identifier, identifierBase).version;
      } catch (er) {
        return null;
      }
    };
    module2.exports = inc;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/diff.js
var require_diff = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/diff.js"(exports2, module2) {
    "use strict";
    var parse = require_parse();
    var diff = (version1, version2) => {
      const v1 = parse(version1, null, true);
      const v2 = parse(version2, null, true);
      const comparison = v1.compare(v2);
      if (comparison === 0) {
        return null;
      }
      const v1Higher = comparison > 0;
      const highVersion = v1Higher ? v1 : v2;
      const lowVersion = v1Higher ? v2 : v1;
      const highHasPre = !!highVersion.prerelease.length;
      const lowHasPre = !!lowVersion.prerelease.length;
      if (lowHasPre && !highHasPre) {
        if (!lowVersion.patch && !lowVersion.minor) {
          return "major";
        }
        if (lowVersion.compareMain(highVersion) === 0) {
          if (lowVersion.minor && !lowVersion.patch) {
            return "minor";
          }
          return "patch";
        }
      }
      const prefix = highHasPre ? "pre" : "";
      if (v1.major !== v2.major) {
        return prefix + "major";
      }
      if (v1.minor !== v2.minor) {
        return prefix + "minor";
      }
      if (v1.patch !== v2.patch) {
        return prefix + "patch";
      }
      return "prerelease";
    };
    module2.exports = diff;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/major.js
var require_major = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/major.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var major = (a, loose) => new SemVer(a, loose).major;
    module2.exports = major;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/minor.js
var require_minor = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/minor.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var minor = (a, loose) => new SemVer(a, loose).minor;
    module2.exports = minor;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/patch.js
var require_patch = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/patch.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var patch = (a, loose) => new SemVer(a, loose).patch;
    module2.exports = patch;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/prerelease.js
var require_prerelease = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/prerelease.js"(exports2, module2) {
    "use strict";
    var parse = require_parse();
    var prerelease = (version, options) => {
      const parsed = parse(version, options);
      return parsed && parsed.prerelease.length ? parsed.prerelease : null;
    };
    module2.exports = prerelease;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/compare.js
var require_compare = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/compare.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var compare = (a, b, loose) => new SemVer(a, loose).compare(new SemVer(b, loose));
    module2.exports = compare;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/rcompare.js
var require_rcompare = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/rcompare.js"(exports2, module2) {
    "use strict";
    var compare = require_compare();
    var rcompare = (a, b, loose) => compare(b, a, loose);
    module2.exports = rcompare;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/compare-loose.js
var require_compare_loose = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/compare-loose.js"(exports2, module2) {
    "use strict";
    var compare = require_compare();
    var compareLoose = (a, b) => compare(a, b, true);
    module2.exports = compareLoose;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/compare-build.js
var require_compare_build = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/compare-build.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var compareBuild = (a, b, loose) => {
      const versionA = new SemVer(a, loose);
      const versionB = new SemVer(b, loose);
      return versionA.compare(versionB) || versionA.compareBuild(versionB);
    };
    module2.exports = compareBuild;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/sort.js
var require_sort = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/sort.js"(exports2, module2) {
    "use strict";
    var compareBuild = require_compare_build();
    var sort = (list2, loose) => list2.sort((a, b) => compareBuild(a, b, loose));
    module2.exports = sort;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/rsort.js
var require_rsort = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/rsort.js"(exports2, module2) {
    "use strict";
    var compareBuild = require_compare_build();
    var rsort = (list2, loose) => list2.sort((a, b) => compareBuild(b, a, loose));
    module2.exports = rsort;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/gt.js
var require_gt = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/gt.js"(exports2, module2) {
    "use strict";
    var compare = require_compare();
    var gt = (a, b, loose) => compare(a, b, loose) > 0;
    module2.exports = gt;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/lt.js
var require_lt = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/lt.js"(exports2, module2) {
    "use strict";
    var compare = require_compare();
    var lt = (a, b, loose) => compare(a, b, loose) < 0;
    module2.exports = lt;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/eq.js
var require_eq = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/eq.js"(exports2, module2) {
    "use strict";
    var compare = require_compare();
    var eq = (a, b, loose) => compare(a, b, loose) === 0;
    module2.exports = eq;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/neq.js
var require_neq = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/neq.js"(exports2, module2) {
    "use strict";
    var compare = require_compare();
    var neq = (a, b, loose) => compare(a, b, loose) !== 0;
    module2.exports = neq;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/gte.js
var require_gte = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/gte.js"(exports2, module2) {
    "use strict";
    var compare = require_compare();
    var gte = (a, b, loose) => compare(a, b, loose) >= 0;
    module2.exports = gte;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/lte.js
var require_lte = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/lte.js"(exports2, module2) {
    "use strict";
    var compare = require_compare();
    var lte = (a, b, loose) => compare(a, b, loose) <= 0;
    module2.exports = lte;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/cmp.js
var require_cmp = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/cmp.js"(exports2, module2) {
    "use strict";
    var eq = require_eq();
    var neq = require_neq();
    var gt = require_gt();
    var gte = require_gte();
    var lt = require_lt();
    var lte = require_lte();
    var cmp = (a, op, b, loose) => {
      switch (op) {
        case "===":
          if (typeof a === "object") {
            a = a.version;
          }
          if (typeof b === "object") {
            b = b.version;
          }
          return a === b;
        case "!==":
          if (typeof a === "object") {
            a = a.version;
          }
          if (typeof b === "object") {
            b = b.version;
          }
          return a !== b;
        case "":
        case "=":
        case "==":
          return eq(a, b, loose);
        case "!=":
          return neq(a, b, loose);
        case ">":
          return gt(a, b, loose);
        case ">=":
          return gte(a, b, loose);
        case "<":
          return lt(a, b, loose);
        case "<=":
          return lte(a, b, loose);
        default:
          throw new TypeError(`Invalid operator: ${op}`);
      }
    };
    module2.exports = cmp;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/coerce.js
var require_coerce = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/coerce.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var parse = require_parse();
    var { safeRe: re, t } = require_re();
    var coerce = (version, options) => {
      if (version instanceof SemVer) {
        return version;
      }
      if (typeof version === "number") {
        version = String(version);
      }
      if (typeof version !== "string") {
        return null;
      }
      options = options || {};
      let match = null;
      if (!options.rtl) {
        match = version.match(options.includePrerelease ? re[t.COERCEFULL] : re[t.COERCE]);
      } else {
        const coerceRtlRegex = options.includePrerelease ? re[t.COERCERTLFULL] : re[t.COERCERTL];
        let next;
        while ((next = coerceRtlRegex.exec(version)) && (!match || match.index + match[0].length !== version.length)) {
          if (!match || next.index + next[0].length !== match.index + match[0].length) {
            match = next;
          }
          coerceRtlRegex.lastIndex = next.index + next[1].length + next[2].length;
        }
        coerceRtlRegex.lastIndex = -1;
      }
      if (match === null) {
        return null;
      }
      const major = match[2];
      const minor = match[3] || "0";
      const patch = match[4] || "0";
      const prerelease = options.includePrerelease && match[5] ? `-${match[5]}` : "";
      const build = options.includePrerelease && match[6] ? `+${match[6]}` : "";
      return parse(`${major}.${minor}.${patch}${prerelease}${build}`, options);
    };
    module2.exports = coerce;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/truncate.js
var require_truncate = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/truncate.js"(exports2, module2) {
    "use strict";
    var parse = require_parse();
    var constants = require_constants();
    var SemVer = require_semver();
    var truncate = (version, truncation, options) => {
      if (!constants.RELEASE_TYPES.includes(truncation)) {
        return null;
      }
      const clonedVersion = cloneInputVersion(version, options);
      return clonedVersion && doTruncation(clonedVersion, truncation);
    };
    var cloneInputVersion = (version, options) => {
      const versionStringToParse = version instanceof SemVer ? version.version : version;
      return parse(versionStringToParse, options);
    };
    var doTruncation = (version, truncation) => {
      if (isPrerelease(truncation)) {
        return version.version;
      }
      version.prerelease = [];
      switch (truncation) {
        case "major":
          version.minor = 0;
          version.patch = 0;
          break;
        case "minor":
          version.patch = 0;
          break;
      }
      return version.format();
    };
    var isPrerelease = (type) => {
      return type.startsWith("pre");
    };
    module2.exports = truncate;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/internal/lrucache.js
var require_lrucache = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/internal/lrucache.js"(exports2, module2) {
    "use strict";
    var LRUCache = class {
      constructor() {
        this.max = 1e3;
        this.map = /* @__PURE__ */ new Map();
      }
      get(key) {
        const value = this.map.get(key);
        if (value === void 0) {
          return void 0;
        } else {
          this.map.delete(key);
          this.map.set(key, value);
          return value;
        }
      }
      delete(key) {
        return this.map.delete(key);
      }
      set(key, value) {
        const deleted = this.delete(key);
        if (!deleted && value !== void 0) {
          if (this.map.size >= this.max) {
            const firstKey = this.map.keys().next().value;
            this.delete(firstKey);
          }
          this.map.set(key, value);
        }
        return this;
      }
    };
    module2.exports = LRUCache;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/classes/range.js
var require_range = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/classes/range.js"(exports2, module2) {
    "use strict";
    var SPACE_CHARACTERS = /\s+/g;
    var Range = class _Range {
      constructor(range, options) {
        options = parseOptions(options);
        if (range instanceof _Range) {
          if (range.loose === !!options.loose && range.includePrerelease === !!options.includePrerelease) {
            return range;
          } else {
            return new _Range(range.raw, options);
          }
        }
        if (range instanceof Comparator) {
          this.raw = range.value;
          this.set = [[range]];
          this.formatted = void 0;
          return this;
        }
        this.options = options;
        this.loose = !!options.loose;
        this.includePrerelease = !!options.includePrerelease;
        this.raw = range.trim().replace(SPACE_CHARACTERS, " ");
        this.set = this.raw.split("||").map((r) => this.parseRange(r.trim())).filter((c) => c.length);
        if (!this.set.length) {
          throw new TypeError(`Invalid SemVer Range: ${this.raw}`);
        }
        if (this.set.length > 1) {
          const first = this.set[0];
          this.set = this.set.filter((c) => !isNullSet(c[0]));
          if (this.set.length === 0) {
            this.set = [first];
          } else if (this.set.length > 1) {
            for (const c of this.set) {
              if (c.length === 1 && isAny(c[0])) {
                this.set = [c];
                break;
              }
            }
          }
        }
        this.formatted = void 0;
      }
      get range() {
        if (this.formatted === void 0) {
          this.formatted = "";
          for (let i = 0; i < this.set.length; i++) {
            if (i > 0) {
              this.formatted += "||";
            }
            const comps = this.set[i];
            for (let k = 0; k < comps.length; k++) {
              if (k > 0) {
                this.formatted += " ";
              }
              this.formatted += comps[k].toString().trim();
            }
          }
        }
        return this.formatted;
      }
      format() {
        return this.range;
      }
      toString() {
        return this.range;
      }
      parseRange(range) {
        range = range.replace(BUILDSTRIPRE, "");
        const memoOpts = (this.options.includePrerelease && FLAG_INCLUDE_PRERELEASE) | (this.options.loose && FLAG_LOOSE);
        const memoKey = memoOpts + ":" + range;
        const cached = cache.get(memoKey);
        if (cached) {
          return cached;
        }
        const loose = this.options.loose;
        const hr = loose ? re[t.HYPHENRANGELOOSE] : re[t.HYPHENRANGE];
        range = range.replace(hr, hyphenReplace(this.options.includePrerelease));
        debug("hyphen replace", range);
        range = range.replace(re[t.COMPARATORTRIM], comparatorTrimReplace);
        debug("comparator trim", range);
        range = range.replace(re[t.TILDETRIM], tildeTrimReplace);
        debug("tilde trim", range);
        range = range.replace(re[t.CARETTRIM], caretTrimReplace);
        debug("caret trim", range);
        let rangeList = range.split(" ").map((comp) => parseComparator(comp, this.options)).join(" ").split(/\s+/).map((comp) => replaceGTE0(comp, this.options));
        if (loose) {
          rangeList = rangeList.filter((comp) => {
            debug("loose invalid filter", comp, this.options);
            return !!comp.match(re[t.COMPARATORLOOSE]);
          });
        }
        debug("range list", rangeList);
        const rangeMap = /* @__PURE__ */ new Map();
        const comparators = rangeList.map((comp) => new Comparator(comp, this.options));
        for (const comp of comparators) {
          if (isNullSet(comp)) {
            return [comp];
          }
          rangeMap.set(comp.value, comp);
        }
        if (rangeMap.size > 1 && rangeMap.has("")) {
          rangeMap.delete("");
        }
        const result = [...rangeMap.values()];
        cache.set(memoKey, result);
        return result;
      }
      intersects(range, options) {
        if (!(range instanceof _Range)) {
          throw new TypeError("a Range is required");
        }
        return this.set.some((thisComparators) => {
          return isSatisfiable(thisComparators, options) && range.set.some((rangeComparators) => {
            return isSatisfiable(rangeComparators, options) && thisComparators.every((thisComparator) => {
              return rangeComparators.every((rangeComparator) => {
                return thisComparator.intersects(rangeComparator, options);
              });
            });
          });
        });
      }
      // if ANY of the sets match ALL of its comparators, then pass
      test(version) {
        if (!version) {
          return false;
        }
        if (typeof version === "string") {
          try {
            version = new SemVer(version, this.options);
          } catch (er) {
            return false;
          }
        }
        for (let i = 0; i < this.set.length; i++) {
          if (testSet(this.set[i], version, this.options)) {
            return true;
          }
        }
        return false;
      }
    };
    module2.exports = Range;
    var LRU = require_lrucache();
    var cache = new LRU();
    var parseOptions = require_parse_options();
    var Comparator = require_comparator();
    var debug = require_debug();
    var SemVer = require_semver();
    var {
      safeRe: re,
      src,
      t,
      comparatorTrimReplace,
      tildeTrimReplace,
      caretTrimReplace
    } = require_re();
    var { FLAG_INCLUDE_PRERELEASE, FLAG_LOOSE } = require_constants();
    var BUILDSTRIPRE = new RegExp(src[t.BUILD], "g");
    var isNullSet = (c) => c.value === "<0.0.0-0";
    var isAny = (c) => c.value === "";
    var isSatisfiable = (comparators, options) => {
      let result = true;
      const remainingComparators = comparators.slice();
      let testComparator = remainingComparators.pop();
      while (result && remainingComparators.length) {
        result = remainingComparators.every((otherComparator) => {
          return testComparator.intersects(otherComparator, options);
        });
        testComparator = remainingComparators.pop();
      }
      return result;
    };
    var parseComparator = (comp, options) => {
      comp = comp.replace(re[t.BUILD], "");
      debug("comp", comp, options);
      comp = replaceCarets(comp, options);
      debug("caret", comp);
      comp = replaceTildes(comp, options);
      debug("tildes", comp);
      comp = replaceXRanges(comp, options);
      debug("xrange", comp);
      comp = replaceStars(comp, options);
      debug("stars", comp);
      return comp;
    };
    var isX = (id) => !id || id.toLowerCase() === "x" || id === "*";
    var invalidXRangeOrder = (M, m, p) => isX(M) && !isX(m) || isX(m) && p && !isX(p);
    var replaceTildes = (comp, options) => {
      return comp.trim().split(/\s+/).map((c) => replaceTilde(c, options)).join(" ");
    };
    var replaceTilde = (comp, options) => {
      const r = options.loose ? re[t.TILDELOOSE] : re[t.TILDE];
      const z = options.includePrerelease ? "-0" : "";
      return comp.replace(r, (_, M, m, p, pr) => {
        debug("tilde", comp, _, M, m, p, pr);
        let ret;
        if (isX(M)) {
          ret = "";
        } else if (isX(m)) {
          ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
        } else if (isX(p)) {
          ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
        } else if (pr) {
          debug("replaceTilde pr", pr);
          ret = `>=${M}.${m}.${p}-${pr} <${M}.${+m + 1}.0-0`;
        } else {
          ret = `>=${M}.${m}.${p} <${M}.${+m + 1}.0-0`;
        }
        debug("tilde return", ret);
        return ret;
      });
    };
    var replaceCarets = (comp, options) => {
      return comp.trim().split(/\s+/).map((c) => replaceCaret(c, options)).join(" ");
    };
    var replaceCaret = (comp, options) => {
      debug("caret", comp, options);
      const r = options.loose ? re[t.CARETLOOSE] : re[t.CARET];
      const z = options.includePrerelease ? "-0" : "";
      return comp.replace(r, (_, M, m, p, pr) => {
        debug("caret", comp, _, M, m, p, pr);
        let ret;
        if (isX(M)) {
          ret = "";
        } else if (isX(m)) {
          ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
        } else if (isX(p)) {
          if (M === "0") {
            ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
          } else {
            ret = `>=${M}.${m}.0${z} <${+M + 1}.0.0-0`;
          }
        } else if (pr) {
          debug("replaceCaret pr", pr);
          if (M === "0") {
            if (m === "0") {
              ret = `>=${M}.${m}.${p}-${pr} <${M}.${m}.${+p + 1}-0`;
            } else {
              ret = `>=${M}.${m}.${p}-${pr} <${M}.${+m + 1}.0-0`;
            }
          } else {
            ret = `>=${M}.${m}.${p}-${pr} <${+M + 1}.0.0-0`;
          }
        } else {
          debug("no pr");
          if (M === "0") {
            if (m === "0") {
              ret = `>=${M}.${m}.${p} <${M}.${m}.${+p + 1}-0`;
            } else {
              ret = `>=${M}.${m}.${p} <${M}.${+m + 1}.0-0`;
            }
          } else {
            ret = `>=${M}.${m}.${p} <${+M + 1}.0.0-0`;
          }
        }
        debug("caret return", ret);
        return ret;
      });
    };
    var replaceXRanges = (comp, options) => {
      debug("replaceXRanges", comp, options);
      return comp.split(/\s+/).map((c) => replaceXRange(c, options)).join(" ");
    };
    var replaceXRange = (comp, options) => {
      comp = comp.trim();
      const r = options.loose ? re[t.XRANGELOOSE] : re[t.XRANGE];
      return comp.replace(r, (ret, gtlt, M, m, p, pr) => {
        debug("xRange", comp, ret, gtlt, M, m, p, pr);
        if (invalidXRangeOrder(M, m, p)) {
          return comp;
        }
        const xM = isX(M);
        const xm = xM || isX(m);
        const xp = xm || isX(p);
        const anyX = xp;
        if (gtlt === "=" && anyX) {
          gtlt = "";
        }
        pr = options.includePrerelease ? "-0" : "";
        if (xM) {
          if (gtlt === ">" || gtlt === "<") {
            ret = "<0.0.0-0";
          } else {
            ret = "*";
          }
        } else if (gtlt && anyX) {
          if (xm) {
            m = 0;
          }
          p = 0;
          if (gtlt === ">") {
            gtlt = ">=";
            if (xm) {
              M = +M + 1;
              m = 0;
              p = 0;
            } else {
              m = +m + 1;
              p = 0;
            }
          } else if (gtlt === "<=") {
            gtlt = "<";
            if (xm) {
              M = +M + 1;
            } else {
              m = +m + 1;
            }
          }
          if (gtlt === "<") {
            pr = "-0";
          }
          ret = `${gtlt + M}.${m}.${p}${pr}`;
        } else if (xm) {
          ret = `>=${M}.0.0${pr} <${+M + 1}.0.0-0`;
        } else if (xp) {
          ret = `>=${M}.${m}.0${pr} <${M}.${+m + 1}.0-0`;
        }
        debug("xRange return", ret);
        return ret;
      });
    };
    var replaceStars = (comp, options) => {
      debug("replaceStars", comp, options);
      return comp.trim().replace(re[t.STAR], "");
    };
    var replaceGTE0 = (comp, options) => {
      debug("replaceGTE0", comp, options);
      return comp.trim().replace(re[options.includePrerelease ? t.GTE0PRE : t.GTE0], "");
    };
    var hyphenReplace = (incPr) => ($0, from, fM, fm, fp, fpr, fb, to, tM, tm, tp, tpr) => {
      if (isX(fM)) {
        from = "";
      } else if (isX(fm)) {
        from = `>=${fM}.0.0${incPr ? "-0" : ""}`;
      } else if (isX(fp)) {
        from = `>=${fM}.${fm}.0${incPr ? "-0" : ""}`;
      } else if (fpr) {
        from = `>=${from}`;
      } else {
        from = `>=${from}${incPr ? "-0" : ""}`;
      }
      if (isX(tM)) {
        to = "";
      } else if (isX(tm)) {
        to = `<${+tM + 1}.0.0-0`;
      } else if (isX(tp)) {
        to = `<${tM}.${+tm + 1}.0-0`;
      } else if (tpr) {
        to = `<=${tM}.${tm}.${tp}-${tpr}`;
      } else if (incPr) {
        to = `<${tM}.${tm}.${+tp + 1}-0`;
      } else {
        to = `<=${to}`;
      }
      return `${from} ${to}`.trim();
    };
    var testSet = (set, version, options) => {
      for (let i = 0; i < set.length; i++) {
        if (!set[i].test(version)) {
          return false;
        }
      }
      if (version.prerelease.length && !options.includePrerelease) {
        for (let i = 0; i < set.length; i++) {
          debug(set[i].semver);
          if (set[i].semver === Comparator.ANY) {
            continue;
          }
          if (set[i].semver.prerelease.length > 0) {
            const allowed2 = set[i].semver;
            if (allowed2.major === version.major && allowed2.minor === version.minor && allowed2.patch === version.patch) {
              return true;
            }
          }
        }
        return false;
      }
      return true;
    };
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/classes/comparator.js
var require_comparator = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/classes/comparator.js"(exports2, module2) {
    "use strict";
    var ANY = /* @__PURE__ */ Symbol("SemVer ANY");
    var Comparator = class _Comparator {
      static get ANY() {
        return ANY;
      }
      constructor(comp, options) {
        options = parseOptions(options);
        if (comp instanceof _Comparator) {
          if (comp.loose === !!options.loose) {
            return comp;
          } else {
            comp = comp.value;
          }
        }
        comp = comp.trim().split(/\s+/).join(" ");
        debug("comparator", comp, options);
        this.options = options;
        this.loose = !!options.loose;
        this.parse(comp);
        if (this.semver === ANY) {
          this.value = "";
        } else {
          this.value = this.operator + this.semver.version;
        }
        debug("comp", this);
      }
      parse(comp) {
        const r = this.options.loose ? re[t.COMPARATORLOOSE] : re[t.COMPARATOR];
        const m = comp.match(r);
        if (!m) {
          throw new TypeError(`Invalid comparator: ${comp}`);
        }
        this.operator = m[1] !== void 0 ? m[1] : "";
        if (this.operator === "=") {
          this.operator = "";
        }
        if (!m[2]) {
          this.semver = ANY;
        } else {
          this.semver = new SemVer(m[2], this.options.loose);
        }
      }
      toString() {
        return this.value;
      }
      test(version) {
        debug("Comparator.test", version, this.options.loose);
        if (this.semver === ANY || version === ANY) {
          return true;
        }
        if (typeof version === "string") {
          try {
            version = new SemVer(version, this.options);
          } catch (er) {
            return false;
          }
        }
        return cmp(version, this.operator, this.semver, this.options);
      }
      intersects(comp, options) {
        if (!(comp instanceof _Comparator)) {
          throw new TypeError("a Comparator is required");
        }
        if (this.operator === "") {
          if (this.value === "") {
            return true;
          }
          return new Range(comp.value, options).test(this.value);
        } else if (comp.operator === "") {
          if (comp.value === "") {
            return true;
          }
          return new Range(this.value, options).test(comp.semver);
        }
        options = parseOptions(options);
        if (options.includePrerelease && (this.value === "<0.0.0-0" || comp.value === "<0.0.0-0")) {
          return false;
        }
        if (!options.includePrerelease && (this.value.startsWith("<0.0.0") || comp.value.startsWith("<0.0.0"))) {
          return false;
        }
        if (this.operator.startsWith(">") && comp.operator.startsWith(">")) {
          return true;
        }
        if (this.operator.startsWith("<") && comp.operator.startsWith("<")) {
          return true;
        }
        if (this.semver.version === comp.semver.version && this.operator.includes("=") && comp.operator.includes("=")) {
          return true;
        }
        if (cmp(this.semver, "<", comp.semver, options) && this.operator.startsWith(">") && comp.operator.startsWith("<")) {
          return true;
        }
        if (cmp(this.semver, ">", comp.semver, options) && this.operator.startsWith("<") && comp.operator.startsWith(">")) {
          return true;
        }
        return false;
      }
    };
    module2.exports = Comparator;
    var parseOptions = require_parse_options();
    var { safeRe: re, t } = require_re();
    var cmp = require_cmp();
    var debug = require_debug();
    var SemVer = require_semver();
    var Range = require_range();
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/satisfies.js
var require_satisfies = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/functions/satisfies.js"(exports2, module2) {
    "use strict";
    var Range = require_range();
    var satisfies = (version, range, options) => {
      try {
        range = new Range(range, options);
      } catch (er) {
        return false;
      }
      return range.test(version);
    };
    module2.exports = satisfies;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/to-comparators.js
var require_to_comparators = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/to-comparators.js"(exports2, module2) {
    "use strict";
    var Range = require_range();
    var toComparators = (range, options) => new Range(range, options).set.map((comp) => comp.map((c) => c.value).join(" ").trim().split(" "));
    module2.exports = toComparators;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/max-satisfying.js
var require_max_satisfying = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/max-satisfying.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var Range = require_range();
    var maxSatisfying = (versions, range, options) => {
      let max = null;
      let maxSV = null;
      let rangeObj = null;
      try {
        rangeObj = new Range(range, options);
      } catch (er) {
        return null;
      }
      versions.forEach((v) => {
        if (rangeObj.test(v)) {
          if (!max || maxSV.compare(v) === -1) {
            max = v;
            maxSV = new SemVer(max, options);
          }
        }
      });
      return max;
    };
    module2.exports = maxSatisfying;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/min-satisfying.js
var require_min_satisfying = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/min-satisfying.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var Range = require_range();
    var minSatisfying = (versions, range, options) => {
      let min = null;
      let minSV = null;
      let rangeObj = null;
      try {
        rangeObj = new Range(range, options);
      } catch (er) {
        return null;
      }
      versions.forEach((v) => {
        if (rangeObj.test(v)) {
          if (!min || minSV.compare(v) === 1) {
            min = v;
            minSV = new SemVer(min, options);
          }
        }
      });
      return min;
    };
    module2.exports = minSatisfying;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/min-version.js
var require_min_version = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/min-version.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var Range = require_range();
    var gt = require_gt();
    var minVersion = (range, loose) => {
      range = new Range(range, loose);
      let minver = new SemVer("0.0.0");
      if (range.test(minver)) {
        return minver;
      }
      minver = new SemVer("0.0.0-0");
      if (range.test(minver)) {
        return minver;
      }
      minver = null;
      for (let i = 0; i < range.set.length; ++i) {
        const comparators = range.set[i];
        let setMin = null;
        comparators.forEach((comparator) => {
          const compver = new SemVer(comparator.semver.version);
          switch (comparator.operator) {
            case ">":
              if (compver.prerelease.length === 0) {
                compver.patch++;
              } else {
                compver.prerelease.push(0);
              }
              compver.raw = compver.format();
            /* fallthrough */
            case "":
            case ">=":
              if (!setMin || gt(compver, setMin)) {
                setMin = compver;
              }
              break;
            case "<":
            case "<=":
              break;
            /* istanbul ignore next */
            default:
              throw new Error(`Unexpected operation: ${comparator.operator}`);
          }
        });
        if (setMin && (!minver || gt(minver, setMin))) {
          minver = setMin;
        }
      }
      if (minver && range.test(minver)) {
        return minver;
      }
      return null;
    };
    module2.exports = minVersion;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/valid.js
var require_valid2 = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/valid.js"(exports2, module2) {
    "use strict";
    var Range = require_range();
    var validRange = (range, options) => {
      try {
        return new Range(range, options).range || "*";
      } catch (er) {
        return null;
      }
    };
    module2.exports = validRange;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/outside.js
var require_outside = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/outside.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var Comparator = require_comparator();
    var { ANY } = Comparator;
    var Range = require_range();
    var satisfies = require_satisfies();
    var gt = require_gt();
    var lt = require_lt();
    var lte = require_lte();
    var gte = require_gte();
    var outside = (version, range, hilo, options) => {
      version = new SemVer(version, options);
      range = new Range(range, options);
      let gtfn, ltefn, ltfn, comp, ecomp;
      switch (hilo) {
        case ">":
          gtfn = gt;
          ltefn = lte;
          ltfn = lt;
          comp = ">";
          ecomp = ">=";
          break;
        case "<":
          gtfn = lt;
          ltefn = gte;
          ltfn = gt;
          comp = "<";
          ecomp = "<=";
          break;
        default:
          throw new TypeError('Must provide a hilo val of "<" or ">"');
      }
      if (satisfies(version, range, options)) {
        return false;
      }
      for (let i = 0; i < range.set.length; ++i) {
        const comparators = range.set[i];
        let high = null;
        let low = null;
        comparators.forEach((comparator) => {
          if (comparator.semver === ANY) {
            comparator = new Comparator(">=0.0.0");
          }
          high = high || comparator;
          low = low || comparator;
          if (gtfn(comparator.semver, high.semver, options)) {
            high = comparator;
          } else if (ltfn(comparator.semver, low.semver, options)) {
            low = comparator;
          }
        });
        if (high.operator === comp || high.operator === ecomp) {
          return false;
        }
        if ((!low.operator || low.operator === comp) && ltefn(version, low.semver)) {
          return false;
        } else if (low.operator === ecomp && ltfn(version, low.semver)) {
          return false;
        }
      }
      return true;
    };
    module2.exports = outside;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/gtr.js
var require_gtr = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/gtr.js"(exports2, module2) {
    "use strict";
    var outside = require_outside();
    var gtr = (version, range, options) => outside(version, range, ">", options);
    module2.exports = gtr;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/ltr.js
var require_ltr = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/ltr.js"(exports2, module2) {
    "use strict";
    var outside = require_outside();
    var ltr = (version, range, options) => outside(version, range, "<", options);
    module2.exports = ltr;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/intersects.js
var require_intersects = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/intersects.js"(exports2, module2) {
    "use strict";
    var Range = require_range();
    var intersects = (r1, r2, options) => {
      r1 = new Range(r1, options);
      r2 = new Range(r2, options);
      return r1.intersects(r2, options);
    };
    module2.exports = intersects;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/simplify.js
var require_simplify = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/simplify.js"(exports2, module2) {
    "use strict";
    var satisfies = require_satisfies();
    var compare = require_compare();
    module2.exports = (versions, range, options) => {
      const set = [];
      let first = null;
      let prev = null;
      const v = versions.sort((a, b) => compare(a, b, options));
      for (const version of v) {
        const included = satisfies(version, range, options);
        if (included) {
          prev = version;
          if (!first) {
            first = version;
          }
        } else {
          if (prev) {
            set.push([first, prev]);
          }
          prev = null;
          first = null;
        }
      }
      if (first) {
        set.push([first, null]);
      }
      const ranges = [];
      for (const [min, max] of set) {
        if (min === max) {
          ranges.push(min);
        } else if (!max && min === v[0]) {
          ranges.push("*");
        } else if (!max) {
          ranges.push(`>=${min}`);
        } else if (min === v[0]) {
          ranges.push(`<=${max}`);
        } else {
          ranges.push(`${min} - ${max}`);
        }
      }
      const simplified = ranges.join(" || ");
      const original = typeof range.raw === "string" ? range.raw : String(range);
      return simplified.length < original.length ? simplified : range;
    };
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/subset.js
var require_subset = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/ranges/subset.js"(exports2, module2) {
    "use strict";
    var Range = require_range();
    var Comparator = require_comparator();
    var { ANY } = Comparator;
    var satisfies = require_satisfies();
    var compare = require_compare();
    var subset = (sub, dom, options = {}) => {
      if (sub === dom) {
        return true;
      }
      sub = new Range(sub, options);
      dom = new Range(dom, options);
      let sawNonNull = false;
      OUTER: for (const simpleSub of sub.set) {
        for (const simpleDom of dom.set) {
          const isSub = simpleSubset(simpleSub, simpleDom, options);
          sawNonNull = sawNonNull || isSub !== null;
          if (isSub) {
            continue OUTER;
          }
        }
        if (sawNonNull) {
          return false;
        }
      }
      return true;
    };
    var minimumVersionWithPreRelease = [new Comparator(">=0.0.0-0")];
    var minimumVersion = [new Comparator(">=0.0.0")];
    var simpleSubset = (sub, dom, options) => {
      if (sub === dom) {
        return true;
      }
      if (sub.length === 1 && sub[0].semver === ANY) {
        if (dom.length === 1 && dom[0].semver === ANY) {
          return true;
        } else if (options.includePrerelease) {
          sub = minimumVersionWithPreRelease;
        } else {
          sub = minimumVersion;
        }
      }
      if (dom.length === 1 && dom[0].semver === ANY) {
        if (options.includePrerelease) {
          return true;
        } else {
          dom = minimumVersion;
        }
      }
      const eqSet = /* @__PURE__ */ new Set();
      let gt, lt;
      for (const c of sub) {
        if (c.operator === ">" || c.operator === ">=") {
          gt = higherGT(gt, c, options);
        } else if (c.operator === "<" || c.operator === "<=") {
          lt = lowerLT(lt, c, options);
        } else {
          eqSet.add(c.semver);
        }
      }
      if (eqSet.size > 1) {
        return null;
      }
      let gtltComp;
      if (gt && lt) {
        gtltComp = compare(gt.semver, lt.semver, options);
        if (gtltComp > 0) {
          return null;
        } else if (gtltComp === 0 && (gt.operator !== ">=" || lt.operator !== "<=")) {
          return null;
        }
      }
      for (const eq of eqSet) {
        if (gt && !satisfies(eq, String(gt), options)) {
          return null;
        }
        if (lt && !satisfies(eq, String(lt), options)) {
          return null;
        }
        for (const c of dom) {
          if (!satisfies(eq, String(c), options)) {
            return false;
          }
        }
        return true;
      }
      let higher, lower;
      let hasDomLT, hasDomGT;
      let needDomLTPre = lt && !options.includePrerelease && lt.semver.prerelease.length ? lt.semver : false;
      let needDomGTPre = gt && !options.includePrerelease && gt.semver.prerelease.length ? gt.semver : false;
      if (needDomLTPre && needDomLTPre.prerelease.length === 1 && lt.operator === "<" && needDomLTPre.prerelease[0] === 0) {
        needDomLTPre = false;
      }
      for (const c of dom) {
        hasDomGT = hasDomGT || c.operator === ">" || c.operator === ">=";
        hasDomLT = hasDomLT || c.operator === "<" || c.operator === "<=";
        if (gt) {
          if (needDomGTPre) {
            if (c.semver.prerelease && c.semver.prerelease.length && c.semver.major === needDomGTPre.major && c.semver.minor === needDomGTPre.minor && c.semver.patch === needDomGTPre.patch) {
              needDomGTPre = false;
            }
          }
          if (c.operator === ">" || c.operator === ">=") {
            higher = higherGT(gt, c, options);
            if (higher === c && higher !== gt) {
              return false;
            }
          } else if (gt.operator === ">=" && !c.test(gt.semver)) {
            return false;
          }
        }
        if (lt) {
          if (needDomLTPre) {
            if (c.semver.prerelease && c.semver.prerelease.length && c.semver.major === needDomLTPre.major && c.semver.minor === needDomLTPre.minor && c.semver.patch === needDomLTPre.patch) {
              needDomLTPre = false;
            }
          }
          if (c.operator === "<" || c.operator === "<=") {
            lower = lowerLT(lt, c, options);
            if (lower === c && lower !== lt) {
              return false;
            }
          } else if (lt.operator === "<=" && !c.test(lt.semver)) {
            return false;
          }
        }
        if (!c.operator && (lt || gt) && gtltComp !== 0) {
          return false;
        }
      }
      if (gt && hasDomLT && !lt && gtltComp !== 0) {
        return false;
      }
      if (lt && hasDomGT && !gt && gtltComp !== 0) {
        return false;
      }
      if (needDomGTPre || needDomLTPre) {
        return false;
      }
      return true;
    };
    var higherGT = (a, b, options) => {
      if (!a) {
        return b;
      }
      const comp = compare(a.semver, b.semver, options);
      return comp > 0 ? a : comp < 0 ? b : b.operator === ">" && a.operator === ">=" ? b : a;
    };
    var lowerLT = (a, b, options) => {
      if (!a) {
        return b;
      }
      const comp = compare(a.semver, b.semver, options);
      return comp < 0 ? a : comp > 0 ? b : b.operator === "<" && a.operator === "<=" ? b : a;
    };
    module2.exports = subset;
  }
});

// node_modules/.pnpm/semver@7.8.5/node_modules/semver/index.js
var require_semver2 = __commonJS({
  "node_modules/.pnpm/semver@7.8.5/node_modules/semver/index.js"(exports2, module2) {
    "use strict";
    var internalRe = require_re();
    var constants = require_constants();
    var SemVer = require_semver();
    var identifiers = require_identifiers();
    var parse = require_parse();
    var valid = require_valid();
    var clean = require_clean();
    var inc = require_inc();
    var diff = require_diff();
    var major = require_major();
    var minor = require_minor();
    var patch = require_patch();
    var prerelease = require_prerelease();
    var compare = require_compare();
    var rcompare = require_rcompare();
    var compareLoose = require_compare_loose();
    var compareBuild = require_compare_build();
    var sort = require_sort();
    var rsort = require_rsort();
    var gt = require_gt();
    var lt = require_lt();
    var eq = require_eq();
    var neq = require_neq();
    var gte = require_gte();
    var lte = require_lte();
    var cmp = require_cmp();
    var coerce = require_coerce();
    var truncate = require_truncate();
    var Comparator = require_comparator();
    var Range = require_range();
    var satisfies = require_satisfies();
    var toComparators = require_to_comparators();
    var maxSatisfying = require_max_satisfying();
    var minSatisfying = require_min_satisfying();
    var minVersion = require_min_version();
    var validRange = require_valid2();
    var outside = require_outside();
    var gtr = require_gtr();
    var ltr = require_ltr();
    var intersects = require_intersects();
    var simplifyRange = require_simplify();
    var subset = require_subset();
    module2.exports = {
      parse,
      valid,
      clean,
      inc,
      diff,
      major,
      minor,
      patch,
      prerelease,
      compare,
      rcompare,
      compareLoose,
      compareBuild,
      sort,
      rsort,
      gt,
      lt,
      eq,
      neq,
      gte,
      lte,
      cmp,
      coerce,
      truncate,
      Comparator,
      Range,
      satisfies,
      toComparators,
      maxSatisfying,
      minSatisfying,
      minVersion,
      validRange,
      outside,
      gtr,
      ltr,
      intersects,
      simplifyRange,
      subset,
      SemVer,
      re: internalRe.re,
      src: internalRe.src,
      tokens: internalRe.t,
      SEMVER_SPEC_VERSION: constants.SEMVER_SPEC_VERSION,
      RELEASE_TYPES: constants.RELEASE_TYPES,
      compareIdentifiers: identifiers.compareIdentifiers,
      rcompareIdentifiers: identifiers.rcompareIdentifiers
    };
  }
});

// src/action.ts
var action_exports = {};
__export(action_exports, {
  channelBranchAllowed: () => channelBranchAllowed,
  channelFromBranch: () => channelFromBranch,
  isSemVergeReleasePullRequest: () => isSemVergeReleasePullRequest,
  run: () => run
});
module.exports = __toCommonJS(action_exports);
var import_node_crypto2 = require("node:crypto");
var import_node_fs = require("node:fs");
var import_node_child_process3 = require("node:child_process");
var import_node_util3 = require("node:util");
var import_node_path4 = require("node:path");

// src/metadata.ts
var ALLOWED_TYPES = /* @__PURE__ */ new Set(["feature", "fix", "breaking", "docs", "internal", "other"]);
var ALLOWED_IMPACTS = /* @__PURE__ */ new Set(["new", "improved", "fixed", "changed"]);
var METADATA_OPEN_MARKER = "<!--";
var METADATA_NAME = "semverge";
var METADATA_CLOSE_MARKER = "-->";
function isWhitespaceCharacter(value) {
  return value !== "" && value.trim() === "";
}
function metadataPayload(body) {
  let searchFrom = 0;
  while (searchFrom < body.length) {
    const start = body.indexOf(METADATA_OPEN_MARKER, searchFrom);
    if (start < 0) return void 0;
    let cursor = start + METADATA_OPEN_MARKER.length;
    while (cursor < body.length && isWhitespaceCharacter(body[cursor] ?? "")) {
      cursor += 1;
    }
    if (body.slice(cursor, cursor + METADATA_NAME.length).toLowerCase() !== METADATA_NAME) {
      searchFrom = start + METADATA_OPEN_MARKER.length;
      continue;
    }
    cursor += METADATA_NAME.length;
    const releaseWhitespaceStart = cursor;
    while (cursor < body.length && isWhitespaceCharacter(body[cursor] ?? "")) {
      cursor += 1;
    }
    if (cursor > releaseWhitespaceStart && body.slice(cursor, cursor + "release".length).toLowerCase() === "release") {
      cursor += "release".length;
    }
    while (cursor < body.length && isWhitespaceCharacter(body[cursor] ?? "")) {
      cursor += 1;
    }
    const close = body.indexOf(METADATA_CLOSE_MARKER, cursor);
    if (close < 0) return void 0;
    return body.slice(cursor, close);
  }
  return void 0;
}
function nonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}
function parseBoolean(value) {
  const normalized = value.trim().toLowerCase();
  if (["true", "yes", "1"].includes(normalized)) {
    return true;
  }
  if (["false", "no", "0"].includes(normalized)) {
    return false;
  }
  return void 0;
}
function parseValue(value) {
  const trimmed = value.trim().replace(/^['"]|['"]$/g, "");
  const booleanValue2 = parseBoolean(trimmed);
  if (booleanValue2 !== void 0) {
    return booleanValue2;
  }
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    return trimmed.slice(1, -1).split(",").map((item) => item.trim().replace(/^['"]|['"]$/g, "")).filter(Boolean);
  }
  return trimmed || void 0;
}
function parseJsonMetadata(value) {
  try {
    const parsed = JSON.parse(value);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    const object = parsed;
    const result = {};
    if (typeof object.type === "string" && ALLOWED_TYPES.has(object.type)) {
      result.type = object.type;
    }
    for (const key of ["customer", "headline", "outcome", "detail", "migration", "internal", "announcement"]) {
      if (nonEmptyString(object[key])) {
        result[key] = object[key].trim();
      }
    }
    if (typeof object.impact === "string" && ALLOWED_IMPACTS.has(object.impact)) {
      result.impact = object.impact;
    }
    if (nonEmptyString(object.action)) {
      result.action = object.action.trim();
    }
    if (Array.isArray(object.audience)) {
      result.audience = object.audience.filter(nonEmptyString).map((item) => item.trim());
    }
    if (typeof object.breaking === "boolean") {
      result.breaking = object.breaking;
    }
    if (typeof object.skip === "boolean") {
      result.skip = object.skip;
    }
    if (Array.isArray(object.readiness)) {
      result.readiness = object.readiness.filter((item) => typeof item === "string" && item.trim().length > 0).map((item) => item.trim());
    }
    return result;
  } catch {
    return null;
  }
}
function parseSemVergeMetadata(body = "") {
  const payload = metadataPayload(body)?.trim() ?? "";
  if (!payload) {
    return {};
  }
  const json = parseJsonMetadata(payload);
  if (json) {
    return json;
  }
  const result = {};
  for (const rawLine of payload.split(/\r?\n/)) {
    const line = rawLine.trim().replace(/^[-*]\s+/, "");
    const separator = line.indexOf(":");
    if (separator < 1) {
      continue;
    }
    const key = line.slice(0, separator).trim().toLowerCase();
    const parsed = parseValue(line.slice(separator + 1));
    if (parsed === void 0) {
      continue;
    }
    if (key === "type" && typeof parsed === "string" && ALLOWED_TYPES.has(parsed)) {
      result.type = parsed;
    } else if (["customer", "headline", "outcome", "detail", "migration", "internal", "announcement", "action"].includes(key) && typeof parsed === "string") {
      result[key] = parsed;
    } else if (key === "impact" && typeof parsed === "string" && ALLOWED_IMPACTS.has(parsed)) {
      result.impact = parsed;
    } else if ((key === "breaking" || key === "skip") && typeof parsed === "boolean") {
      result[key] = parsed;
    } else if (key === "readiness") {
      result.readiness = Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string").map((item) => item.trim()).filter(Boolean) : typeof parsed === "string" ? parsed.split(",").map((item) => item.trim()).filter(Boolean) : [];
    } else if (key === "audience") {
      result.audience = Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string").map((item) => item.trim()).filter(Boolean) : typeof parsed === "string" ? parsed.split(",").map((item) => item.trim()).filter(Boolean) : [];
    }
  }
  return result;
}

// src/changes.ts
var LABEL_KIND = {
  "ship:feature": "feature",
  "ship:fix": "fix",
  "ship:breaking": "breaking",
  "ship:internal": "internal",
  "ship:docs": "docs"
};
function isWhitespaceCharacter2(value) {
  return value !== "" && value.trim() === "";
}
function isAsciiLetter(value) {
  const code = value.charCodeAt(0);
  return code >= 65 && code <= 90 || code >= 97 && code <= 122;
}
function containsLineTerminator(value) {
  for (let index = 0; index < value.length; index += 1) {
    if (value[index] === "\r" || value[index] === "\n" || value[index] === "\u2028" || value[index] === "\u2029") {
      return true;
    }
  }
  return false;
}
var BUILTIN_CHANNEL_POLICIES = {
  beta: { label: "ship:beta", prerelease: "beta" },
  rc: { label: "ship:rc", prerelease: "rc" },
  nightly: { label: "ship:nightly", prerelease: "nightly" },
  canary: { label: "ship:canary", prerelease: "canary" }
};
function releaseChannelFromLabels(labels, channels) {
  const normalized = new Set([...labels].map((label) => label.trim().toLowerCase()));
  const match = Object.entries(channels ?? BUILTIN_CHANNEL_POLICIES).find(([, policy]) => normalized.has(policy.label.toLowerCase()));
  return match ? { name: match[0], policy: match[1] } : void 0;
}
function prereleaseChannelFromLabels(labels, channels) {
  return releaseChannelFromLabels(labels, channels)?.policy.prerelease;
}
function normalizeLabels(labels) {
  return [...new Set((labels ?? []).map((label) => label.trim().toLowerCase()).filter(Boolean))];
}
function kindFromConventionalType(type) {
  switch (type.toLowerCase()) {
    case "feat":
    case "feature":
      return "feature";
    case "fix":
    case "bugfix":
    case "perf":
      return "fix";
    case "docs":
      return "docs";
    case "chore":
    case "ci":
    case "build":
    case "refactor":
    case "revert":
    case "style":
    case "test":
      return "internal";
    default:
      return "other";
  }
}
function hasBreakingFooter(body) {
  return /(?:^|\n)BREAKING(?:-|\s)CHANGE\s*:/im.test(body);
}
function customerImpact(kind, breaking) {
  if (breaking || kind === "breaking") {
    return "changed";
  }
  if (kind === "feature") {
    return "new";
  }
  if (kind === "fix") {
    return "fixed";
  }
  return "improved";
}
function parseTitle(title) {
  const normalizedTitle = title.trim();
  let cursor = 0;
  while (cursor < normalizedTitle.length && isAsciiLetter(normalizedTitle[cursor] ?? "")) {
    cursor += 1;
  }
  if (cursor === 0) {
    return { kind: "other", description: normalizedTitle, breaking: false };
  }
  const type = normalizedTitle.slice(0, cursor);
  let scope;
  if (normalizedTitle[cursor] === "(") {
    const scopeStart = cursor + 1;
    const scopeEnd = normalizedTitle.indexOf(")", scopeStart);
    if (scopeEnd <= scopeStart) {
      return { kind: "other", description: normalizedTitle, breaking: false };
    }
    scope = normalizedTitle.slice(scopeStart, scopeEnd).trim();
    cursor = scopeEnd + 1;
  }
  const breaking = normalizedTitle[cursor] === "!";
  if (breaking) {
    cursor += 1;
  }
  if (normalizedTitle[cursor] !== ":") {
    return { kind: "other", description: normalizedTitle, breaking: false };
  }
  cursor += 1;
  while (cursor < normalizedTitle.length && isWhitespaceCharacter2(normalizedTitle[cursor] ?? "")) {
    cursor += 1;
  }
  const description = normalizedTitle.slice(cursor);
  if (!description || containsLineTerminator(description)) {
    return { kind: "other", description: normalizedTitle, breaking: false };
  }
  const result = {
    kind: kindFromConventionalType(type),
    description,
    breaking
  };
  if (scope !== void 0) {
    result.scope = scope;
  }
  return result;
}
function labelKind(labels) {
  for (const label of labels) {
    const kind = LABEL_KIND[label];
    if (kind) {
      return kind;
    }
  }
  return void 0;
}
function bumpForKind(kind, breaking) {
  if (breaking || kind === "breaking") {
    return "major";
  }
  if (kind === "feature") {
    return "minor";
  }
  if (kind === "fix") {
    return "patch";
  }
  return "none";
}
function bumpForChange(change) {
  return change.forcedBump ?? bumpForKind(change.kind, change.breaking);
}
function parseChange(input2) {
  const body = input2.body ?? "";
  const labels = normalizeLabels(input2.labels);
  const parsed = parseTitle(input2.title);
  const metadata = parseSemVergeMetadata(body);
  const overriddenKind = labelKind(labels);
  const kind = metadata.type ?? overriddenKind ?? parsed.kind;
  const breaking = metadata.breaking ?? (labels.includes("ship:breaking") || parsed.breaking || hasBreakingFooter(body) || kind === "breaking");
  const skipped = metadata.skip === true || labels.includes("ship:skip");
  const description = parsed.description || input2.title.trim();
  const customerCommunication2 = {
    ...metadata.headline ? { headline: metadata.headline } : {},
    outcome: metadata.outcome ?? metadata.customer ?? description,
    ...metadata.detail ? { detail: metadata.detail } : {},
    impact: metadata.impact ?? customerImpact(kind, breaking),
    ...metadata.action ? { actionRequired: metadata.action } : {},
    ...metadata.audience && metadata.audience.length > 0 ? { audience: [...metadata.audience] } : {}
  };
  const customerSummary = customerCommunication2.outcome;
  const change = {
    title: input2.title.trim(),
    description,
    source: input2.source,
    labels,
    kind,
    breaking,
    skipped,
    customerSummary,
    customerCommunication: customerCommunication2,
    readiness: metadata.readiness ?? []
  };
  for (const [key, value] of Object.entries({
    sha: input2.sha,
    number: input2.number,
    url: input2.url,
    author: input2.author,
    mergedAt: input2.mergedAt,
    files: input2.files,
    scope: parsed.scope,
    internalSummary: metadata.internal,
    migration: metadata.migration,
    announcement: metadata.announcement
  })) {
    if (value !== void 0) {
      change[key] = value;
    }
  }
  return change;
}
function formatChangeReference(change) {
  const customerText = change.customerCommunication?.headline ?? change.customerCommunication?.outcome ?? change.customerSummary;
  if (change.number !== void 0 && change.url) {
    return `[${customerText}](${change.url}) (#${change.number})`;
  }
  if (change.number !== void 0) {
    return `${customerText} (#${change.number})`;
  }
  return customerText;
}

// src/config.ts
var import_yaml3 = __toESM(require_dist(), 1);

// src/agent-interface.ts
var import_yaml = __toESM(require_dist(), 1);
var AGENT_INTERFACE_FORMAT = "semverge.agent-interface/v1";
var DEFAULT_AGENT_INTERFACE_FILE = "agent-interface.json";
var INTERFACE_SECTIONS = ["tools", "resources", "resourceTemplates", "prompts", "instructions"];
function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
function text(value) {
  return typeof value === "string" && value.trim() ? value : void 0;
}
function canonicalize(value) {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }
  if (isRecord(value)) {
    const result = {};
    for (const key of Object.keys(value).sort()) {
      if (key === "_meta" || value[key] === void 0) continue;
      result[key] = canonicalize(value[key]);
    }
    return result;
  }
  return value;
}
function compact(value) {
  for (const key of Object.keys(value)) {
    if (value[key] === void 0) delete value[key];
  }
  return value;
}
function list(value) {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}
function byKey(items, key) {
  const seen = /* @__PURE__ */ new Map();
  for (const item of items) seen.set(key(item), item);
  return [...seen.values()].sort((a, b) => key(a).localeCompare(key(b)));
}
function normalizeInterface(raw, ignore = []) {
  const skip = new Set(ignore);
  const serverInfo = isRecord(raw.serverInfo) ? raw.serverInfo : void 0;
  const tools = skip.has("tools") ? [] : byKey(list(raw.tools).filter((tool) => text(tool.name)).map((tool) => compact({
    name: String(tool.name),
    title: text(tool.title),
    description: text(tool.description),
    inputSchema: isRecord(tool.inputSchema) ? canonicalize(tool.inputSchema) : void 0,
    outputSchema: isRecord(tool.outputSchema) ? canonicalize(tool.outputSchema) : void 0,
    annotations: isRecord(tool.annotations) ? canonicalize(tool.annotations) : void 0
  })), (tool) => tool.name);
  const resources = skip.has("resources") ? [] : byKey(list(raw.resources).filter((item) => text(item.uri)).map((item) => compact({
    uri: String(item.uri),
    name: text(item.name),
    title: text(item.title),
    description: text(item.description),
    mimeType: text(item.mimeType)
  })), (item) => item.uri);
  const resourceTemplates = skip.has("resourceTemplates") ? [] : byKey(list(raw.resourceTemplates).filter((item) => text(item.uriTemplate)).map((item) => compact({
    uriTemplate: String(item.uriTemplate),
    name: text(item.name),
    title: text(item.title),
    description: text(item.description),
    mimeType: text(item.mimeType)
  })), (item) => item.uriTemplate);
  const prompts = skip.has("prompts") ? [] : byKey(list(raw.prompts).filter((item) => text(item.name)).map((item) => {
    const args = list(item.arguments).filter((arg) => text(arg.name)).map((arg) => compact({
      name: String(arg.name),
      description: text(arg.description),
      required: arg.required === true ? true : void 0
    })).sort((a, b) => a.name.localeCompare(b.name));
    return compact({
      name: String(item.name),
      title: text(item.title),
      description: text(item.description),
      arguments: args.length > 0 ? args : void 0
    });
  }), (item) => item.name);
  const server = serverInfo ? compact({ name: text(serverInfo.name) }) : void 0;
  return compact({
    format: AGENT_INTERFACE_FORMAT,
    server: server && Object.keys(server).length > 0 ? server : void 0,
    instructions: skip.has("instructions") ? void 0 : text(raw.instructions),
    tools,
    resources,
    resourceTemplates,
    prompts
  });
}
function parseInterfaceDocument(content, source = "interface file", ignore = []) {
  let value;
  try {
    value = JSON.parse(content);
  } catch (error2) {
    throw new Error(`${source} is not valid JSON: ${error2 instanceof Error ? error2.message : String(error2)}`);
  }
  if (Array.isArray(value)) {
    return normalizeInterface({ tools: value }, ignore);
  }
  if (!isRecord(value)) {
    throw new Error(`${source} must contain a JSON object or an array of tools.`);
  }
  if (value.format !== void 0 && value.format !== AGENT_INTERFACE_FORMAT) {
    throw new Error(`${source} uses format ${String(value.format)}, but this SemVerge reads ${AGENT_INTERFACE_FORMAT}.`);
  }
  return normalizeInterface({
    serverInfo: value.server ?? value.serverInfo,
    instructions: value.instructions,
    tools: value.tools,
    resources: value.resources,
    resourceTemplates: value.resourceTemplates,
    prompts: value.prompts
  }, ignore);
}
function splitCommand(line) {
  const parts = [];
  let current = "";
  let quote;
  let started = false;
  for (const char of line.trim()) {
    if (quote) {
      if (char === quote) quote = void 0;
      else current += char;
    } else if (char === '"' || char === "'") {
      quote = char;
      started = true;
    } else if (/\s/.test(char)) {
      if (started) parts.push(current);
      current = "";
      started = false;
    } else {
      current += char;
      started = true;
    }
  }
  if (quote) throw new Error(`The server command has an unclosed ${quote} quote.`);
  if (started) parts.push(current);
  const [command, ...args] = parts;
  if (!command) throw new Error("The server command is empty.");
  return { command, args };
}
function stringRecord(value) {
  if (value === void 0) return {};
  if (!isRecord(value) || Object.values(value).some((item) => typeof item !== "string")) return void 0;
  return value;
}
function validateAgentInterfaceSection(raw, issues) {
  const value = raw.agentInterface;
  if (value === void 0) return;
  if (!isRecord(value)) {
    issues.push({ path: "agentInterface", severity: "error", message: "must be an object" });
    return;
  }
  if (value.file !== void 0 && (typeof value.file !== "string" || !value.file.trim())) {
    issues.push({ path: "agentInterface.file", severity: "error", message: "must be a non-empty path" });
  }
  if (value.ignore !== void 0 && (!Array.isArray(value.ignore) || value.ignore.some((item) => !INTERFACE_SECTIONS.includes(item)))) {
    issues.push({ path: "agentInterface.ignore", severity: "error", message: `must list only: ${INTERFACE_SECTIONS.join(", ")}` });
  }
  if (value.server === void 0) return;
  const server = value.server;
  if (!isRecord(server)) {
    issues.push({ path: "agentInterface.server", severity: "error", message: "must be an object with command or url" });
    return;
  }
  const hasCommand = typeof server.command === "string" && server.command.trim().length > 0;
  const hasUrl = typeof server.url === "string" && server.url.trim().length > 0;
  if (hasCommand === hasUrl) {
    issues.push({ path: "agentInterface.server", severity: "error", message: "needs exactly one of command (a local server) or url (a remote server)" });
  }
  if (hasUrl && !/^https?:\/\//i.test(String(server.url))) {
    issues.push({ path: "agentInterface.server.url", severity: "error", message: "must start with http:// or https://" });
  }
  if (server.args !== void 0 && (!Array.isArray(server.args) || server.args.some((item) => typeof item !== "string"))) {
    issues.push({ path: "agentInterface.server.args", severity: "error", message: "must be a list of strings" });
  }
  if (server.cwd !== void 0 && typeof server.cwd !== "string") {
    issues.push({ path: "agentInterface.server.cwd", severity: "error", message: "must be a string" });
  }
  if (stringRecord(server.headers) === void 0) {
    issues.push({ path: "agentInterface.server.headers", severity: "error", message: "must map header names to strings" });
  }
  if (server.timeoutMs !== void 0 && (typeof server.timeoutMs !== "number" || server.timeoutMs < 1e3 || server.timeoutMs > 6e5)) {
    issues.push({ path: "agentInterface.server.timeoutMs", severity: "error", message: "must be a number from 1000 to 600000" });
  }
}
function agentInterfaceConfigFromContent(content, fileName = ".semverge.yml") {
  const fallback = { file: DEFAULT_AGENT_INTERFACE_FILE, ignore: [] };
  if (!content?.trim()) return fallback;
  const raw = fileName.toLowerCase().endsWith(".json") ? JSON.parse(content) : (0, import_yaml.parse)(content);
  if (!isRecord(raw)) return fallback;
  const issues = [];
  validateAgentInterfaceSection(raw, issues);
  const errors = issues.filter((issue2) => issue2.severity === "error");
  if (errors.length > 0) {
    throw new Error(`${fileName} has an invalid agentInterface section: ${errors.map((issue2) => `${issue2.path} ${issue2.message}`).join("; ")}`);
  }
  const section2 = raw.agentInterface;
  if (!isRecord(section2)) return fallback;
  const config = {
    file: typeof section2.file === "string" ? section2.file.trim() : DEFAULT_AGENT_INTERFACE_FILE,
    ignore: Array.isArray(section2.ignore) ? section2.ignore : []
  };
  const server = section2.server;
  if (isRecord(server)) {
    const timeoutMs = typeof server.timeoutMs === "number" ? server.timeoutMs : void 0;
    if (typeof server.url === "string") {
      config.server = { url: server.url.trim(), headers: stringRecord(server.headers) ?? {}, timeoutMs };
    } else if (typeof server.command === "string") {
      const parsed = splitCommand(server.command);
      config.server = {
        command: parsed.command,
        args: [...parsed.args, ...Array.isArray(server.args) ? server.args : []],
        cwd: typeof server.cwd === "string" ? server.cwd : void 0,
        timeoutMs
      };
    }
  }
  return config;
}

// src/registries.ts
var PYPI_JSON_URL = "https://pypi.org/pypi";
var CRATES_IO_API_URL = "https://crates.io/api/v1/crates";
var DOCKER_HUB_REGISTRY = "registry-1.docker.io";
var OCI_MANIFEST_ACCEPT = [
  "application/vnd.oci.image.index.v1+json",
  "application/vnd.oci.image.manifest.v1+json",
  "application/vnd.docker.distribution.manifest.list.v2+json",
  "application/vnd.docker.distribution.manifest.v2+json"
].join(", ");
function defaultFetcher(input2, init) {
  return fetch(input2, init);
}
function packageIdentity(name, version) {
  const packageName = name.trim();
  const packageVersion = version.trim();
  if (!packageName || !packageVersion) {
    throw new Error("SemVerge cannot check registry idempotency without a package name and version.");
  }
  return { name: packageName, version: packageVersion };
}
function registryError(registry, name, version, status) {
  return new Error(`Could not verify ${name}@${version} in the ${registry} registry (HTTP ${status}). Fix registry access and retry; SemVerge will not assume the version is absent.`);
}
function ociRegistryError(image, version, detail) {
  return new Error(`Could not verify ${image}:${version} in the OCI registry: ${detail}; SemVerge will not assume the image tag is absent.`);
}
function parseOciImageRepository(value) {
  const image = value.trim();
  const segments = image.split("/");
  const first = segments[0] ?? "";
  const hasExplicitRegistry = segments.length > 1 && (first.includes(".") || first.includes(":") || first === "localhost");
  const registry = (hasExplicitRegistry ? first : DOCKER_HUB_REGISTRY).toLowerCase();
  const repositorySegments = hasExplicitRegistry ? segments.slice(1) : segments;
  if (!image || image.includes("@") || image.includes("\\") || image.startsWith("/") || image.endsWith("/") || repositorySegments.length === 0 || repositorySegments.some((segment) => !/^[a-z0-9]+(?:[._-][a-z0-9]+)*$/.test(segment))) {
    throw new Error(`SemVerge OCI image entries must be untagged repository references such as ghcr.io/acme/app: ${value}`);
  }
  if (!/^[a-z0-9][a-z0-9._:-]*$/.test(registry)) {
    throw new Error(`SemVerge OCI image entries must use a valid registry host: ${value}`);
  }
  return {
    registry: registry === "docker.io" ? DOCKER_HUB_REGISTRY : registry,
    repository: (!hasExplicitRegistry && repositorySegments.length === 1 ? ["library", ...repositorySegments] : repositorySegments).join("/")
  };
}
async function responseJson(response, registry, name, version) {
  try {
    return await response.json();
  } catch {
    throw new Error(`Could not verify ${name}@${version} in the ${registry} registry: the registry returned invalid JSON; SemVerge will not assume the version is absent.`);
  }
}
async function pythonVersionExists(name, version, fetcher) {
  const encodedName = encodeURIComponent(name);
  const response = await fetcher(`${PYPI_JSON_URL}/${encodedName}/json`, {
    headers: { accept: "application/json" }
  });
  if (response.status === 404) {
    return false;
  }
  if (!response.ok) {
    throw registryError("PyPI", name, version, response.status);
  }
  const payload = await responseJson(response, "PyPI", name, version);
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error(`Could not verify ${name}@${version} in the PyPI registry: the registry response was not an object; SemVerge will not assume the version is absent.`);
  }
  const releases = payload.releases;
  if (!releases || typeof releases !== "object" || Array.isArray(releases)) {
    throw new Error(`Could not verify ${name}@${version} in the PyPI registry: the registry response did not contain release metadata; SemVerge will not assume the version is absent.`);
  }
  return Object.prototype.hasOwnProperty.call(releases, version);
}
async function rustVersionExists(name, version, fetcher) {
  const encodedName = encodeURIComponent(name);
  const encodedVersion = encodeURIComponent(version);
  const response = await fetcher(`${CRATES_IO_API_URL}/${encodedName}/${encodedVersion}`, {
    headers: {
      accept: "application/json",
      "user-agent": "semverge-release-engine"
    }
  });
  if (response.status === 404) {
    return false;
  }
  if (!response.ok) {
    throw registryError("crates.io", name, version, response.status);
  }
  await responseJson(response, "crates.io", name, version);
  return true;
}
function publishConfigForEcosystem(config, ecosystem) {
  if (ecosystem === "node") {
    return config.publishing.npm;
  }
  if (ecosystem === "python") {
    return config.publishing.python;
  }
  if (ecosystem === "rust") {
    return config.publishing.rust;
  }
  return { enabled: false, command: "", idempotency: "declared" };
}
function publisherName(ecosystem) {
  if (ecosystem === "node") {
    return "npm";
  }
  if (ecosystem === "python") {
    return "PyPI";
  }
  if (ecosystem === "rust") {
    return "crates.io";
  }
  return "repository-only";
}
async function registryVersionExists(ecosystem, name, version, fetcher = defaultFetcher) {
  const identity = packageIdentity(name, version);
  if (ecosystem === "python") {
    return pythonVersionExists(identity.name, identity.version, fetcher);
  }
  return rustVersionExists(identity.name, identity.version, fetcher);
}
function bearerChallenge(header) {
  const match = header?.match(/^\s*Bearer\s+(.+)$/i);
  if (!match) {
    return null;
  }
  const challenge = match[1];
  if (!challenge) {
    return null;
  }
  const values = {};
  const parameters = /([A-Za-z][A-Za-z0-9_-]*)=(?:"([^"]*)"|([^,]*))/g;
  for (const item of challenge.matchAll(parameters)) {
    const key = item[1];
    if (key) {
      values[key.toLowerCase()] = (item[2] ?? item[3] ?? "").trim();
    }
  }
  if (!values.realm) {
    return null;
  }
  return { realm: values.realm, ...values.service ? { service: values.service } : {}, ...values.scope ? { scope: values.scope } : {} };
}
async function bearerToken(challenge, image, version, fetcher) {
  let tokenUrl;
  try {
    tokenUrl = new URL(challenge.realm);
  } catch {
    throw ociRegistryError(image, version, "the registry returned an invalid bearer-token realm");
  }
  if (tokenUrl.protocol !== "https:" && tokenUrl.protocol !== "http:") {
    throw ociRegistryError(image, version, "the registry returned an unsupported bearer-token realm");
  }
  if (challenge.service) tokenUrl.searchParams.set("service", challenge.service);
  if (challenge.scope) tokenUrl.searchParams.set("scope", challenge.scope);
  const response = await fetcher(tokenUrl.toString(), { headers: { accept: "application/json" } });
  if (!response.ok) {
    throw ociRegistryError(image, version, `the bearer-token request returned HTTP ${response.status}`);
  }
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw ociRegistryError(image, version, "the bearer-token response was not valid JSON");
  }
  const record3 = payload && typeof payload === "object" && !Array.isArray(payload) ? payload : null;
  const token = record3 && (typeof record3.token === "string" ? record3.token : typeof record3.access_token === "string" ? record3.access_token : "");
  if (!token) {
    throw ociRegistryError(image, version, "the bearer-token response did not contain a token");
  }
  return token;
}
function ociManifestUrl(reference, version) {
  const repository = reference.repository.split("/").map(encodeURIComponent).join("/");
  return `https://${reference.registry}/v2/${repository}/manifests/${encodeURIComponent(version)}`;
}
function renderOciPublishCommand(command, image, version) {
  const rendered = command.trim().replaceAll("{image}", image).replaceAll("{version}", version);
  if (!rendered) {
    throw new Error("SemVerge cannot publish an OCI image with an empty command.");
  }
  return rendered;
}
async function ociManifestResponse(image, version, fetcher) {
  const normalizedImage = image.trim();
  const normalizedVersion = version.trim();
  if (!normalizedImage || !normalizedVersion) {
    throw new Error("SemVerge cannot check OCI idempotency without an image repository and version.");
  }
  const reference = parseOciImageRepository(normalizedImage);
  const url = ociManifestUrl(reference, normalizedVersion);
  const baseHeaders = { accept: OCI_MANIFEST_ACCEPT, "user-agent": "semverge-release-engine" };
  let response = await fetcher(url, { headers: baseHeaders });
  if (response.status === 401) {
    const challenge = bearerChallenge(response.headers.get("www-authenticate"));
    if (!challenge) {
      throw ociRegistryError(normalizedImage, normalizedVersion, "the registry requires authentication but did not provide a bearer challenge");
    }
    const token = await bearerToken(challenge, normalizedImage, normalizedVersion, fetcher);
    response = await fetcher(url, { headers: { ...baseHeaders, authorization: `Bearer ${token}` } });
  }
  return response;
}
async function ociImageVersionExists(image, version, fetcher = defaultFetcher) {
  const normalizedImage = image.trim();
  const normalizedVersion = version.trim();
  const response = await ociManifestResponse(normalizedImage, normalizedVersion, fetcher);
  if (response.status === 404) {
    return false;
  }
  if (!response.ok) {
    throw ociRegistryError(normalizedImage, normalizedVersion, `the registry returned HTTP ${response.status}`);
  }
  return true;
}
async function ociImageVersionDigest(image, version, fetcher = defaultFetcher) {
  const normalizedImage = image.trim();
  const normalizedVersion = version.trim();
  const response = await ociManifestResponse(normalizedImage, normalizedVersion, fetcher);
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw ociRegistryError(normalizedImage, normalizedVersion, `the registry returned HTTP ${response.status}`);
  }
  const digest = response.headers.get("docker-content-digest")?.trim();
  if (!digest) {
    return null;
  }
  if (!/^[A-Za-z][A-Za-z0-9+._-]*:[0-9a-f]+$/i.test(digest)) {
    throw ociRegistryError(normalizedImage, normalizedVersion, "the registry returned an invalid content digest");
  }
  return digest.toLowerCase();
}

// src/types.ts
var DEFAULT_AI_TIMEOUT_MS = 1e4;

// src/version-updaters.ts
var import_yaml2 = __toESM(require_dist(), 1);
var UNSAFE_PROPERTY_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
function record(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function error(path, message) {
  throw new Error(`Cannot update ${path}: ${message}`);
}
function versionValue(path, value) {
  if (typeof value !== "string" || !value.trim()) {
    error(path, "the selected property must contain a non-empty version string");
  }
  return value.trim();
}
function safeVersion(path, version) {
  if (!version.trim()) {
    error(path, "the replacement version must not be empty");
  }
  if (version.includes("\r") || version.includes("\n")) {
    error(path, "the replacement version must be a single line");
  }
  return version;
}
function isDigit(value) {
  return value !== void 0 && value >= "0" && value <= "9";
}
function parsePropertyPath(selector, path) {
  let input2 = selector.trim();
  if (input2.startsWith("$")) {
    input2 = input2.slice(1);
  }
  if (input2.startsWith(".")) {
    input2 = input2.slice(1);
  }
  if (!input2) {
    error(path, "the property selector must not be empty");
  }
  const segments = [];
  let cursor = 0;
  while (cursor < input2.length) {
    if (input2[cursor] === ".") {
      cursor += 1;
      continue;
    }
    if (input2[cursor] === "[") {
      const close = input2.indexOf("]", cursor + 1);
      if (close < 0) {
        error(path, "the property selector contains an unterminated bracket");
      }
      const token = input2.slice(cursor + 1, close).trim();
      if (!token) {
        error(path, "the property selector contains an empty bracket");
      }
      const first = token[0];
      const last = token[token.length - 1];
      if ((first === "'" || first === '"') && last === first && token.length >= 2) {
        segments.push(token.slice(1, -1));
      } else {
        let numeric = true;
        for (const character of token) {
          if (!isDigit(character)) {
            numeric = false;
            break;
          }
        }
        if (!numeric) {
          error(path, `the property selector bracket ${token} must contain a quoted key or array index`);
        }
        const index = Number(token);
        if (!Number.isSafeInteger(index)) {
          error(path, "the property selector array index is too large");
        }
        segments.push(index);
      }
      cursor = close + 1;
      continue;
    }
    const start = cursor;
    while (cursor < input2.length && input2[cursor] !== "." && input2[cursor] !== "[") {
      cursor += 1;
    }
    const key = input2.slice(start, cursor).trim();
    if (!key || key.includes("]")) {
      error(path, "the property selector contains an invalid key");
    }
    segments.push(key);
  }
  if (segments.length === 0) {
    error(path, "the property selector must identify a property");
  }
  if (segments.some((segment) => typeof segment === "string" && UNSAFE_PROPERTY_KEYS.has(segment))) {
    error(path, "the property selector cannot access prototype keys");
  }
  return segments;
}
function readProperty(value, segments, path) {
  let current = value;
  for (const segment of segments) {
    if (typeof segment === "number") {
      if (!Array.isArray(current) || current[segment] === void 0) {
        error(path, `the property selector does not exist at array index ${segment}`);
      }
      current = current[segment];
    } else {
      const object = record(current);
      if (!object || !Object.prototype.hasOwnProperty.call(object, segment)) {
        error(path, `the property selector does not exist at ${segment}`);
      }
      current = object[segment];
    }
  }
  return current;
}
function writeProperty(value, segments, version, path) {
  if (segments.length === 0) {
    error(path, "the property selector must identify a property");
  }
  let current = value;
  for (const segment of segments.slice(0, -1)) {
    if (typeof segment === "number") {
      if (!Array.isArray(current) || current[segment] === void 0) {
        error(path, `the property selector does not exist at array index ${segment}`);
      }
      current = current[segment];
    } else {
      const object2 = record(current);
      if (!object2 || !(segment in object2)) {
        error(path, `the property selector does not exist at ${segment}`);
      }
      current = object2[segment];
    }
  }
  const final = segments[segments.length - 1];
  if (final === void 0) {
    error(path, "the property selector must identify a property");
  }
  if (typeof final === "number") {
    if (!Array.isArray(current) || current[final] === void 0) {
      error(path, `the property selector does not exist at array index ${final}`);
    }
    current[final] = version;
    return;
  }
  const object = record(current);
  if (typeof final === "string" && UNSAFE_PROPERTY_KEYS.has(final)) {
    error(path, "the property selector cannot access prototype keys");
  }
  if (!object || !Object.prototype.hasOwnProperty.call(object, final)) {
    error(path, `the property selector does not exist at ${final}`);
  }
  Object.defineProperty(object, final, {
    configurable: true,
    enumerable: true,
    value: version,
    writable: true
  });
}
function parseStructured(path, content) {
  try {
    return JSON.parse(content);
  } catch (parseError) {
    error(path, parseError instanceof Error ? parseError.message : String(parseError));
  }
}
function structuredUpdater(format, defaultSelector = "version") {
  return {
    format,
    read(path, content) {
      let parsed;
      try {
        parsed = format === "json" ? parseStructured(path, content) : (0, import_yaml2.parse)(content);
      } catch (parseError) {
        error(path, parseError instanceof Error ? parseError.message : String(parseError));
      }
      const segments = parsePropertyPath(defaultSelector, path);
      return versionValue(path, readProperty(parsed, segments, path));
    },
    update(path, content, version) {
      let parsed;
      try {
        parsed = format === "json" ? parseStructured(path, content) : (0, import_yaml2.parse)(content);
      } catch (parseError) {
        error(path, parseError instanceof Error ? parseError.message : String(parseError));
      }
      const replacement = safeVersion(path, version);
      const segments = parsePropertyPath(defaultSelector, path);
      versionValue(path, readProperty(parsed, segments, path));
      writeProperty(parsed, segments, replacement, path);
      return format === "json" ? `${JSON.stringify(parsed, null, 2)}
` : (0, import_yaml2.stringify)(parsed);
    }
  };
}
function lineRanges(content) {
  const ranges = [];
  let start = 0;
  for (let cursor = 0; cursor <= content.length; cursor += 1) {
    if (cursor !== content.length && content[cursor] !== "\n") {
      continue;
    }
    const end = cursor > start && content[cursor - 1] === "\r" ? cursor - 1 : cursor;
    ranges.push({ text: content.slice(start, end), start, end });
    start = cursor + 1;
  }
  return ranges;
}
function trimTomlKey(key) {
  const trimmed = key.trim();
  if (trimmed.length >= 2 && (trimmed.startsWith('"') && trimmed.endsWith('"') || trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}
function tomlSection(line) {
  const trimmed = line.trim();
  if (!trimmed.startsWith("[") || !trimmed.endsWith("]") || trimmed.startsWith("[[")) {
    return void 0;
  }
  return trimmed.slice(1, -1).trim();
}
function equalsOutsideQuotes(line) {
  let quote = "";
  let escaped = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (quote) {
      if (quote === '"' && escaped) {
        escaped = false;
      } else if (quote === '"' && character === "\\") {
        escaped = true;
      } else if (character === quote) {
        quote = "";
      }
    } else if (character === '"' || character === "'") {
      quote = character;
    } else if (character === "#") {
      return -1;
    } else if (character === "=") {
      return index;
    }
  }
  return -1;
}
function tomlQuotedValue(line, valueStart) {
  const quote = line[valueStart];
  if (quote !== '"' && quote !== "'") {
    return null;
  }
  let escaped = false;
  for (let cursor = valueStart + 1; cursor < line.length; cursor += 1) {
    const character = line[cursor];
    if (quote === '"' && escaped) {
      escaped = false;
      continue;
    }
    if (quote === '"' && character === "\\") {
      escaped = true;
      continue;
    }
    if (character === quote) {
      return { valueEnd: cursor, value: line.slice(valueStart + 1, cursor) };
    }
  }
  return null;
}
function tomlLocation(content, path, selector) {
  const segments = parsePropertyPath(selector, path);
  if (segments.some((segment) => typeof segment !== "string")) {
    error(path, "TOML selectors must use dotted property names");
  }
  const names = segments;
  const expectedSection = names.slice(0, -1).join(".");
  const expectedKey = names[names.length - 1] ?? "";
  let section2 = "";
  for (const range of lineRanges(content)) {
    const currentSection = tomlSection(range.text);
    if (currentSection !== void 0) {
      section2 = currentSection;
      continue;
    }
    const equals = equalsOutsideQuotes(range.text);
    if (equals < 0) {
      continue;
    }
    const key = trimTomlKey(range.text.slice(0, equals));
    const qualifiedKey = section2 ? `${section2}.${key}` : key;
    if (key !== expectedKey || section2 !== expectedSection) {
      if (qualifiedKey !== names.join(".")) {
        continue;
      }
    }
    let valueStart = equals + 1;
    while (valueStart < range.text.length && (range.text[valueStart] === " " || range.text[valueStart] === "	")) {
      valueStart += 1;
    }
    const quoted = tomlQuotedValue(range.text, valueStart);
    if (!quoted) {
      error(path, `the TOML property ${selector} must contain a quoted string`);
    }
    return { valueStart: range.start + valueStart + 1, valueEnd: range.start + quoted.valueEnd, value: quoted.value };
  }
  error(path, `the TOML property ${selector} was not found`);
}
function tomlUpdater(selector) {
  return {
    format: "toml",
    read(path, content) {
      return versionValue(path, tomlLocation(content, path, selector).value);
    },
    update(path, content, version) {
      const replacement = safeVersion(path, version);
      const location = tomlLocation(content, path, selector);
      versionValue(path, location.value);
      return `${content.slice(0, location.valueStart)}${replacement}${content.slice(location.valueEnd)}`;
    }
  };
}
function countOccurrences(content, needle) {
  if (!needle) {
    return 0;
  }
  let count = 0;
  let cursor = 0;
  while (true) {
    const found = content.indexOf(needle, cursor);
    if (found < 0) {
      return count;
    }
    count += 1;
    cursor = found + needle.length;
  }
}
function textLocation(content, path, pattern) {
  const marker = "{{version}}";
  const markerAt = pattern.indexOf(marker);
  if (markerAt < 0 || countOccurrences(pattern, marker) !== 1) {
    error(path, 'text patterns must contain exactly one "{{version}}" placeholder');
  }
  const prefix = pattern.slice(0, markerAt);
  const suffix = pattern.slice(markerAt + marker.length);
  const locations = [];
  if (!prefix && !suffix) {
    for (const range of lineRanges(content)) {
      const value = range.text.trim();
      if (value && !value.includes("\r") && !value.includes("\n")) {
        const valueStart = range.start + range.text.search(/\S/u);
        locations.push({ valueStart, valueEnd: range.end, value });
      }
    }
    if (locations.length !== 1) {
      error(path, locations.length === 0 ? `the text pattern ${pattern} was not found` : `the text pattern ${pattern} matched ${locations.length} locations; make it more specific`);
    }
    return locations[0];
  }
  let cursor = 0;
  while (true) {
    const prefixAt = content.indexOf(prefix, cursor);
    if (prefixAt < 0) {
      break;
    }
    const valueStart = prefixAt + prefix.length;
    let valueEnd;
    if (suffix) {
      valueEnd = content.indexOf(suffix, valueStart);
      if (valueEnd < 0) {
        cursor = valueStart;
        continue;
      }
    } else {
      const newline = content.indexOf("\n", valueStart);
      valueEnd = newline < 0 ? content.length : newline;
      if (valueEnd > valueStart && content[valueEnd - 1] === "\r") {
        valueEnd -= 1;
      }
    }
    const value = content.slice(valueStart, valueEnd).trim();
    if (value && !value.includes("\r") && !value.includes("\n")) {
      locations.push({ valueStart, valueEnd, value });
    }
    cursor = Math.max(valueStart + 1, valueEnd + suffix.length);
  }
  if (locations.length !== 1) {
    error(path, locations.length === 0 ? `the text pattern ${pattern} was not found` : `the text pattern ${pattern} matched ${locations.length} locations; make it more specific`);
  }
  return locations[0];
}
function textUpdater(pattern) {
  return {
    format: "text",
    read(path, content) {
      return versionValue(path, textLocation(content, path, pattern).value);
    },
    update(path, content, version) {
      const replacement = safeVersion(path, version);
      const location = textLocation(content, path, pattern);
      versionValue(path, location.value);
      return `${content.slice(0, location.valueStart)}${replacement}${content.slice(location.valueEnd)}`;
    }
  };
}
function xmlNameCharacter(value, first) {
  if (!value) {
    return false;
  }
  if (first) {
    return value >= "A" && value <= "Z" || value >= "a" && value <= "z" || value === "_" || value === ":";
  }
  return xmlNameCharacter(value, true) || value >= "0" && value <= "9" || value === "-" || value === ".";
}
function parseXmlPath(path, xpath) {
  const value = xpath.trim();
  const descendant = value.startsWith("//");
  if (!descendant && !value.startsWith("/")) {
    error(path, "XML selectors must be absolute paths such as /project/version or //version");
  }
  const rawSegments = value.slice(descendant ? 2 : 1).split("/");
  const segments = [];
  for (const segment of rawSegments) {
    if (!segment || [...segment].some((character, index) => !xmlNameCharacter(character, index === 0))) {
      error(path, `XML selector ${xpath} contains an unsupported element name`);
    }
    segments.push(segment);
  }
  if (segments.length === 0) {
    error(path, "the XML selector must identify an element");
  }
  return { descendant, segments };
}
function xmlTagEnd(content, start, path) {
  let quote = "";
  for (let cursor = start + 1; cursor < content.length; cursor += 1) {
    const character = content[cursor];
    if (quote) {
      if (character === quote) {
        quote = "";
      }
    } else if (character === '"' || character === "'") {
      quote = character;
    } else if (character === ">") {
      return cursor;
    }
  }
  error(path, "XML contains an unterminated tag");
}
function xmlTagName(raw, path) {
  let cursor = 0;
  while (cursor < raw.length && (raw[cursor] === " " || raw[cursor] === "	" || raw[cursor] === "\r" || raw[cursor] === "\n")) {
    cursor += 1;
  }
  const start = cursor;
  while (cursor < raw.length && xmlNameCharacter(raw[cursor], cursor === start)) {
    cursor += 1;
  }
  const name = raw.slice(start, cursor);
  if (!name) {
    error(path, "XML contains a tag without a valid element name");
  }
  return name;
}
function xmlPathMatches(stack, selector) {
  if (selector.descendant) {
    if (stack.length < selector.segments.length) {
      return false;
    }
    const offset = stack.length - selector.segments.length;
    return selector.segments.every((segment, index) => stack[offset + index]?.name === segment);
  }
  return stack.length === selector.segments.length && selector.segments.every((segment, index) => stack[index]?.name === segment);
}
function preserveWhitespace(value, replacement) {
  let left = 0;
  while (left < value.length && (value[left] === " " || value[left] === "	" || value[left] === "\r" || value[left] === "\n")) {
    left += 1;
  }
  let right = value.length;
  while (right > left && (value[right - 1] === " " || value[right - 1] === "	" || value[right - 1] === "\r" || value[right - 1] === "\n")) {
    right -= 1;
  }
  return `${value.slice(0, left)}${replacement}${value.slice(right)}`;
}
function xmlLocation(content, path, xpath) {
  const selector = parseXmlPath(path, xpath);
  const stack = [];
  let cursor = 0;
  while (cursor < content.length) {
    const start = content.indexOf("<", cursor);
    if (start < 0) {
      break;
    }
    if (content.startsWith("<!--", start)) {
      const endComment = content.indexOf("-->", start + 4);
      if (endComment < 0) {
        error(path, "XML contains an unterminated comment");
      }
      cursor = endComment + 3;
      continue;
    }
    if (content.startsWith("<![CDATA[", start)) {
      const endCdata = content.indexOf("]]>", start + 9);
      if (endCdata < 0) {
        error(path, "XML contains an unterminated CDATA section");
      }
      cursor = endCdata + 3;
      continue;
    }
    const end = xmlTagEnd(content, start, path);
    const raw = content.slice(start + 1, end);
    if (raw.startsWith("?") || raw.startsWith("!")) {
      cursor = end + 1;
      continue;
    }
    if (raw.startsWith("/")) {
      const closing = xmlTagName(raw.slice(1), path);
      const frame = stack.pop();
      if (!frame || frame.name !== closing) {
        error(path, `XML closing tag ${closing} does not match its opening tag`);
      }
      if (frame.matches) {
        const rawValue = content.slice(frame.contentStart, start);
        if (rawValue.includes("<")) {
          error(path, "the selected XML element contains nested markup; use a leaf element");
        }
        return { valueStart: frame.contentStart, valueEnd: start, value: rawValue.trim() };
      }
    } else {
      const selfClosing = raw.trimEnd().endsWith("/");
      const name = xmlTagName(raw, path);
      if (!selfClosing) {
        stack.push({ name, contentStart: end + 1, matches: xmlPathMatches([...stack, { name, contentStart: end + 1, matches: false }], selector) });
      } else if (xmlPathMatches([...stack, { name, contentStart: end + 1, matches: false }], selector)) {
        error(path, "the selected XML element is self-closing and has no version value");
      }
    }
    cursor = end + 1;
  }
  error(path, `the XML selector ${xpath} was not found`);
}
function xmlUpdater(xpath) {
  return {
    format: "xml",
    read(path, content) {
      return versionValue(path, xmlLocation(content, path, xpath).value);
    },
    update(path, content, version) {
      const replacement = safeVersion(path, version);
      const location = xmlLocation(content, path, xpath);
      versionValue(path, location.value);
      return `${content.slice(0, location.valueStart)}${preserveWhitespace(content.slice(location.valueStart, location.valueEnd), replacement)}${content.slice(location.valueEnd)}`;
    }
  };
}
function formatValue(value) {
  return value === "json" || value === "yaml" || value === "toml" || value === "text" || value === "xml";
}
function validateVersionFileConfig(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return ["must be an object"];
  }
  const spec = value;
  const issues = [];
  if (typeof spec.path !== "string" || !spec.path.trim()) {
    issues.push("path must be a non-empty string");
  } else {
    const normalizedPath = spec.path.trim().replace(/\\/g, "/");
    const segments = normalizedPath.split("/");
    if (normalizedPath.startsWith("/") || /^[A-Za-z]:\//.test(normalizedPath) || segments.some((segment) => segment === "..")) {
      issues.push("path must stay inside the repository and must not be absolute or contain .. segments");
    }
  }
  if (!formatValue(spec.format)) {
    issues.push("format must be one of: json, yaml, toml, text, xml");
  }
  if (spec.package !== void 0 && (typeof spec.package !== "string" || !spec.package.trim())) {
    issues.push("package must be a non-empty string when provided");
  }
  if (spec.property !== void 0 && (typeof spec.property !== "string" || !spec.property.trim())) {
    issues.push("property must be a non-empty string when provided");
  }
  if (spec.pattern !== void 0 && (typeof spec.pattern !== "string" || !spec.pattern)) {
    issues.push("pattern must be a non-empty string when provided");
  }
  if (spec.xpath !== void 0 && (typeof spec.xpath !== "string" || !spec.xpath.trim())) {
    issues.push("xpath must be a non-empty string when provided");
  }
  if (spec.format === "text" && (typeof spec.pattern !== "string" || countOccurrences(spec.pattern, "{{version}}") !== 1)) {
    issues.push('text format requires exactly one "{{version}}" placeholder in pattern');
  }
  if (spec.format === "xml" && (typeof spec.xpath !== "string" || !spec.xpath.trim())) {
    issues.push("xml format requires xpath");
  }
  if ((spec.format === "json" || spec.format === "yaml" || spec.format === "toml") && spec.pattern !== void 0) {
    issues.push(`${spec.format} format does not use pattern; use property instead`);
  }
  if (spec.format !== "text" && spec.format !== "xml" && spec.xpath !== void 0) {
    issues.push(`${String(spec.format)} format does not use xpath`);
  }
  return issues;
}
function createVersionFileUpdater(config) {
  const issues = validateVersionFileConfig(config);
  if (issues.length > 0) {
    error(config.path || "version file", issues.join("; "));
  }
  if (config.format === "json") {
    return structuredUpdater("json", config.property?.trim() || "version");
  }
  if (config.format === "yaml") {
    return structuredUpdater("yaml", config.property?.trim() || "version");
  }
  if (config.format === "toml") {
    return tomlUpdater(config.property?.trim() || "version");
  }
  if (config.format === "text") {
    return textUpdater(config.pattern ?? "");
  }
  return xmlUpdater(config.xpath ?? "");
}
function readVersionFile(config, content) {
  return createVersionFileUpdater(config).read(config.path, content);
}
function updateVersionFile(config, content, version) {
  return { path: config.path, content: createVersionFileUpdater(config).update(config.path, content, version) };
}

// src/config.ts
var DEFAULT_CHANNEL_POLICIES = {
  beta: { label: "ship:beta", prerelease: "beta" },
  rc: { label: "ship:rc", prerelease: "rc" },
  nightly: { label: "ship:nightly", prerelease: "nightly" },
  canary: { label: "ship:canary", prerelease: "canary" }
};
var DEFAULT_PYTHON_PUBLISH_COMMAND = "python -m twine upload dist/*";
var DEFAULT_RUST_PUBLISH_COMMAND = "cargo publish --locked";
var DEFAULT_OCI_PUBLISH_COMMAND = "docker push {image}:{version}";
var DEFAULT_CONFIG = {
  release: {
    branch: "semverge/release",
    tagPrefix: "v",
    independentTagPrefix: "pkg-",
    channels: DEFAULT_CHANNEL_POLICIES
  },
  readiness: {
    requiredLabels: [],
    requiredFiles: [],
    commands: [],
    tasks: []
  },
  outputs: {
    changelog: "CHANGELOG.md",
    customerNotes: "RELEASE_NOTES.md",
    migrationGuide: "MIGRATION.md",
    internalSummary: ".semverge/internal-release.md",
    manifest: "release-manifest.json",
    announcement: "RELEASE_ANNOUNCEMENT.md"
  },
  versionFiles: [],
  communication: {
    customerQuality: {
      mode: "warn",
      allowTerms: []
    }
  },
  artifacts: {
    paths: []
  },
  monorepo: {
    mode: "auto",
    packages: [],
    includeRoot: true,
    unscopedChanges: "all",
    dependencyPolicy: {
      dependencies: "patch",
      devDependencies: "none",
      peerDependencies: "patch",
      optionalDependencies: "patch"
    }
  },
  health: {
    enabled: true,
    workflows: [],
    expectedArtifacts: [],
    requiredLinks: [],
    monitoring: {
      enabled: false,
      windowHours: 24,
      comment: true,
      checkRun: false
    }
  },
  ai: {
    enabled: false,
    provider: "openai",
    model: "",
    timeoutMs: DEFAULT_AI_TIMEOUT_MS
  },
  publishing: {
    npm: {
      enabled: false,
      command: "npm publish",
      idempotency: "registry",
      provenance: false
    },
    python: {
      enabled: false,
      command: DEFAULT_PYTHON_PUBLISH_COMMAND,
      idempotency: "registry"
    },
    rust: {
      enabled: false,
      command: DEFAULT_RUST_PUBLISH_COMMAND,
      idempotency: "registry"
    },
    oci: {
      enabled: false,
      images: [],
      command: DEFAULT_OCI_PUBLISH_COMMAND,
      idempotency: "registry"
    }
  }
};
function strings(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item) => typeof item === "string").map((item) => item.trim()).filter(Boolean);
}
function commands(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") {
      return [];
    }
    const record3 = item;
    if (typeof record3.name !== "string" || typeof record3.run !== "string" || !record3.name.trim() || !record3.run.trim()) {
      return [];
    }
    return [{ name: record3.name.trim(), run: record3.run.trim() }];
  });
}
function readinessTasks(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") {
      return [];
    }
    const record3 = item;
    if (typeof record3.name !== "string" || !record3.name.trim()) {
      return [];
    }
    const task = { name: record3.name.trim() };
    if (typeof record3.label === "string" && record3.label.trim()) task.label = record3.label.trim();
    if (typeof record3.file === "string" && record3.file.trim()) task.file = record3.file.trim();
    return [task];
  });
}
function healthWorkflows(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") {
      return [];
    }
    const record3 = item;
    if (typeof record3.name !== "string" || !record3.name.trim()) {
      return [];
    }
    const purpose = record3.purpose === "package" || record3.purpose === "deployment" || record3.purpose === "custom" ? record3.purpose : "custom";
    return [{ name: record3.name.trim(), purpose, required: record3.required !== false }];
  });
}
function booleanValue(value, fallback) {
  return typeof value === "boolean" ? value : fallback;
}
function bumpLevel(value, fallback) {
  return value === "none" || value === "patch" || value === "minor" || value === "major" ? value : fallback;
}
function registryPublishConfig(value, fallback) {
  const object = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const command = typeof object.command === "string" && object.command.trim() ? object.command.trim() : fallback.command;
  const idempotency = object.idempotency === "registry" || object.idempotency === "declared" ? object.idempotency : command === fallback.command ? "registry" : void 0;
  return {
    enabled: booleanValue(object.enabled, fallback.enabled),
    command,
    idempotency
  };
}
function ociPublishConfig(value, fallback) {
  const object = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const command = typeof object.command === "string" && object.command.trim() ? object.command.trim() : fallback.command;
  const idempotency = object.idempotency === "registry" || object.idempotency === "declared" ? object.idempotency : command === fallback.command ? "registry" : void 0;
  return {
    enabled: booleanValue(object.enabled, fallback.enabled),
    images: strings(object.images),
    command,
    idempotency
  };
}
function healthMonitoring(value, fallback) {
  const object = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  return {
    enabled: booleanValue(object.enabled, fallback.enabled),
    windowHours: typeof object.windowHours === "number" && Number.isFinite(object.windowHours) && object.windowHours > 0 ? object.windowHours : fallback.windowHours,
    comment: booleanValue(object.comment, fallback.comment),
    checkRun: booleanValue(object.checkRun, fallback.checkRun)
  };
}
function aiSettings(value, fallback) {
  const object = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const result = {
    enabled: booleanValue(object.enabled, fallback.enabled),
    provider: object.provider === "openai" ? "openai" : fallback.provider,
    model: typeof object.model === "string" ? object.model.trim() : fallback.model,
    timeoutMs: typeof object.timeoutMs === "number" && Number.isInteger(object.timeoutMs) && object.timeoutMs > 0 ? object.timeoutMs : fallback.timeoutMs
  };
  if (typeof object.releaseNotes === "boolean") {
    result.releaseNotes = object.releaseNotes;
  }
  if (typeof object.infer === "boolean") {
    result.infer = object.infer;
  }
  if (object.tone === "neutral" || object.tone === "friendly" || object.tone === "professional") {
    result.tone = object.tone;
  }
  if (object.verbosity === "concise" || object.verbosity === "standard" || object.verbosity === "detailed") {
    result.verbosity = object.verbosity;
  }
  return result;
}
function versionFiles(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.flatMap((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return [];
    }
    const record3 = item;
    if (typeof record3.path !== "string" || !record3.path.trim() || record3.format !== "json" && record3.format !== "yaml" && record3.format !== "toml" && record3.format !== "text" && record3.format !== "xml") {
      return [];
    }
    const result = { path: record3.path.trim().replace(/\\/g, "/").replace(/^\.\//, ""), format: record3.format };
    if (typeof record3.property === "string" && record3.property.trim()) result.property = record3.property.trim();
    if (typeof record3.pattern === "string" && record3.pattern) result.pattern = record3.pattern;
    if (typeof record3.xpath === "string" && record3.xpath.trim()) result.xpath = record3.xpath.trim();
    if (typeof record3.package === "string" && record3.package.trim()) result.package = record3.package.trim();
    return [result];
  });
}
function customerQualitySettings(value, fallback) {
  const object = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  return {
    mode: object.mode === "off" || object.mode === "warn" || object.mode === "error" ? object.mode : fallback.mode,
    allowTerms: strings(object.allowTerms)
  };
}
function communicationSettings(value, fallback) {
  const object = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  return {
    customerQuality: customerQualitySettings(object.customerQuality, fallback.customerQuality)
  };
}
function channelPolicies(value) {
  const result = Object.fromEntries(Object.entries(DEFAULT_CHANNEL_POLICIES).map(([name, policy]) => [name, { ...policy }]));
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return result;
  }
  for (const [name, item] of Object.entries(value)) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      continue;
    }
    const record3 = item;
    if (typeof record3.label !== "string" || !record3.label.trim() || typeof record3.prerelease !== "string" || !record3.prerelease.trim()) {
      continue;
    }
    const policy = { label: record3.label.trim(), prerelease: record3.prerelease.trim() };
    if (typeof record3.branch === "string" && record3.branch.trim()) {
      policy.branch = record3.branch.trim();
    }
    if (typeof record3.baseBranch === "string" && record3.baseBranch.trim()) {
      policy.baseBranch = record3.baseBranch.trim();
    }
    if (typeof record3.releaseBranch === "string" && record3.releaseBranch.trim()) {
      policy.releaseBranch = record3.releaseBranch.trim();
    }
    if (typeof record3.tagPrefix === "string") {
      policy.tagPrefix = record3.tagPrefix;
    }
    result[name.trim()] = policy;
  }
  return result;
}
function mergeConfig(raw) {
  if (!raw || typeof raw !== "object") {
    return DEFAULT_CONFIG;
  }
  const object = raw;
  const release = object.release && typeof object.release === "object" ? object.release : {};
  const readiness = object.readiness && typeof object.readiness === "object" ? object.readiness : {};
  const outputs = object.outputs && typeof object.outputs === "object" ? object.outputs : {};
  const configuredVersionFiles = object.versionFiles;
  const artifacts = object.artifacts && typeof object.artifacts === "object" ? object.artifacts : {};
  const monorepo = object.monorepo && typeof object.monorepo === "object" ? object.monorepo : {};
  const dependencyPolicy = monorepo.dependencyPolicy && typeof monorepo.dependencyPolicy === "object" ? monorepo.dependencyPolicy : {};
  const health = object.health && typeof object.health === "object" ? object.health : {};
  const healthMonitoringValue = health.monitoring;
  const communication = object.communication && typeof object.communication === "object" ? object.communication : {};
  const ai = object.ai && typeof object.ai === "object" ? object.ai : {};
  const publishing = object.publishing && typeof object.publishing === "object" ? object.publishing : {};
  const npm = publishing.npm && typeof publishing.npm === "object" ? publishing.npm : {};
  const python = publishing.python;
  const rust = publishing.rust;
  const oci = publishing.oci;
  const npmCommand = typeof npm.command === "string" && npm.command.trim() ? npm.command.trim() : DEFAULT_CONFIG.publishing.npm.command;
  const npmIdempotency = npm.idempotency === "registry" || npm.idempotency === "declared" ? npm.idempotency : npmCommand === DEFAULT_CONFIG.publishing.npm.command ? "registry" : void 0;
  const result = {
    release: {
      branch: typeof release.branch === "string" && release.branch.trim() ? release.branch.trim() : DEFAULT_CONFIG.release.branch,
      tagPrefix: typeof release.tagPrefix === "string" ? release.tagPrefix : DEFAULT_CONFIG.release.tagPrefix,
      independentTagPrefix: typeof release.independentTagPrefix === "string" ? release.independentTagPrefix : DEFAULT_CONFIG.release.independentTagPrefix,
      channels: channelPolicies(release.channels)
    },
    readiness: {
      requiredLabels: strings(readiness.requiredLabels),
      requiredFiles: strings(readiness.requiredFiles),
      commands: commands(readiness.commands),
      tasks: readinessTasks(readiness.tasks)
    },
    outputs: {
      changelog: typeof outputs.changelog === "string" && outputs.changelog.trim() ? outputs.changelog.trim() : DEFAULT_CONFIG.outputs.changelog,
      customerNotes: typeof outputs.customerNotes === "string" && outputs.customerNotes.trim() ? outputs.customerNotes.trim() : DEFAULT_CONFIG.outputs.customerNotes,
      migrationGuide: typeof outputs.migrationGuide === "string" && outputs.migrationGuide.trim() ? outputs.migrationGuide.trim() : DEFAULT_CONFIG.outputs.migrationGuide,
      internalSummary: typeof outputs.internalSummary === "string" && outputs.internalSummary.trim() ? outputs.internalSummary.trim() : DEFAULT_CONFIG.outputs.internalSummary,
      manifest: typeof outputs.manifest === "string" && outputs.manifest.trim() ? outputs.manifest.trim() : DEFAULT_CONFIG.outputs.manifest,
      announcement: typeof outputs.announcement === "string" && outputs.announcement.trim() ? outputs.announcement.trim() : DEFAULT_CONFIG.outputs.announcement
    },
    versionFiles: versionFiles(configuredVersionFiles),
    artifacts: {
      paths: strings(artifacts.paths)
    },
    monorepo: {
      mode: monorepo.mode === "single" || monorepo.mode === "fixed" || monorepo.mode === "independent" ? monorepo.mode : "auto",
      packages: strings(monorepo.packages),
      includeRoot: booleanValue(monorepo.includeRoot, DEFAULT_CONFIG.monorepo.includeRoot),
      unscopedChanges: monorepo.unscopedChanges === "root" ? "root" : "all",
      dependencyPolicy: {
        dependencies: bumpLevel(dependencyPolicy.dependencies, DEFAULT_CONFIG.monorepo.dependencyPolicy.dependencies),
        devDependencies: bumpLevel(dependencyPolicy.devDependencies, DEFAULT_CONFIG.monorepo.dependencyPolicy.devDependencies),
        peerDependencies: bumpLevel(dependencyPolicy.peerDependencies, DEFAULT_CONFIG.monorepo.dependencyPolicy.peerDependencies),
        optionalDependencies: bumpLevel(dependencyPolicy.optionalDependencies, DEFAULT_CONFIG.monorepo.dependencyPolicy.optionalDependencies)
      }
    },
    health: {
      enabled: booleanValue(health.enabled, DEFAULT_CONFIG.health.enabled),
      workflows: healthWorkflows(health.workflows),
      expectedArtifacts: strings(health.expectedArtifacts),
      requiredLinks: strings(health.requiredLinks),
      monitoring: healthMonitoring(healthMonitoringValue, DEFAULT_CONFIG.health.monitoring)
    },
    communication: communicationSettings(communication, DEFAULT_CONFIG.communication),
    ai: aiSettings(ai, DEFAULT_CONFIG.ai),
    publishing: {
      npm: {
        enabled: booleanValue(npm.enabled, DEFAULT_CONFIG.publishing.npm.enabled),
        command: npmCommand,
        idempotency: npmIdempotency,
        provenance: booleanValue(npm.provenance, DEFAULT_CONFIG.publishing.npm.provenance)
      },
      python: registryPublishConfig(python, DEFAULT_CONFIG.publishing.python),
      rust: registryPublishConfig(rust, DEFAULT_CONFIG.publishing.rust),
      oci: ociPublishConfig(oci, DEFAULT_CONFIG.publishing.oci)
    }
  };
  if (typeof release.prerelease === "string" && release.prerelease.trim()) {
    result.release.prerelease = release.prerelease.trim();
  }
  if (release.promotion === "stable") {
    const promotion = "stable";
    result.release.promotion = promotion;
  }
  if (typeof artifacts.command === "string" && artifacts.command.trim()) {
    result.artifacts.command = artifacts.command.trim();
  }
  if (Array.isArray(object.plugins)) {
    result.plugins = object.plugins;
  }
  return result;
}
function parseConfig(content, fileName = ".semverge.yml") {
  if (!content.trim()) {
    return DEFAULT_CONFIG;
  }
  let raw;
  try {
    raw = fileName.toLowerCase().endsWith(".json") ? JSON.parse(content) : (0, import_yaml3.parse)(content);
  } catch (error2) {
    throw new Error(`Could not parse ${fileName}: ${error2 instanceof Error ? error2.message : String(error2)}`);
  }
  return mergeConfig(raw);
}
function withOverrides(config, overrides) {
  const result = {
    release: { ...config.release, channels: Object.fromEntries(Object.entries(config.release.channels).map(([name, policy]) => [name, { ...policy }])) },
    readiness: { ...config.readiness, requiredLabels: [...config.readiness.requiredLabels], requiredFiles: [...config.readiness.requiredFiles], commands: [...config.readiness.commands], tasks: [...config.readiness.tasks] },
    outputs: { ...config.outputs },
    versionFiles: config.versionFiles.map((item) => ({ ...item })),
    artifacts: { ...config.artifacts, paths: [...config.artifacts.paths] },
    monorepo: { ...config.monorepo, packages: [...config.monorepo.packages], dependencyPolicy: { ...config.monorepo.dependencyPolicy } },
    health: { ...config.health, workflows: [...config.health.workflows], expectedArtifacts: [...config.health.expectedArtifacts], requiredLinks: [...config.health.requiredLinks], ...config.health.monitoring ? { monitoring: { ...config.health.monitoring } } : {} },
    publishing: { ...config.publishing, npm: { ...config.publishing.npm }, python: { ...config.publishing.python }, rust: { ...config.publishing.rust }, oci: { ...config.publishing.oci, images: [...config.publishing.oci.images] } },
    ...config.communication ? { communication: { ...config.communication, customerQuality: { ...config.communication.customerQuality, allowTerms: [...config.communication.customerQuality.allowTerms] } } } : {},
    ...config.ai ? { ai: { ...config.ai } } : {},
    ...config.plugins ? { plugins: [...config.plugins] } : {}
  };
  const prerelease = overrides.prerelease?.trim();
  if (prerelease) {
    result.release.prerelease = prerelease;
  }
  const artifactCommand = overrides.artifactCommand?.trim();
  if (artifactCommand) {
    result.artifacts.command = artifactCommand;
  }
  return result;
}
function channelPolicy(config, channel) {
  const normalized = channel.trim().toLowerCase();
  if (!normalized) {
    return void 0;
  }
  const match = Object.entries(config.release.channels).find(([name, policy]) => name.toLowerCase() === normalized || policy.prerelease.toLowerCase() === normalized);
  return match ? { name: match[0], policy: match[1] } : void 0;
}
function withChannelPolicy(config, channel) {
  const result = withOverrides(config, {});
  if (!channel?.trim()) {
    return result;
  }
  const match = channelPolicy(config, channel);
  if (!match) {
    throw new Error(`Unknown SemVerge release channel: ${channel}`);
  }
  delete result.release.promotion;
  result.release.prerelease = match.policy.prerelease;
  if (match.policy.releaseBranch) {
    result.release.branch = match.policy.releaseBranch;
  }
  if (match.policy.tagPrefix !== void 0) {
    result.release.tagPrefix = match.policy.tagPrefix;
  }
  return result;
}
function channelBaseBranch(config, channel, defaultBranch) {
  const policy = channel ? channelPolicy(config, channel)?.policy : void 0;
  return (policy?.baseBranch ?? policy?.branch ?? defaultBranch).replace(/^refs\/heads\//, "");
}

// src/communication-quality.ts
var QUALITY_RULES = [
  {
    id: "conventional-commit-prefix",
    message: "raw conventional-commit syntax is implementation-facing",
    pattern: /(?:^|[\s([>*-])(?:feat|fix|chore|ci|build|refactor|revert|style|test|docs|perf)(?:\([^)]*\))?!?:\s+\S/gi
  },
  {
    id: "pull-request-reference",
    message: "pull-request references belong in technical traceability, not customer copy",
    pattern: /\b(?:pull request|pr\s*#\d+)\b|github\.com\/[^\s)]+\/pull\/\d+|\(#\d+\)/gi
  },
  {
    id: "commit-reference",
    message: "commit identifiers expose implementation traceability",
    pattern: /\b[0-9a-f]{7,40}\b/gi
  },
  {
    id: "versioning-language",
    message: "versioning mechanics are release-engine language",
    pattern: /\b(?:semver|semantic version(?:ing)?|version bump|(?:major|minor|patch)\s+(?:version|bump))\b/gi
  },
  {
    id: "release-engine-language",
    message: "release-engine or registry implementation terminology leaked into audience copy",
    pattern: /\b(?:idempotenc\w*|transaction(?:al)?|artifact digest|registry(?: publication)?|release planner|publication target)\b/gi
  },
  {
    id: "source-reference",
    message: "source or package paths are implementation detail",
    pattern: /\b(?:src|lib|dist|build|packages?|apps?|crates?)\/[A-Za-z0-9._/-]+/gi
  },
  {
    id: "implementation-identifier",
    message: "technical identifiers should be explained in user terms",
    pattern: /\b[A-Za-z_$][A-Za-z0-9_$]*(?:\.[A-Za-z_$][A-Za-z0-9_$]*)+\b/g
  },
  {
    id: "internal-framing",
    message: "release-engine framing is not customer-facing language",
    pattern: /\bHighest-impact change\b|\bThis release includes \d+ (?:feature|fix|breaking)/gi
  },
  {
    id: "technical-only-line",
    message: "the section contains only a technical identifier and no customer-readable outcome",
    pattern: /^\s*(?:[-*]\s*)?(?:[A-Za-z_$][A-Za-z0-9_$]*(?:\.[A-Za-z_$][A-Za-z0-9_$]*)+|[A-Za-z0-9._/-]+\.(?:ts|tsx|js|jsx|py|rs|json|lock))\s*$/gi
  }
];
var DEFAULT_CUSTOMER_QUALITY = { mode: "warn", allowTerms: [] };
function excerpt(value) {
  const normalized = value.trim().replace(/\s+/g, " ");
  return normalized.length > 160 ? `${normalized.slice(0, 157)}...` : normalized;
}
function allowed(line, allowTerms) {
  const normalized = line.toLowerCase();
  return allowTerms.some((term) => term.trim() && normalized.includes(term.trim().toLowerCase()));
}
function findingsFor(content, allowTerms) {
  const findings = [];
  for (const [index, line] of content.split(/\r?\n/).entries()) {
    if (allowed(line, allowTerms)) {
      continue;
    }
    for (const rule of QUALITY_RULES) {
      const match = [...line.matchAll(new RegExp(rule.pattern.source, rule.pattern.flags))][0];
      if (match?.[0]) {
        findings.push({ rule: rule.id, message: rule.message, excerpt: excerpt(match[0]), line: index + 1 });
      }
    }
  }
  return findings;
}
function lintCommunicationArtifact(content, artifact, config = DEFAULT_CUSTOMER_QUALITY) {
  if (config.mode === "off") {
    return { artifact, mode: "off", passed: true, findings: [] };
  }
  const findings = findingsFor(content, config.allowTerms);
  return { artifact, mode: config.mode, passed: config.mode === "warn" || findings.length === 0, findings };
}
function lintCommunicationArtifacts(artifacts, config = DEFAULT_CUSTOMER_QUALITY) {
  return artifacts.map(({ artifact, content }) => lintCommunicationArtifact(content, artifact, config));
}
function communicationQualityBlocks(reports) {
  return reports.some((report) => !report.passed);
}
function artifactLabel(artifact) {
  return artifact === "customer-notes" ? "Customer notes" : "Announcement";
}
function communicationQualityMarkdown(reports) {
  const lines = ["## Communication quality", ""];
  if (reports.length === 0 || reports.every((report) => report.mode === "off")) {
    lines.push("Quality checks are disabled.", "");
    return lines;
  }
  for (const report of reports) {
    const status = report.findings.length === 0 ? "passed" : report.mode === "error" ? "blocking findings" : "warnings";
    lines.push(`- ${artifactLabel(report.artifact)}: ${status}`);
    for (const finding of report.findings) {
      lines.push(`  - ${finding.rule} on line ${finding.line}: ${finding.message} \u2014 "${finding.excerpt}"`);
    }
  }
  lines.push("");
  return lines;
}

// src/readiness.ts
function evaluateReadiness(config, changes, context = {}) {
  const availableLabels = new Set([...context.availableLabels ?? []].map((label) => label.toLowerCase()));
  const availableFiles = new Set(context.availableFiles ?? []);
  const missingLabels = config.requiredLabels.filter((label) => !availableLabels.has(label.toLowerCase()));
  const missingFiles = config.requiredFiles.filter((file) => !availableFiles.has(file));
  const commandResults = context.commandResults ?? {};
  const failedCommands = config.commands.filter((command) => commandResults[command.name] === false).map((command) => command.name);
  const requestedTasks = [...new Set(changes.flatMap((change) => change.readiness))];
  const missingTasks = requestedTasks.flatMap((taskName) => {
    const task = config.tasks.find((candidate) => candidate.name.toLowerCase() === taskName.toLowerCase());
    if (!task) {
      return [taskName];
    }
    const satisfiedByLabel = task.label ? availableLabels.has(task.label.toLowerCase()) : false;
    const satisfiedByFile = task.file ? availableFiles.has(task.file) : false;
    return satisfiedByLabel || satisfiedByFile ? [] : [taskName];
  });
  return {
    passed: missingLabels.length === 0 && missingFiles.length === 0 && failedCommands.length === 0 && missingTasks.length === 0,
    missingLabels,
    missingFiles,
    failedCommands,
    missingTasks,
    requestedTasks
  };
}
function readinessMarkdown(report) {
  const lines = [`## Readiness`, "", report.passed ? "\u2705 All configured release checks pass." : "\u26A0\uFE0F Release is waiting on required product work.", ""];
  if (report.missingLabels.length > 0) {
    lines.push(`- Missing labels: ${report.missingLabels.map((label) => `\`${label}\``).join(", ")}`);
  }
  if (report.missingFiles.length > 0) {
    lines.push(`- Missing files: ${report.missingFiles.map((file) => `\`${file}\``).join(", ")}`);
  }
  if (report.failedCommands.length > 0) {
    lines.push(`- Failed checks: ${report.failedCommands.map((command) => `\`${command}\``).join(", ")}`);
  }
  if (report.missingTasks.length > 0) {
    lines.push(`- Missing product tasks: ${report.missingTasks.map((task) => `\`${task}\``).join(", ")}`);
  }
  if (report.requestedTasks.length > 0) {
    lines.push(`- Requested product tasks: ${report.requestedTasks.map((task) => `\`${task}\``).join(", ")}`);
  }
  return `${lines.join("\n")}
`;
}

// src/github.ts
var import_promises = require("node:fs/promises");
var GitHubClient = class {
  constructor(token, repository, apiBase = process.env.GITHUB_API_URL ?? "https://api.github.com") {
    this.token = token;
    this.repository = repository;
    this.apiBase = apiBase.replace(/\/$/, "");
  }
  token;
  repository;
  apiBase;
  buildUrl(path) {
    return /^https?:\/\//i.test(path) ? path : `${this.apiBase}/repos/${this.repository}${path}`;
  }
  nextPage(linkHeader) {
    if (!linkHeader) {
      return null;
    }
    const link = linkHeader.split(",").find((part) => /;\s*rel=["']?next["']?(?:\s|$)/i.test(part));
    const match = link?.match(/<([^>]+)>/);
    return match?.[1] ?? null;
  }
  async requestPage(path, options = {}, allowNotFound = false) {
    const headers = new Headers(options.headers);
    headers.set("accept", "application/vnd.github+json");
    headers.set("x-github-api-version", "2022-11-28");
    if (this.token) {
      headers.set("authorization", `Bearer ${this.token}`);
    }
    const init = {
      method: options.method ?? "GET",
      headers
    };
    if (options.body !== void 0) {
      headers.set("content-type", "application/json");
      init.body = JSON.stringify(options.body);
    }
    const response = await fetch(this.buildUrl(path), init);
    if (allowNotFound && response.status === 404) {
      return { data: null, next: null };
    }
    const text2 = await response.text();
    if (!response.ok) {
      throw new Error(`GitHub API ${options.method ?? "GET"} ${path} failed (${response.status}): ${text2.slice(0, 500)}`);
    }
    return { data: text2 ? JSON.parse(text2) : null, next: this.nextPage(response.headers.get("link")) };
  }
  async request(path, options = {}, allowNotFound = false) {
    return (await this.requestPage(path, options, allowNotFound)).data;
  }
  async paginate(path, extract) {
    const items = [];
    const visited = /* @__PURE__ */ new Set();
    let next = path;
    while (next) {
      const url = this.buildUrl(next);
      if (visited.has(url)) {
        throw new Error(`GitHub API pagination repeated the same page: ${url}`);
      }
      visited.add(url);
      const page = await this.requestPage(url);
      if (page.data === null) {
        break;
      }
      items.push(...extract(page.data));
      next = page.next;
    }
    return items;
  }
  async repositoryInfo() {
    return await this.request("");
  }
  async getFile(path, ref) {
    const encodedPath = path.split("/").map((segment) => encodeURIComponent(segment)).join("/");
    const query = ref ? `?ref=${encodeURIComponent(ref)}` : "";
    const file = await this.request(`/contents/${encodedPath}${query}`, {}, true);
    if (!file || file.type !== "file" || !file.content) {
      return null;
    }
    return Buffer.from(file.content.replace(/\n/g, ""), file.encoding === "base64" ? "base64" : "utf8").toString("utf8");
  }
  async getRef(ref) {
    return this.request(`/git/ref/${ref}`, {}, true);
  }
  async resolveTagCommit(tag) {
    let ref = await this.getRef(`tags/${tag}`);
    const visited = /* @__PURE__ */ new Set();
    while (ref) {
      if (ref.object.type === "commit") {
        return ref.object.sha;
      }
      if (ref.object.type !== "tag" || visited.has(ref.object.sha)) {
        return null;
      }
      visited.add(ref.object.sha);
      const annotated = await this.request(`/git/tags/${encodeURIComponent(ref.object.sha)}`, {}, true);
      if (!annotated?.object?.sha) {
        return null;
      }
      ref = { ref: `refs/tags/${tag}`, object: { sha: annotated.object.sha, type: annotated.object.type ?? "commit" } };
    }
    return null;
  }
  async getCommit(sha) {
    return await this.request(`/git/commits/${encodeURIComponent(sha)}`);
  }
  async getTree(treeSha) {
    const result = await this.request(`/git/trees/${encodeURIComponent(treeSha)}?recursive=1`);
    if (result.truncated) {
      throw new Error("GitHub returned a truncated repository tree; configure explicit monorepo package paths for large repositories.");
    }
    return result.tree;
  }
  async listTags() {
    return this.paginate("/tags?per_page=100&page=1", (payload) => Array.isArray(payload) ? payload : []);
  }
  async compare(base, head) {
    const commits = await this.paginate(`/compare/${encodeURIComponent(`${base}...${head}`)}?per_page=100&page=1`, (payload) => {
      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        return [];
      }
      const value = payload.commits;
      return Array.isArray(value) ? value : [];
    });
    return { commits };
  }
  async listCommits(sha) {
    return this.paginate(`/commits?sha=${encodeURIComponent(sha)}&per_page=100&page=1`, (payload) => Array.isArray(payload) ? payload : []);
  }
  async commitPullRequests(sha) {
    return this.paginate(`/commits/${encodeURIComponent(sha)}/pulls?per_page=100&page=1`, (payload) => Array.isArray(payload) ? payload : []);
  }
  async listPullRequestFiles(number) {
    const files = await this.paginate(`/pulls/${number}/files?per_page=100&page=1`, (payload) => Array.isArray(payload) ? payload : []);
    return files.flatMap((file) => typeof file.filename === "string" ? [file.filename] : []);
  }
  async listPullRequests(params) {
    const query = new URLSearchParams({ state: params.state, per_page: "100" });
    if (params.head) query.set("head", params.head);
    if (params.base) query.set("base", params.base);
    query.set("page", "1");
    return this.paginate(`/pulls?${query.toString()}`, (payload) => Array.isArray(payload) ? payload : []);
  }
  async listWorkflowRuns(headSha) {
    return this.paginate(`/actions/runs?head_sha=${encodeURIComponent(headSha)}&per_page=100&page=1`, (payload) => {
      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        return [];
      }
      const value = payload.workflow_runs;
      return Array.isArray(value) ? value : [];
    });
  }
  async listIssueComments(number) {
    return this.paginate(`/issues/${number}/comments?per_page=100&page=1`, (payload) => Array.isArray(payload) ? payload : []);
  }
  async createIssueComment(number, body) {
    return await this.request(`/issues/${number}/comments`, { method: "POST", body: { body } });
  }
  async listCheckRuns(ref, name) {
    const query = new URLSearchParams({ per_page: "100", page: "1" });
    if (name) {
      query.set("check_name", name);
    }
    return this.paginate(`/commits/${encodeURIComponent(ref)}/check-runs?${query.toString()}`, (payload) => {
      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        return [];
      }
      const value = payload.check_runs;
      return Array.isArray(value) ? value : [];
    });
  }
  async createCheckRun(input2) {
    return await this.request("/check-runs", {
      method: "POST",
      body: {
        name: input2.name,
        head_sha: input2.headSha,
        status: "completed",
        conclusion: input2.conclusion,
        external_id: input2.externalId,
        output: { title: input2.title, summary: input2.summary }
      }
    });
  }
  async listReleases() {
    return this.paginate("/releases?per_page=100&page=1", (payload) => Array.isArray(payload) ? payload : []);
  }
  async createTree(baseTree, entries) {
    return await this.request("/git/trees", {
      method: "POST",
      body: { base_tree: baseTree, tree: entries }
    });
  }
  async createCommit(message, tree, parent) {
    return await this.request("/git/commits", {
      method: "POST",
      body: { message, tree, parents: [parent] }
    });
  }
  async createRef(ref, sha) {
    return await this.request("/git/refs", {
      method: "POST",
      body: { ref: `refs/${ref}`, sha }
    });
  }
  async updateRef(ref, sha, force = false) {
    return await this.request(`/git/refs/${ref}`, {
      method: "PATCH",
      body: { sha, force }
    });
  }
  async createPullRequest(input2) {
    return await this.request("/pulls", { method: "POST", body: input2 });
  }
  async updatePullRequest(number, input2) {
    return await this.request(`/pulls/${number}`, { method: "PATCH", body: input2 });
  }
  async createRelease(input2) {
    return await this.request("/releases", { method: "POST", body: input2 });
  }
  async updateRelease(id, input2) {
    return await this.request(`/releases/${id}`, { method: "PATCH", body: input2 });
  }
  async getReleaseByTag(tag) {
    return this.request(`/releases/tags/${encodeURIComponent(tag)}`, {}, true);
  }
  async getRelease(id) {
    return this.request(`/releases/${encodeURIComponent(String(id))}`, {}, true);
  }
  async downloadReleaseAsset(asset) {
    const downloadUrl = asset.url ?? asset.browser_download_url;
    if (!downloadUrl) {
      return null;
    }
    const parsedUrl = new URL(downloadUrl);
    const apiHost = new URL(this.apiBase).hostname;
    const trustedHosts = /* @__PURE__ */ new Set([apiHost, apiHost.replace(/^api\./i, ""), "github.com", "www.github.com", "api.github.com"]);
    const headers = new Headers({
      accept: "application/octet-stream",
      "x-github-api-version": "2022-11-28"
    });
    if (this.token && trustedHosts.has(parsedUrl.hostname)) {
      headers.set("authorization", `Bearer ${this.token}`);
    }
    const response = await fetch(downloadUrl, { headers });
    if (response.status === 404) {
      return null;
    }
    if (!response.ok) {
      const text2 = await response.text();
      throw new Error(`GitHub asset download failed (${response.status}): ${text2.slice(0, 500)}`);
    }
    return new Uint8Array(await response.arrayBuffer());
  }
  async uploadReleaseAsset(release, filePath) {
    const { basename: basename4 } = await import("node:path");
    const content = await (0, import_promises.readFile)(filePath);
    const uploadUrl = release.upload_url.replace(/\{[^}]+\}$/, "");
    const url = new URL(uploadUrl);
    url.searchParams.set("name", basename4(filePath));
    const headers = new Headers({
      accept: "application/vnd.github+json",
      "content-type": "application/octet-stream",
      "content-length": String(content.byteLength),
      "x-github-api-version": "2022-11-28"
    });
    if (this.token) {
      headers.set("authorization", `Bearer ${this.token}`);
    }
    const response = await fetch(url, { method: "POST", headers, body: content });
    if (!response.ok) {
      const text2 = await response.text();
      throw new Error(`GitHub asset upload failed (${response.status}): ${text2.slice(0, 500)}`);
    }
  }
};
function releaseTagName(prefix, version) {
  return `${prefix}${version}`;
}

// src/packages.ts
var import_node_path = require("node:path");
var import_yaml4 = __toESM(require_dist(), 1);

// src/semver.ts
var import_semver = __toESM(require_semver2(), 1);
function parseVersion(value) {
  const parsed = (0, import_semver.parse)(value.trim());
  if (!parsed) {
    return null;
  }
  return {
    major: parsed.major,
    minor: parsed.minor,
    patch: parsed.patch,
    prerelease: parsed.prerelease.map(String),
    build: [...parsed.build]
  };
}
function formatVersion(version, includeBuild = false) {
  const core = `${version.major}.${version.minor}.${version.patch}`;
  const prerelease = version.prerelease.length > 0 ? `-${version.prerelease.join(".")}` : "";
  const build = includeBuild && version.build.length > 0 ? `+${version.build.join(".")}` : "";
  return `${core}${prerelease}${build}`;
}
function compareVersions(left, right) {
  const a = (0, import_semver.parse)(typeof left === "string" ? left.trim() : formatVersion(left, true));
  const b = (0, import_semver.parse)(typeof right === "string" ? right.trim() : formatVersion(right, true));
  if (!a || !b) {
    throw new Error(`Cannot compare invalid semantic versions: ${String(left)} and ${String(right)}`);
  }
  return (0, import_semver.compare)(a, b);
}
function highestBump(levels) {
  let result = "none";
  const rank = { none: 0, patch: 1, minor: 2, major: 3 };
  for (const level of levels) {
    if (rank[level] > rank[result]) {
      result = level;
    }
  }
  return result;
}
function bumpVersion(current, level, prereleaseChannel) {
  const parsed = parseVersion(current);
  if (!parsed) {
    throw new Error(`The current version is not valid semver: ${current}`);
  }
  const next = { ...parsed, prerelease: [], build: [] };
  if (level === "major") {
    next.major += 1;
    next.minor = 0;
    next.patch = 0;
  } else if (level === "minor") {
    next.minor += 1;
    next.patch = 0;
  } else if (level === "patch") {
    next.patch += 1;
  }
  const channel = prereleaseChannel?.trim().replace(/[^0-9A-Za-z-]/g, "");
  if (channel) {
    const sameChannel = parsed.prerelease[0] === channel && parsed.prerelease.length >= 2;
    if (sameChannel && level === "none") {
      const previousNumber = Number(parsed.prerelease[1]);
      next.major = parsed.major;
      next.minor = parsed.minor;
      next.patch = parsed.patch;
      next.prerelease = [channel, String(Number.isFinite(previousNumber) ? previousNumber + 1 : 1)];
    } else {
      next.prerelease = [channel, "0"];
    }
  }
  return formatVersion(next);
}
function promoteVersion(current) {
  const parsed = parseVersion(current);
  if (!parsed) {
    throw new Error(`The current version is not valid semver: ${current}`);
  }
  return formatVersion({ ...parsed, prerelease: [], build: [] });
}

// src/version-adapters.ts
function isWhitespaceCharacter3(value) {
  return value !== "" && value.trim() === "";
}
function jsonObject(path, content) {
  try {
    const value = JSON.parse(content);
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new Error("expected a JSON object");
    }
    return value;
  } catch (error2) {
    throw new Error(`Cannot read ${path}: ${error2 instanceof Error ? error2.message : String(error2)}`);
  }
}
function tomlVersionLine(content, sections) {
  const lines = content.split(/\r?\n/);
  let section2 = "";
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? "";
    const sectionMatch = /^\s*\[([^\]]+)\]\s*$/.exec(line);
    if (sectionMatch) {
      section2 = sectionMatch[1]?.trim() ?? "";
      continue;
    }
    if (sections.includes(section2)) {
      const versionMatch = /^(\s*version\s*=\s*["'])([^"']+)(["'].*)$/.exec(line);
      if (versionMatch?.[2]) {
        return { line: index, value: versionMatch[2] };
      }
    }
  }
  return null;
}
function tomlName(content, sections) {
  const lines = content.split(/\r?\n/);
  let section2 = "";
  for (const line of lines) {
    const sectionMatch = /^\s*\[([^\]]+)\]\s*$/.exec(line);
    if (sectionMatch) {
      section2 = sectionMatch[1]?.trim() ?? "";
      continue;
    }
    if (sections.includes(section2)) {
      const nameMatch = /^\s*name\s*=\s*["']([^"']+)["']/.exec(line);
      if (nameMatch?.[1]) {
        return nameMatch[1];
      }
    }
  }
  return void 0;
}
function replaceTomlVersion(path, content, sections, version) {
  const location = tomlVersionLine(content, sections);
  if (!location) {
    throw new Error(`Could not find a version field in ${path} (${sections.join(" or ")}).`);
  }
  const newline = content.includes("\r\n") ? "\r\n" : "\n";
  const lines = content.split(/\r?\n/);
  const original = lines[location.line] ?? "";
  lines[location.line] = original.replace(/^(\s*version\s*=\s*["'])([^"']+)(["'].*)$/, `$1${version}$3`);
  return lines.join(newline);
}
function pythonVersion(content, path) {
  const location = tomlVersionLine(content, ["project", "tool.poetry"]);
  if (location) {
    return location.value;
  }
  for (const line of content.split(/\r?\n/)) {
    let cursor = 0;
    while (cursor < line.length && isWhitespaceCharacter3(line[cursor] ?? "")) {
      cursor += 1;
    }
    if (line.slice(cursor, cursor + "__version__".length) !== "__version__") {
      continue;
    }
    cursor += "__version__".length;
    while (cursor < line.length && isWhitespaceCharacter3(line[cursor] ?? "")) {
      cursor += 1;
    }
    if (line[cursor] !== "=") {
      continue;
    }
    cursor += 1;
    while (cursor < line.length && isWhitespaceCharacter3(line[cursor] ?? "")) {
      cursor += 1;
    }
    const quote = line[cursor];
    if (quote !== "'" && quote !== '"') {
      continue;
    }
    const valueStart = cursor + 1;
    const singleQuote = line.indexOf("'", valueStart);
    const doubleQuote = line.indexOf('"', valueStart);
    const close = singleQuote < 0 ? doubleQuote : doubleQuote < 0 ? singleQuote : Math.min(singleQuote, doubleQuote);
    if (close > valueStart) {
      return line.slice(valueStart, close);
    }
  }
  throw new Error(`Could not find a Python version in ${path}.`);
}
function rustVersion(content, path) {
  const location = tomlVersionLine(content, ["package"]);
  if (!location) {
    throw new Error(`Could not find [package].version in ${path}.`);
  }
  return location.value;
}
function readTargetVersion(target, content) {
  if (target.ecosystem === "node") {
    const value = jsonObject(target.manifestPath, content).version;
    if (typeof value !== "string" || !value.trim()) {
      throw new Error(`${target.manifestPath} must contain a version string.`);
    }
    return value.trim();
  }
  if (target.ecosystem === "python") {
    return pythonVersion(content, target.manifestPath);
  }
  if (target.ecosystem === "generic") {
    if (!target.versionFile) {
      throw new Error(`${target.manifestPath} is missing its generic version-file configuration.`);
    }
    return readVersionFile(target.versionFile, content);
  }
  return rustVersion(content, target.manifestPath);
}
function readTargetName(target, content) {
  if (target.ecosystem === "node") {
    const name = jsonObject(target.manifestPath, content).name;
    return typeof name === "string" && name.trim() ? name.trim() : void 0;
  }
  if (target.ecosystem === "python") {
    return tomlName(content, ["project", "tool.poetry"]);
  }
  if (target.ecosystem === "generic") {
    return void 0;
  }
  return tomlName(content, ["package"]);
}
function updateTargetVersion(target, content, version) {
  if (target.ecosystem === "node") {
    const value = jsonObject(target.manifestPath, content);
    value.version = version;
    return { path: target.manifestPath, content: `${JSON.stringify(value, null, 2)}
` };
  }
  if (target.ecosystem === "python") {
    const initPath = target.directory ? `${target.directory}/__init__.py` : "__init__.py";
    if (!tomlVersionLine(content, ["project", "tool.poetry"])) {
      return { path: initPath, content: content.replace(/(__version__\s*=\s*["'])([^"']+)(["'])/, `$1${version}$3`) };
    }
    return { path: target.manifestPath, content: replaceTomlVersion(target.manifestPath, content, ["project", "tool.poetry"], version) };
  }
  if (target.ecosystem === "generic") {
    if (!target.versionFile) {
      throw new Error(`${target.manifestPath} is missing its generic version-file configuration.`);
    }
    return updateVersionFile(target.versionFile, content, version);
  }
  return { path: target.manifestPath, content: replaceTomlVersion(target.manifestPath, content, ["package"], version) };
}
function targetFromDescriptor(descriptor2) {
  return {
    ecosystem: descriptor2.ecosystem,
    manifestPath: descriptor2.manifestPath,
    directory: descriptor2.directory,
    ...descriptor2.versionFile ? { versionFile: descriptor2.versionFile } : {}
  };
}

// src/packages.ts
function normalize(value) {
  return value.replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/$/, "");
}
function jsonObject2(content) {
  try {
    const value = JSON.parse(content);
    return value && typeof value === "object" && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}
function tomlArray(content, sectionName, key) {
  let section2 = "";
  let value = "";
  let collecting = false;
  for (const line of content.split(/\r?\n/)) {
    const sectionMatch = /^\s*\[([^\]]+)\]\s*$/.exec(line);
    if (sectionMatch) {
      section2 = sectionMatch[1]?.trim() ?? "";
      collecting = false;
      value = "";
      continue;
    }
    if (section2 !== sectionName) {
      continue;
    }
    if (!collecting) {
      const keyMatch = new RegExp(`^\\s*${key}\\s*=\\s*(.*)$`).exec(line);
      if (!keyMatch) {
        continue;
      }
      value = keyMatch[1] ?? "";
    } else {
      value += line;
    }
    collecting = !value.includes("]");
    if (!collecting) {
      break;
    }
  }
  return [...value.matchAll(/["']([^"']+)["']/g)].map((match) => match[1]?.trim() ?? "").filter(Boolean);
}
function tomlWorkspacePatterns(rootContent, ecosystem) {
  const sections = ecosystem === "rust" ? ["workspace"] : ["tool.uv.workspace", "tool.pdm.workspace"];
  return sections.flatMap((section2) => tomlArray(rootContent, section2, "members"));
}
function workspacePatterns(rootContent, pnpmWorkspaceContent, config, ecosystem) {
  if (config.monorepo.packages.length > 0) {
    return config.monorepo.packages.map(normalize);
  }
  if (ecosystem === "python" || ecosystem === "rust") {
    return tomlWorkspacePatterns(rootContent, ecosystem).map(normalize);
  }
  const root = jsonObject2(rootContent);
  const workspaces = root?.workspaces;
  if (Array.isArray(workspaces)) {
    return workspaces.filter((item) => typeof item === "string").map(normalize);
  }
  if (workspaces && typeof workspaces === "object" && !Array.isArray(workspaces)) {
    const packages = workspaces.packages;
    if (Array.isArray(packages)) {
      return packages.filter((item) => typeof item === "string").map(normalize);
    }
  }
  if (pnpmWorkspaceContent) {
    try {
      const parsed = (0, import_yaml4.parse)(pnpmWorkspaceContent);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        const packages = parsed.packages;
        if (Array.isArray(packages)) {
          return packages.filter((item) => typeof item === "string").map(normalize);
        }
      }
    } catch {
    }
  }
  return [];
}
function globRegex(pattern) {
  let expression = "^";
  for (let index = 0; index < pattern.length; index += 1) {
    const character = pattern[index];
    if (character === "*" && pattern[index + 1] === "*") {
      expression += ".*";
      index += 1;
    } else if (character === "*") {
      expression += "[^/]*";
    } else if (character === "?") {
      expression += "[^/]";
    } else {
      expression += character?.replace(/[.+^${}()|[\]\\]/g, "\\$&") ?? "";
    }
  }
  return new RegExp(`${expression}$`);
}
function matchesWorkspace(pattern, packagePath) {
  const normalizedPattern = normalize(pattern);
  const candidate = normalize(packagePath);
  const manifestName = (0, import_node_path.basename)(candidate);
  const packagePattern = normalizedPattern.endsWith(`/${manifestName}`) || normalizedPattern === manifestName ? normalizedPattern : `${normalizedPattern}/${manifestName}`;
  return globRegex(packagePattern).test(candidate);
}
function packageTarget(path) {
  const normalized = normalize(path);
  if (normalized.endsWith("/package.json") || normalized === "package.json") {
    return { ecosystem: "node", directory: normalized === "package.json" ? "" : (0, import_node_path.dirname)(normalized).replace(/\\/g, "/") };
  }
  if (normalized.endsWith("/pyproject.toml") || normalized === "pyproject.toml") {
    return { ecosystem: "python", directory: normalized === "pyproject.toml" ? "" : (0, import_node_path.dirname)(normalized).replace(/\\/g, "/") };
  }
  if (normalized.endsWith("/Cargo.toml") || normalized === "Cargo.toml") {
    return { ecosystem: "rust", directory: normalized === "Cargo.toml" ? "" : (0, import_node_path.dirname)(normalized).replace(/\\/g, "/") };
  }
  return null;
}
function genericVersionFileGroups(config) {
  const specs = config.versionFiles.map((spec) => ({ ...spec, path: normalize(spec.path) }));
  if (specs.length === 0) {
    return [];
  }
  const groups = /* @__PURE__ */ new Map();
  for (const spec of specs) {
    const requestedName = spec.package?.trim();
    const key = requestedName ? normalize(requestedName).toLowerCase() : "root";
    const existing = groups.get(key);
    if (existing) {
      existing.specs.push(spec);
      continue;
    }
    groups.set(key, { name: requestedName ? normalize(requestedName) : "root", specs: [spec] });
  }
  return [...groups.values()];
}
function genericDescriptor(group, files) {
  const first = group.specs[0];
  if (!first) {
    throw new Error("SemVerge could not create a generic version target without a version file.");
  }
  const manifestPath = normalize(first.path);
  const directory = (0, import_node_path.dirname)(manifestPath) === "." ? "" : normalize((0, import_node_path.dirname)(manifestPath));
  const target = {
    ecosystem: "generic",
    manifestPath,
    directory,
    versionFile: { ...first, path: manifestPath }
  };
  const versions = group.specs.map((spec) => {
    const path = normalize(spec.path);
    const content = files.get(path);
    if (content === void 0) {
      throw new Error(`Configured version file ${path} was not found at the release commit.`);
    }
    const version2 = readTargetVersion({
      ecosystem: "generic",
      manifestPath: path,
      directory: (0, import_node_path.dirname)(path) === "." ? "" : normalize((0, import_node_path.dirname)(path)),
      versionFile: { ...spec, path }
    }, content);
    if (!parseVersion(version2)) {
      throw new Error(`${path} contains an invalid semantic version: ${version2}`);
    }
    return version2;
  });
  const uniqueVersions = new Set(versions);
  if (uniqueVersions.size > 1) {
    throw new Error(`Configured version files for generic package ${group.name} do not agree on one current version.`);
  }
  const version = versions[0];
  if (!version) {
    throw new Error(`Configured version files for generic package ${group.name} did not contain a version.`);
  }
  return {
    ...target,
    id: group.name,
    name: group.name,
    manifestPath,
    version,
    private: false,
    releaseable: true,
    workspaceDependencies: [],
    workspaceDependencyTypes: {}
  };
}
function descriptor(path, content, releaseable) {
  const normalized = normalize(path);
  const target = packageTarget(normalized);
  if (!target) {
    throw new Error(`Unsupported package manifest: ${path}`);
  }
  const name = readTargetName({ ecosystem: target.ecosystem, manifestPath: normalized, directory: target.directory }, content) ?? (target.directory || (0, import_node_path.basename)((0, import_node_path.dirname)(normalized)) || "root");
  const version = readTargetVersion({ ecosystem: target.ecosystem, manifestPath: normalized, directory: target.directory }, content);
  if (!parseVersion(version)) {
    throw new Error(`${normalized} contains an invalid semantic version: ${version}`);
  }
  const privateValue = target.ecosystem === "node" ? Boolean(jsonObject2(content)?.private) : false;
  const workspaceDependencyTypes = target.ecosystem === "node" ? nodeWorkspaceDependencyTypes(content) : {};
  return {
    id: target.directory || name,
    name,
    manifestPath: normalized,
    version,
    private: privateValue,
    releaseable: releaseable && !privateValue,
    workspaceDependencies: Object.keys(workspaceDependencyTypes),
    workspaceDependencyTypes,
    ...target
  };
}
function targetVersionPresent(path, content) {
  const target = packageTarget(path);
  if (!target) {
    return false;
  }
  try {
    return Boolean(readTargetVersion({ ecosystem: target.ecosystem, manifestPath: normalize(path), directory: target.directory }, content).trim());
  } catch {
    return false;
  }
}
function nodeWorkspaceDependencyTypes(content, internalPackageNames = /* @__PURE__ */ new Set()) {
  const value = jsonObject2(content);
  if (!value) {
    return {};
  }
  const types = {};
  for (const field of ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"]) {
    const dependencies = value[field];
    if (!dependencies || typeof dependencies !== "object" || Array.isArray(dependencies)) {
      continue;
    }
    for (const [name, version] of Object.entries(dependencies)) {
      if (typeof version === "string" && (version.startsWith("workspace:") || internalPackageNames.has(name))) {
        types[name] = [.../* @__PURE__ */ new Set([...types[name] ?? [], field])];
      }
    }
  }
  return types;
}
function selectedMode(config, packages) {
  if (config.monorepo.mode !== "auto") {
    return config.monorepo.mode;
  }
  if (packages.length <= 1) {
    return "single";
  }
  const versions = new Set(packages.map((item) => item.version));
  return versions.size === 1 ? "fixed" : "independent";
}
function discoverPackages(files, allPaths, config) {
  const normalizedFiles = new Map(Object.entries(files).map(([path, content]) => [normalize(path), content]));
  const rootNode = normalizedFiles.get("package.json");
  const pnpmWorkspace = normalizedFiles.get("pnpm-workspace.yaml");
  const rootPython = normalizedFiles.get("pyproject.toml");
  const rootRust = normalizedFiles.get("Cargo.toml");
  const discovered = [];
  if (rootNode) {
    const rootObject = jsonObject2(rootNode);
    const rootIsPrivate = Boolean(rootObject?.private);
    if (config.monorepo.includeRoot || !rootIsPrivate) {
      discovered.push(descriptor("package.json", rootNode, config.monorepo.includeRoot));
    }
    const patterns = config.monorepo.mode === "single" ? [] : workspacePatterns(rootNode, pnpmWorkspace, config, "node");
    for (const path of [...new Set(allPaths.map(normalize))].filter((item) => item.endsWith("/package.json") && item !== "package.json")) {
      const content = normalizedFiles.get(path);
      if (content && patterns.some((pattern) => matchesWorkspace(pattern, path))) {
        discovered.push(descriptor(path, content, true));
      }
    }
  } else if (rootPython) {
    const patterns = config.monorepo.mode === "single" ? [] : workspacePatterns(rootPython, void 0, config, "python");
    if (config.monorepo.includeRoot && targetVersionPresent("pyproject.toml", rootPython)) {
      discovered.push(descriptor("pyproject.toml", rootPython, true));
    } else if (config.monorepo.includeRoot && patterns.length === 0) {
      discovered.push(descriptor("pyproject.toml", rootPython, true));
    }
    for (const path of [...new Set(allPaths.map(normalize))].filter((item) => item.endsWith("/pyproject.toml") && item !== "pyproject.toml")) {
      const content = normalizedFiles.get(path);
      if (content && patterns.some((pattern) => matchesWorkspace(pattern, path))) {
        discovered.push(descriptor(path, content, true));
      }
    }
  } else if (rootRust) {
    const patterns = config.monorepo.mode === "single" ? [] : workspacePatterns(rootRust, void 0, config, "rust");
    if (config.monorepo.includeRoot && targetVersionPresent("Cargo.toml", rootRust)) {
      discovered.push(descriptor("Cargo.toml", rootRust, true));
    } else if (config.monorepo.includeRoot && patterns.length === 0) {
      discovered.push(descriptor("Cargo.toml", rootRust, true));
    }
    for (const path of [...new Set(allPaths.map(normalize))].filter((item) => item.endsWith("/Cargo.toml") && item !== "Cargo.toml")) {
      const content = normalizedFiles.get(path);
      if (content && patterns.some((pattern) => matchesWorkspace(pattern, path))) {
        discovered.push(descriptor(path, content, true));
      }
    }
  } else if (config.versionFiles.length > 0) {
    for (const group of genericVersionFileGroups(config)) {
      discovered.push(genericDescriptor(group, normalizedFiles));
    }
  }
  const unique2 = [...new Map(discovered.map((item) => [item.manifestPath, item])).values()];
  if (unique2.length === 0) {
    throw new Error("SemVerge could not find a supported package manifest or configured generic version file (package.json, pyproject.toml, Cargo.toml, or versionFiles).");
  }
  const internalPackageNames = new Set(unique2.filter((item) => item.ecosystem === "node").map((item) => item.name));
  for (const packageItem of unique2.filter((item) => item.ecosystem === "node")) {
    const content = normalizedFiles.get(packageItem.manifestPath);
    if (content !== void 0) {
      packageItem.workspaceDependencyTypes = nodeWorkspaceDependencyTypes(content, internalPackageNames);
      packageItem.workspaceDependencies = Object.keys(packageItem.workspaceDependencyTypes);
    }
  }
  return { mode: selectedMode(config, unique2), packages: unique2 };
}

// src/workspace-release.ts
var import_node_path3 = require("node:path");
var import_semver4 = __toESM(require_semver2(), 1);
var import_yaml5 = __toESM(require_dist(), 1);

// src/notes.ts
function section(title, changes) {
  if (changes.length === 0) {
    return [];
  }
  return [`### ${title}`, "", ...changes.map((change) => `- ${formatChangeReference(change)}`), ""];
}
function uniqueLines(values) {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}
function sentence(value) {
  const trimmed = value.trim();
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}
function highestImpactChange(changes) {
  return changes.map((change, index) => ({ change, index })).sort((left, right) => {
    const impact = (change) => change.breaking || change.kind === "breaking" ? 3 : change.kind === "feature" ? 2 : 1;
    return impact(right.change) - impact(left.change) || left.index - right.index;
  }).at(0)?.change;
}
function inferredImpact(change) {
  if (change.breaking || change.kind === "breaking") {
    return "changed";
  }
  if (change.kind === "feature") {
    return "new";
  }
  if (change.kind === "fix") {
    return "fixed";
  }
  return "improved";
}
function customerCommunication(change) {
  const communication = change.customerCommunication ?? {
    outcome: change.customerSummary,
    impact: inferredImpact(change)
  };
  return change.breaking || change.kind === "breaking" ? { ...communication, impact: "changed" } : communication;
}
function customerReleaseSummary(customerChanges) {
  if (customerChanges.length === 0) {
    return "No customer-facing updates are included in this release.";
  }
  const lead = highestImpactChange(customerChanges);
  const lines = [sentence(customerCommunication(lead).outcome)];
  const breaking = customerChanges.some((change) => change.breaking || change.kind === "breaking");
  if (breaking) {
    lines.push("Existing behavior changes in this release; review the required action before upgrading.");
  }
  return lines.join(" ");
}
function customerSection(title, changes) {
  if (changes.length === 0) {
    return [];
  }
  const lines = [`## ${title}`, ""];
  for (const change of changes) {
    const communication = customerCommunication(change);
    const copy = [communication.outcome, communication.detail].filter((value) => Boolean(value?.trim())).map(sentence);
    if (communication.headline) {
      lines.push(`### ${communication.headline}`, "", ...copy, "");
    } else {
      lines.push(...copy.map((value) => `- ${value}`), "");
    }
  }
  return lines;
}
function isNoAction(value) {
  return /^(?:no|none|not)\s+(?:customer\s+)?(?:action|migration)(?:\s+(?:is\s+)?required)?[.!]?$/i.test(value.trim()) || /^n\/a[.!]?$/i.test(value.trim());
}
function actionRequired(changes) {
  const actions = uniqueLines(changes.flatMap((change) => {
    const communication = customerCommunication(change);
    return [communication.actionRequired, change.migration].filter((value) => Boolean(value?.trim()));
  }).filter((value) => !isNoAction(value)));
  if (actions.length > 0) {
    return actions;
  }
  return changes.filter((change) => change.breaking || change.kind === "breaking").map((change) => `Review the changed behavior before upgrading: ${customerCommunication(change).outcome}`);
}
function renderChangelogSection(version, date, changes) {
  const breaking = changes.filter((change) => change.breaking || change.kind === "breaking");
  const features = changes.filter((change) => !breaking.includes(change) && change.kind === "feature");
  const fixes = changes.filter((change) => !breaking.includes(change) && change.kind === "fix");
  const internal = changes.filter((change) => !breaking.includes(change) && (change.kind === "internal" || change.kind === "docs" || change.kind === "other"));
  const lines = [`## [${version}] - ${date}`, ""];
  lines.push(...section("Breaking Changes", breaking));
  lines.push(...section("Features", features));
  lines.push(...section("Bug Fixes", fixes));
  lines.push(...section("Internal Changes", internal));
  return `${lines.join("\n").replace(/\n{3,}/g, "\n\n").trim()}
`;
}
function prependChangelog(existing, releaseSection) {
  const normalized = existing.trim();
  if (!normalized) {
    return `# Changelog

${releaseSection}`;
  }
  const withoutTitle = normalized.replace(/^#\s+Changelog\s*\n?/i, "").trim();
  return `# Changelog

${releaseSection.trim()}

${withoutTitle}
`;
}
function renderCustomerNotes(version, changes) {
  const customerChanges = changes.filter((change) => !change.skipped && (change.kind === "feature" || change.kind === "fix" || change.kind === "breaking" || change.breaking));
  const lines = [`# What's new in ${version}`, "", customerReleaseSummary(customerChanges), ""];
  for (const [title, impact] of [["New", "new"], ["Improved", "improved"], ["Fixed", "fixed"], ["Changed", "changed"]]) {
    lines.push(...customerSection(title, customerChanges.filter((change) => customerCommunication(change).impact === impact)));
  }
  const actions = actionRequired(customerChanges);
  if (actions.length > 0) {
    lines.push("## Action required", "", ...actions.map((action) => `- ${sentence(action)}`), "");
  }
  return `${lines.join("\n").replace(/\n{3,}/g, "\n\n").trim()}
`;
}
function renderMigrationGuide(version, changes) {
  const migrations = uniqueLines(changes.flatMap((change) => change.migration ? [change.migration] : []));
  const lines = [`# Migration guide for ${version}`, ""];
  if (migrations.length === 0) {
    lines.push("No migration steps are required for this release.", "");
  } else {
    lines.push("Review these steps before upgrading:", "", ...migrations.map((migration) => `- ${migration}`), "");
  }
  return lines.join("\n");
}
function renderInternalSummary(version, changes) {
  const internal = changes.filter((change) => change.kind === "internal" || change.kind === "docs" || change.internalSummary);
  const lines = [`# Internal release summary for ${version}`, ""];
  if (internal.length === 0) {
    lines.push("No internal-only changes were recorded.", "");
  } else {
    lines.push(...internal.map((change) => `- ${change.internalSummary ?? change.description}`), "");
  }
  return lines.join("\n");
}
function announcementActions(changes) {
  const actions = uniqueLines(changes.flatMap((change) => {
    const communication = customerCommunication(change);
    return [communication.actionRequired, change.migration].filter((value) => Boolean(value?.trim()));
  }).filter((value) => !isNoAction(value)));
  if (actions.length > 0) {
    return actions;
  }
  return changes.filter((change) => change.breaking || change.kind === "breaking").map((change) => `Review the changed behavior before upgrading: ${customerCommunication(change).outcome}`);
}
function announcementHeadline(change) {
  const value = customerCommunication(change).headline ?? customerCommunication(change).outcome;
  return value.trim().replace(/^[a-z]/, (character) => character.toUpperCase());
}
function announcementHighlights(changes) {
  return changes.map((change) => {
    const communication = customerCommunication(change);
    const outcome = sentence(communication.outcome);
    return communication.headline ? `${communication.headline}: ${outcome}` : outcome;
  });
}
function buildAnnouncementView(version, changes) {
  const announcements = uniqueLines(changes.flatMap((change) => change.announcement ? [change.announcement] : []));
  const customerChanges = changes.filter((change) => change.kind === "feature" || change.kind === "fix" || change.kind === "breaking" || change.breaking);
  if (announcements.length > 0) {
    return {
      headline: `SemVerge release announcement: ${version}`,
      summary: "",
      highlights: [],
      actionRequired: [],
      authoredCopy: announcements
    };
  }
  if (customerChanges.length === 0) {
    return {
      headline: `SemVerge ${version}`,
      summary: "No customer-facing update is announced for this release.",
      highlights: [],
      actionRequired: []
    };
  }
  const lead = highestImpactChange(customerChanges);
  if (!lead) {
    return {
      headline: `SemVerge ${version}`,
      summary: "No customer-facing update is announced for this release.",
      highlights: [],
      actionRequired: []
    };
  }
  const actionRequired2 = announcementActions(customerChanges);
  const summaryLines = [sentence(customerCommunication(lead).outcome)];
  if (customerChanges.some((change) => change.breaking || change.kind === "breaking")) {
    summaryLines.push("Existing behavior changes in this release; review the required action before upgrading.");
  }
  return {
    headline: announcementHeadline(lead),
    summary: summaryLines.join(" "),
    highlights: announcementHighlights(customerChanges),
    actionRequired: actionRequired2,
    callToAction: `SemVerge ${version} is available now.`
  };
}
function renderAnnouncementView(view) {
  const lines = [`# ${view.headline}`, ""];
  if (view.authoredCopy) {
    lines.push(...view.authoredCopy, "");
    return lines.join("\n");
  }
  lines.push(view.summary, "");
  if (view.highlights.length > 0) {
    lines.push("## Highlights", "", ...view.highlights.map((highlight) => `- ${highlight}`), "");
  }
  if (view.actionRequired.length > 0) {
    lines.push("## Action required", "", ...view.actionRequired.map((action) => `- ${sentence(action)}`), "");
  }
  if (view.callToAction) {
    lines.push(view.callToAction, "");
  }
  return lines.join("\n");
}
function renderAnnouncement(version, changes) {
  return renderAnnouncementView(buildAnnouncementView(version, changes));
}

// src/plugin-sdk.ts
var import_node_module = require("node:module");
var import_node_url = require("node:url");
var import_node_path2 = require("node:path");
var SEMVERGE_PLUGIN_API_VERSION = 1;
var RELEASE_PLUGIN_HOOKS = [
  "analyze",
  "plan",
  "validate",
  "prepare",
  "build",
  "publish",
  "upload",
  "announce",
  "verify",
  "recover"
];
function objectValue(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function issue(path, message) {
  return { path, message };
}
function validateReleasePlugin(plugin) {
  const value = objectValue(plugin);
  if (!value) {
    return [issue("plugin", "must be an object")];
  }
  const issues = [];
  if (value.apiVersion !== SEMVERGE_PLUGIN_API_VERSION) {
    issues.push(issue("apiVersion", `must be ${SEMVERGE_PLUGIN_API_VERSION}`));
  }
  if (typeof value.name !== "string" || !value.name.trim()) {
    issues.push(issue("name", "must be a non-empty string"));
  }
  if (value.version !== void 0 && (typeof value.version !== "string" || !value.version.trim())) {
    issues.push(issue("version", "must be a non-empty string when provided"));
  }
  const hooks = objectValue(value.hooks);
  if (!hooks) {
    issues.push(issue("hooks", "must be an object with at least one lifecycle hook"));
  } else {
    const hookNames = Object.keys(hooks);
    if (hookNames.length === 0) {
      issues.push(issue("hooks", "must define at least one lifecycle hook"));
    }
    for (const hookName of hookNames) {
      if (!RELEASE_PLUGIN_HOOKS.includes(hookName)) {
        issues.push(issue(`hooks.${hookName}`, "is not a supported lifecycle hook"));
      } else if (typeof hooks[hookName] !== "function") {
        issues.push(issue(`hooks.${hookName}`, "must be a function"));
      }
    }
  }
  if (value.capabilities !== void 0 && (!Array.isArray(value.capabilities) || value.capabilities.some((item) => typeof item !== "string" || !item.trim()))) {
    issues.push(issue("capabilities", "must be an array of non-empty strings when provided"));
  }
  const executors = objectValue(value.executors);
  if (value.executors !== void 0) {
    if (!executors) {
      issues.push(issue("executors", "must be an object"));
    } else {
      for (const [name, executor] of Object.entries(executors)) {
        const execObj = objectValue(executor);
        if (!execObj || typeof execObj.execute !== "function") {
          issues.push(issue(`executors.${name}`, "must be an object with an execute function"));
        }
        if (execObj && execObj.detect !== void 0 && typeof execObj.detect !== "function") {
          issues.push(issue(`executors.${name}.detect`, "must be a function when provided"));
        }
      }
    }
  }
  return issues;
}
function defineReleasePlugin(plugin) {
  const issues = validateReleasePlugin(plugin);
  if (issues.length > 0) {
    throw new Error(`Invalid SemVerge plugin: ${issues.map((item) => `${item.path} ${item.message}`).join("; ")}`);
  }
  return plugin;
}
var ReleasePluginRegistry = class {
  plugins = /* @__PURE__ */ new Map();
  register(plugin) {
    const defined = defineReleasePlugin(plugin);
    if (this.plugins.has(defined.name)) {
      throw new Error(`SemVerge plugin ${defined.name} is already registered.`);
    }
    this.plugins.set(defined.name, defined);
    return this;
  }
  get(name) {
    return this.plugins.get(name);
  }
  list() {
    return [...this.plugins.values()];
  }
};
function normalizePluginResult(plugin, hook, value) {
  if (value === void 0) {
    return {};
  }
  const result = objectValue(value);
  if (!result) {
    throw new Error(`SemVerge plugin ${plugin} returned an invalid result from ${hook}.`);
  }
  if (result.summary !== void 0 && typeof result.summary !== "string") {
    throw new Error(`SemVerge plugin ${plugin} returned an invalid summary from ${hook}.`);
  }
  if (result.blocked !== void 0 && typeof result.blocked !== "boolean") {
    throw new Error(`SemVerge plugin ${plugin} returned an invalid blocked flag from ${hook}.`);
  }
  if (result.values !== void 0 && !objectValue(result.values)) {
    throw new Error(`SemVerge plugin ${plugin} returned invalid values from ${hook}.`);
  }
  if (result.effects !== void 0 && (!Array.isArray(result.effects) || result.effects.some((effect) => {
    const value2 = objectValue(effect);
    return !value2 || typeof value2.id !== "string" || !value2.id || typeof value2.idempotencyKey !== "string" || !value2.idempotencyKey || typeof value2.kind !== "string" || !value2.kind || typeof value2.target !== "string" || !value2.target || value2.reversible !== void 0 && typeof value2.reversible !== "boolean" || value2.externallyDetectable !== void 0 && typeof value2.externallyDetectable !== "boolean" || value2.reexecutionSafe !== void 0 && typeof value2.reexecutionSafe !== "boolean";
  }))) {
    throw new Error(`SemVerge plugin ${plugin} returned invalid effects from ${hook}.`);
  }
  return value;
}
function runReleasePluginHookSync(registry, hook, context) {
  const invocations = [];
  for (const plugin of registry.list()) {
    const handler = plugin.hooks[hook];
    if (!handler) {
      continue;
    }
    try {
      const res = handler({ ...context, hook });
      if (res && typeof res.then === "function") {
        throw new Error(`SemVerge plugin ${plugin.name} returned a Promise from synchronous hook ${hook}.`);
      }
      const result = normalizePluginResult(plugin.name, hook, res);
      invocations.push({ plugin: plugin.name, result });
    } catch (error2) {
      if (error2 instanceof Error && error2.message.startsWith(`SemVerge plugin ${plugin.name} returned`)) {
        throw error2;
      }
      const message = error2 instanceof Error ? error2.message : String(error2);
      throw new Error(`SemVerge plugin ${plugin.name} failed during ${hook}: ${message}`, { cause: error2 });
    }
  }
  return invocations;
}
async function loadPlugin(descriptor2, workspace) {
  let pluginName = "";
  let resolvedPath = "";
  if (typeof descriptor2 === "string") {
    const target = descriptor2.trim();
    if (target.startsWith(".") || target.startsWith("/") || target.startsWith("\\") || /^[A-Za-z]:[\\/]/.test(target)) {
      resolvedPath = (0, import_node_path2.resolve)(workspace, target);
    } else {
      const workspaceRequire = (0, import_node_module.createRequire)((0, import_node_path2.join)(workspace, "package.json"));
      resolvedPath = workspaceRequire.resolve(target);
    }
  } else if (descriptor2 && typeof descriptor2 === "object") {
    const obj = descriptor2;
    if (typeof obj.package === "string") {
      const workspaceRequire = (0, import_node_module.createRequire)((0, import_node_path2.join)(workspace, "package.json"));
      resolvedPath = workspaceRequire.resolve(obj.package.trim());
    } else if (typeof obj.module === "string") {
      resolvedPath = (0, import_node_path2.resolve)(workspace, obj.module.trim());
    } else {
      throw new Error('Plugin descriptor must specify either "package" or "module".');
    }
    if (typeof obj.name === "string") {
      pluginName = obj.name.trim();
    }
  } else {
    throw new Error("Invalid plugin descriptor; must be a string or object.");
  }
  const moduleUrl = (0, import_node_url.pathToFileURL)(resolvedPath).toString();
  const loadedModule = await import(moduleUrl);
  const pluginObject = loadedModule.default ?? loadedModule;
  const finalPlugin = {
    ...pluginObject,
    ...pluginName ? { name: pluginName } : {}
  };
  const issues = validateReleasePlugin(finalPlugin);
  if (issues.length > 0) {
    throw new Error(`Invalid loaded plugin from ${resolvedPath}: ${issues.map((i) => `${i.path} ${i.message}`).join("; ")}`);
  }
  return finalPlugin;
}
async function createPluginRegistryFromConfig(config, workspace = process.cwd()) {
  const registry = new ReleasePluginRegistry();
  if (config?.plugins && Array.isArray(config.plugins)) {
    for (const item of config.plugins) {
      if (item && typeof item === "object" && "name" in item && "hooks" in item) {
        registry.register(item);
      } else {
        const plugin = await loadPlugin(item, workspace);
        registry.register(plugin);
      }
    }
  }
  return registry;
}
function createPluginRegistryFromConfigSync(config) {
  const registry = new ReleasePluginRegistry();
  if (config?.plugins && Array.isArray(config.plugins)) {
    for (const item of config.plugins) {
      if (item && typeof item === "object" && "name" in item && "hooks" in item) {
        registry.register(item);
      }
    }
  }
  return registry;
}
function hasUncompletedPluginEffect(state, pluginName) {
  const effectPrefix = `effect:${pluginName}:`;
  const completedKeys = /* @__PURE__ */ new Set();
  const incompleteKeys = /* @__PURE__ */ new Set();
  for (const event of state.events) {
    if (!event.key.startsWith(effectPrefix)) {
      continue;
    }
    if (event.status === "completed") {
      completedKeys.add(event.key);
    } else {
      incompleteKeys.add(event.key);
    }
  }
  return [...incompleteKeys].some((key) => !completedKeys.has(key));
}
function hasCompletedTransactionEvent(state, key) {
  return state.events.some((event) => event.key === key && event.status === "completed");
}
function errorMessage(error2) {
  return error2 instanceof Error ? error2.message : String(error2);
}
async function runTransactionOwnedPluginHook(registry, hook, context, transaction, recordEventFn, persistFn) {
  let currentState = transaction;
  const invocations = [];
  const persist = persistFn ?? (async (tx) => {
    currentState = tx;
  });
  for (const plugin of registry.list()) {
    const handler = plugin.hooks[hook];
    if (!handler) {
      continue;
    }
    const hookKey = `plugin:${plugin.name}:${hook}`;
    if (currentState && hasCompletedTransactionEvent(currentState, hookKey) && !hasUncompletedPluginEffect(currentState, plugin.name)) {
      invocations.push({ plugin: plugin.name, result: { summary: `Skipped ${hook} (already completed in transaction)` } });
      continue;
    }
    try {
      const result = normalizePluginResult(plugin.name, hook, await handler({ ...context, hook, transaction: currentState ? { id: currentState.id, version: currentState.version, sourceCommit: currentState.sourceCommit, phase: currentState.phase, packageIds: currentState.packageIds, tagNames: currentState.tagNames } : void 0 }));
      invocations.push({ plugin: plugin.name, result });
      if (currentState && recordEventFn) {
        if (result.blocked) {
          currentState = recordEventFn(currentState, {
            key: hookKey,
            kind: `plugin-hook-${hook}`,
            target: plugin.name,
            status: "failed",
            detail: result.summary ?? `Plugin ${plugin.name} blocked execution during ${hook}.`
          });
          await persist(currentState);
        } else {
          if (result.effects && result.effects.length > 0) {
            for (const effect of result.effects) {
              const effectKey = `effect:${plugin.name}:${effect.idempotencyKey}`;
              if (!currentState.events.some((e) => e.key === effectKey)) {
                currentState = recordEventFn(currentState, {
                  key: effectKey,
                  kind: `plugin-effect-${effect.kind}`,
                  target: effect.target,
                  status: "planned",
                  detail: `Plugin effect ${effect.id} planned.`
                });
              }
            }
            await persist(currentState);
            for (const effect of result.effects) {
              const effectKey = `effect:${plugin.name}:${effect.idempotencyKey}`;
              if (hasCompletedTransactionEvent(currentState, effectKey)) {
                continue;
              }
              const executor = plugin.executors?.[effect.kind];
              if (!executor) {
                throw new Error(`No executor registered for effect kind "${effect.kind}" in plugin "${plugin.name}".`);
              }
              if (effect.externallyDetectable && !executor.detect) {
                const message = `Plugin effect ${effect.id} declares externallyDetectable but executor "${effect.kind}" does not provide detect(); execution is blocked to avoid duplicate side effects.`;
                currentState = recordEventFn(currentState, {
                  key: effectKey,
                  kind: `plugin-effect-${effect.kind}`,
                  target: effect.target,
                  status: "failed",
                  detail: message
                });
                await persist(currentState);
                throw new Error(message);
              }
              if (executor.detect) {
                try {
                  const detected = await executor.detect(effect, context);
                  if (detected) {
                    currentState = recordEventFn(currentState, {
                      key: effectKey,
                      kind: `plugin-effect-${effect.kind}`,
                      target: effect.target,
                      status: "completed",
                      detail: `Plugin effect ${effect.id} detected as already completed.`
                    });
                    await persist(currentState);
                    continue;
                  }
                } catch (err) {
                  const detectionMessage = `Plugin effect ${effect.id} detection failed: ${errorMessage(err)}`;
                  const detail = effect.reexecutionSafe ? `${detectionMessage}; continuing because the effect declares reexecutionSafe.` : `${detectionMessage}; execution is blocked to avoid duplicate side effects.`;
                  currentState = recordEventFn(currentState, {
                    key: effectKey,
                    kind: `plugin-effect-${effect.kind}`,
                    target: effect.target,
                    status: "failed",
                    detail
                  });
                  await persist(currentState);
                  if (!effect.reexecutionSafe) {
                    throw new Error(`${detectionMessage}; execution is blocked to avoid duplicate side effects.`, { cause: err });
                  }
                }
              }
              currentState = recordEventFn(currentState, {
                key: effectKey,
                kind: `plugin-effect-${effect.kind}`,
                target: effect.target,
                status: "started",
                detail: `Plugin effect ${effect.id} execution started.`
              });
              await persist(currentState);
              try {
                await executor.execute(effect, context);
                currentState = recordEventFn(currentState, {
                  key: effectKey,
                  kind: `plugin-effect-${effect.kind}`,
                  target: effect.target,
                  status: "completed",
                  detail: `Plugin effect ${effect.id} completed.`
                });
                await persist(currentState);
              } catch (err) {
                const message = err instanceof Error ? err.message : String(err);
                currentState = recordEventFn(currentState, {
                  key: effectKey,
                  kind: `plugin-effect-${effect.kind}`,
                  target: effect.target,
                  status: "failed",
                  detail: message
                });
                await persist(currentState);
                throw err;
              }
            }
          }
          currentState = recordEventFn(currentState, {
            key: hookKey,
            kind: `plugin-hook-${hook}`,
            target: plugin.name,
            status: "completed",
            detail: result.summary ?? `Plugin ${plugin.name} completed ${hook}.`
          });
          await persist(currentState);
        }
      }
      if (result.blocked) {
        throw new Error(`SemVerge plugin ${plugin.name} blocked the release during ${hook}: ${result.summary ?? "release blocked"}`);
      }
    } catch (error2) {
      if (currentState && recordEventFn && !(error2 instanceof Error && error2.message.startsWith(`SemVerge plugin ${plugin.name} blocked`))) {
        currentState = recordEventFn(currentState, {
          key: hookKey,
          kind: `plugin-hook-${hook}`,
          target: plugin.name,
          status: "failed",
          detail: error2 instanceof Error ? error2.message : String(error2)
        });
        await persist(currentState);
      }
      throw error2;
    }
  }
  return { invocations, transaction: currentState };
}

// src/release.ts
function manifestFor(plan) {
  return `${JSON.stringify({
    schemaVersion: 1,
    version: plan.version,
    previousVersion: plan.previousVersion,
    bump: plan.bump,
    channel: plan.channel,
    promotion: plan.promotion,
    generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    changes: plan.releaseChanges.map((change) => ({
      kind: change.kind,
      breaking: change.breaking,
      title: change.title,
      summary: change.customerSummary,
      ...change.number !== void 0 ? { number: change.number } : {},
      ...change.url !== void 0 ? { url: change.url } : {}
    })),
    readiness: plan.readiness
  }, null, 2)}
`;
}
function buildReleasePlan(input2) {
  const config = input2.config ?? DEFAULT_CONFIG;
  const releaseChanges = input2.changes.filter((change) => !change.skipped);
  const skippedChanges = input2.changes.filter((change) => change.skipped);
  const bump = highestBump(releaseChanges.map((change) => bumpForChange(change)));
  const labelPrerelease = prereleaseChannelFromLabels(releaseChanges.flatMap((change) => change.labels), config.release.channels);
  const stableRequested = config.release.promotion === "stable" || releaseChanges.some((change) => change.labels.includes("ship:stable"));
  const currentVersion = parseVersion(input2.currentVersion);
  const promotion = stableRequested && Boolean(currentVersion?.prerelease.length);
  const hasRelease = bump !== "none" || promotion;
  const channel = stableRequested ? "stable" : config.release.prerelease ?? labelPrerelease ?? "stable";
  const version = hasRelease ? stableRequested ? promotion ? promoteVersion(input2.currentVersion) : bumpVersion(input2.currentVersion, bump) : bumpVersion(input2.currentVersion, bump, config.release.prerelease ?? labelPrerelease) : input2.currentVersion;
  const readiness = evaluateReadiness(config.readiness, releaseChanges, input2.readinessContext);
  const registry = input2.registry ?? createPluginRegistryFromConfigSync(config);
  const pluginContext = {
    sourceCommit: "HEAD",
    version,
    packages: [],
    changes: releaseChanges.map((c) => ({
      title: c.title,
      source: c.source,
      files: c.files ?? [],
      labels: c.labels,
      kind: c.kind,
      scope: c.scope,
      breaking: c.breaking,
      customerSummary: c.customerSummary
    })),
    config
  };
  const analyzeInvocations = runReleasePluginHookSync(registry, "analyze", pluginContext);
  const planInvocations = runReleasePluginHookSync(registry, "plan", pluginContext);
  const pluginInvocations = [...analyzeInvocations, ...planInvocations];
  for (const inv of pluginInvocations) {
    if (inv.result.blocked) {
      readiness.passed = false;
      readiness.missingTasks.push(`Plugin ${inv.plugin} blocked release: ${inv.result.summary ?? "blocked"}`);
    }
  }
  if (!hasRelease) {
    return {
      hasRelease: false,
      previousVersion: input2.currentVersion,
      version,
      bump,
      channel,
      promotion,
      changes: input2.changes,
      releaseChanges,
      skippedChanges,
      readiness,
      outputs: [],
      customerNotes: "",
      internalSummary: "",
      migrationGuide: "",
      announcement: "",
      manifest: "",
      pluginInvocations,
      communicationQuality: []
    };
  }
  const date = input2.date ?? (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const changelogSection = renderChangelogSection(version, date, releaseChanges);
  const customerNotes = renderCustomerNotes(version, releaseChanges);
  const internalSummary = renderInternalSummary(version, releaseChanges);
  const migrationGuide = renderMigrationGuide(version, releaseChanges);
  const announcement = renderAnnouncement(version, releaseChanges);
  const communicationQuality = lintCommunicationArtifacts([
    { artifact: "customer-notes", content: customerNotes },
    { artifact: "announcement", content: announcement }
  ], config.communication?.customerQuality);
  if (communicationQualityBlocks(communicationQuality)) {
    readiness.passed = false;
    readiness.missingTasks.push("Customer communication quality checks found blocking issues; review the communication quality report.");
  }
  const basePlan = {
    hasRelease,
    previousVersion: input2.currentVersion,
    version,
    bump,
    channel,
    promotion,
    changes: input2.changes,
    releaseChanges,
    skippedChanges,
    readiness,
    customerNotes,
    internalSummary,
    migrationGuide,
    announcement,
    communicationQuality
  };
  const manifest = manifestFor(basePlan);
  const outputs = [
    { path: config.outputs.changelog, content: prependChangelog(input2.existingChangelog ?? "", changelogSection) },
    { path: config.outputs.customerNotes, content: customerNotes },
    { path: config.outputs.migrationGuide, content: migrationGuide },
    { path: config.outputs.internalSummary, content: internalSummary },
    { path: config.outputs.announcement, content: announcement },
    { path: config.outputs.manifest, content: manifest }
  ];
  return { ...basePlan, outputs, manifest, pluginInvocations };
}

// src/workspace-release.ts
function normalize2(path) {
  return path.replace(/\\/g, "/").replace(/^\.\//, "");
}
function outputPath(packageItem, relativePath, mode) {
  const clean = normalize2(relativePath);
  return mode === "independent" && packageItem.directory ? import_node_path3.posix.join(packageItem.directory, clean) : clean;
}
function packageNameMatches(packageItem, scope) {
  if (!scope) {
    return false;
  }
  const cleanScope = scope.trim().toLowerCase();
  return [packageItem.id, packageItem.name, (0, import_node_path3.basename)(packageItem.directory)].some((candidate) => candidate.toLowerCase() === cleanScope);
}
function ownsFile(file, directory) {
  return file === directory || file.startsWith(`${directory}/`);
}
function packageOwner(file, workspaceDirectories) {
  return [...workspaceDirectories].filter((directory) => ownsFile(file, directory)).sort((left, right) => right.length - left.length)[0];
}
function affectsPackage(change, packageItem, config, workspaceDirectories) {
  if (packageNameMatches(packageItem, change.scope)) {
    return true;
  }
  const files = (change.files ?? []).map(normalize2);
  if (files.length === 0) {
    return config.monorepo.unscopedChanges === "all";
  }
  return files.some((file) => {
    const owner = packageOwner(file, workspaceDirectories);
    return owner === (packageItem.directory || void 0) || !owner && config.monorepo.unscopedChanges === "all";
  });
}
function packageConfig(config, packageItem, mode) {
  const packageOutputs = {
    changelog: outputPath(packageItem, config.outputs.changelog, mode),
    customerNotes: outputPath(packageItem, config.outputs.customerNotes, mode),
    migrationGuide: outputPath(packageItem, config.outputs.migrationGuide, mode),
    internalSummary: outputPath(packageItem, config.outputs.internalSummary, mode),
    manifest: outputPath(packageItem, config.outputs.manifest, mode),
    announcement: outputPath(packageItem, config.outputs.announcement, mode)
  };
  return {
    ...config,
    outputs: packageOutputs,
    readiness: {
      ...config.readiness,
      requiredLabels: [...config.readiness.requiredLabels],
      requiredFiles: [...config.readiness.requiredFiles],
      commands: [...config.readiness.commands],
      tasks: [...config.readiness.tasks]
    }
  };
}
function buildPackagePlan(input2, packageItem, changes) {
  const config = packageConfig(input2.config, packageItem, input2.mode);
  return buildReleasePlan({
    currentVersion: packageItem.version,
    changes,
    config,
    existingChangelog: input2.files[config.outputs.changelog] ?? "",
    date: input2.date,
    readinessContext: input2.readinessContext,
    registry: input2.registry
  });
}
function dependencyReleaseTriggers(packageItem, releasedNames, config) {
  return packageItem.workspaceDependencies.flatMap((name) => {
    if (!releasedNames.has(name)) {
      return [];
    }
    const fields = (packageItem.workspaceDependencyTypes[name] ?? []).filter((field) => config.monorepo.dependencyPolicy[field] !== "none");
    const bump = highestBump(fields.map((field) => config.monorepo.dependencyPolicy[field]));
    return bump === "none" ? [] : [{ name, fields, bump }];
  });
}
function workspaceDependencyChange(packageItem, triggers) {
  const dependencies = triggers.map(({ name, fields }) => `${name} (${fields.join(", ")})`).join(", ");
  return {
    title: `chore(${packageItem.name}): refresh workspace dependencies`,
    description: `Refresh workspace dependency metadata after ${dependencies} release.`,
    source: "commit",
    labels: ["ship:internal"],
    kind: "internal",
    scope: packageItem.name,
    breaking: false,
    skipped: false,
    forcedBump: highestBump(triggers.map((trigger) => trigger.bump)),
    dependencyUpdate: true,
    customerSummary: `Refresh ${packageItem.name} for the ${dependencies} release.`,
    internalSummary: `Refresh ${packageItem.name} after ${dependencies} released.`,
    readiness: []
  };
}
function packageExplanation(packageRelease, releasedNames, config, mode, releasedPackageCount) {
  const directChanges = [...new Set(packageRelease.plan.releaseChanges.filter((change) => !change.dependencyUpdate).map((change) => change.title))];
  const dependencyTriggers = mode === "independent" ? dependencyReleaseTriggers(packageRelease.package, releasedNames, config) : [];
  const dependencies = [...new Set(dependencyTriggers.map((trigger) => trigger.name))];
  const dependencyTypes = Object.fromEntries(dependencyTriggers.map((trigger) => [trigger.name, trigger.fields]));
  const reasons = [];
  if (directChanges.length > 0) {
    reasons.push("direct-change");
  }
  if (dependencies.length > 0) {
    reasons.push("dependency-update");
  }
  if (mode === "fixed" && releasedPackageCount > 1) {
    reasons.push("fixed-workspace");
  }
  return { reasons, directChanges, dependencies, dependencyTypes };
}
function mergeReadiness(reports) {
  return {
    passed: reports.every((report) => report.passed),
    missingLabels: [...new Set(reports.flatMap((report) => report.missingLabels))],
    missingFiles: [...new Set(reports.flatMap((report) => report.missingFiles))],
    failedCommands: [...new Set(reports.flatMap((report) => report.failedCommands))],
    missingTasks: [...new Set(reports.flatMap((report) => report.missingTasks))],
    requestedTasks: [...new Set(reports.flatMap((report) => report.requestedTasks))]
  };
}
function objectValue2(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function dependencyRangeError(range, version, context) {
  const location = context ? ` for ${context}` : "";
  return new Error(`Cannot safely update internal dependency range "${range}"${location} to ${version}; only exact, ^, ~, workspace:^, workspace:~, and wildcard workspace ranges are supported. Update the range manually or use a supported form.`);
}
function updateDependencyRange(range, version, context) {
  const leadingWhitespace = range.match(/^\s*/)?.[0] ?? "";
  const trailingWhitespace = range.match(/\s*$/)?.[0] ?? "";
  const trimmedRange = range.slice(leadingWhitespace.length, range.length - trailingWhitespace.length);
  const protocol = trimmedRange.startsWith("workspace:") ? "workspace:" : "";
  const value = protocol ? trimmedRange.slice(protocol.length) : trimmedRange;
  if (value === "*" || value === "^" || value === "~" || value.startsWith("link:") || value.startsWith("file:")) {
    return range;
  }
  const match = /^(\^|~)?([^\s]+)$/.exec(value);
  const currentVersion = match?.[2];
  if (!match || !currentVersion || !(0, import_semver4.valid)(currentVersion) || !(0, import_semver4.valid)(version)) {
    throw dependencyRangeError(range, version, context);
  }
  return `${leadingWhitespace}${protocol}${match[1] ?? ""}${version}${trailingWhitespace}`;
}
function updateInternalDependencyRanges(files, packages, versions) {
  const byName = new Map(packages.filter((item) => item.ecosystem === "node").map((item) => [item.name, item]));
  const changes = [];
  for (const packageItem of packages.filter((item) => item.ecosystem === "node")) {
    const content = files[packageItem.manifestPath];
    if (content === void 0) {
      continue;
    }
    let manifest;
    try {
      const parsed = JSON.parse(content);
      const object = objectValue2(parsed);
      if (!object) {
        continue;
      }
      manifest = object;
    } catch {
      continue;
    }
    let changed = false;
    for (const field of ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"]) {
      const dependencies = objectValue2(manifest[field]);
      if (!dependencies) {
        continue;
      }
      for (const [name, range] of Object.entries(dependencies)) {
        const dependency = byName.get(name);
        const version = dependency ? versions.get(dependency.manifestPath) : void 0;
        if (!version || typeof range !== "string") {
          continue;
        }
        const updated = updateDependencyRange(range, version, `${name} in ${packageItem.manifestPath}`);
        if (updated !== range) {
          dependencies[name] = updated;
          changed = true;
        }
      }
    }
    if (changed) {
      changes.push({ path: packageItem.manifestPath, content: `${JSON.stringify(manifest, null, 2)}
` });
    }
  }
  return changes;
}
function updatePnpmLock(content, packages, versions) {
  let parsed;
  try {
    parsed = (0, import_yaml5.parse)(content);
  } catch {
    return null;
  }
  const lock = objectValue2(parsed);
  const importers = objectValue2(lock?.importers);
  if (!lock || !importers) {
    return null;
  }
  const byName = new Map(packages.filter((item) => item.ecosystem === "node").map((item) => [item.name, item]));
  const byDirectory = new Map(packages.filter((item) => item.ecosystem === "node").map((item) => [item.directory || ".", item]));
  let changed = false;
  for (const [directory, importerValue] of Object.entries(importers)) {
    const importer = objectValue2(importerValue);
    if (!importer) {
      continue;
    }
    const packageItem = byDirectory.get(directory);
    if (packageItem) {
      const version = versions.get(packageItem.manifestPath);
      if (version && typeof importer.version === "string") {
        const updated = updateDependencyRange(importer.version, version, `${directory} importer version in pnpm-lock.yaml`);
        if (updated !== importer.version) {
          importer.version = updated;
          changed = true;
        }
      }
    }
    for (const field of ["specifiers", "dependencies", "devDependencies", "optionalDependencies", "peerDependencies"]) {
      const dependencies = objectValue2(importer[field]);
      if (!dependencies) {
        continue;
      }
      for (const [name, value] of Object.entries(dependencies)) {
        const dependency = byName.get(name);
        const version = dependency ? versions.get(dependency.manifestPath) : void 0;
        if (!version) {
          continue;
        }
        if (typeof value === "string") {
          const updated = updateDependencyRange(value, version, `${name} in pnpm-lock.yaml`);
          if (updated !== value) {
            dependencies[name] = updated;
            changed = true;
          }
          continue;
        }
        const dependencyRecord = objectValue2(value);
        if (!dependencyRecord) {
          continue;
        }
        for (const key of ["specifier", "version"]) {
          const current = dependencyRecord[key];
          if (typeof current !== "string") {
            continue;
          }
          const updated = updateDependencyRange(current, version, `${name} in pnpm-lock.yaml`);
          if (updated !== current) {
            dependencyRecord[key] = updated;
            changed = true;
          }
        }
      }
    }
  }
  return changed ? (0, import_yaml5.stringify)(lock) : null;
}
function updateNodeLocks(files, packages, versions) {
  const changes = [];
  const lockPaths = /* @__PURE__ */ new Set(["package-lock.json", "npm-shrinkwrap.json", "pnpm-lock.yaml"]);
  for (const packageItem of packages.filter((item) => item.ecosystem === "node" && item.directory)) {
    lockPaths.add(`${packageItem.directory}/package-lock.json`);
    lockPaths.add(`${packageItem.directory}/npm-shrinkwrap.json`);
  }
  for (const path of lockPaths) {
    const content = files[path];
    if (content === void 0) {
      continue;
    }
    if (path === "pnpm-lock.yaml") {
      const updated = updatePnpmLock(content, packages, versions);
      if (updated && updated !== content) {
        changes.push({ path, content: updated });
      }
      continue;
    }
    let lock;
    try {
      const value = JSON.parse(content);
      if (!value || typeof value !== "object" || Array.isArray(value)) {
        continue;
      }
      lock = value;
    } catch {
      continue;
    }
    const lockDirectory = path.includes("/") ? (0, import_node_path3.dirname)(path).replace(/\\/g, "/") : "";
    const root = packages.find((item) => item.directory === lockDirectory) ?? packages.find((item) => item.directory === "");
    if (root && versions.has(root.manifestPath)) {
      lock.version = versions.get(root.manifestPath);
    }
    const entries = lock.packages;
    if (entries && typeof entries === "object" && !Array.isArray(entries)) {
      const packageEntries = entries;
      const rootEntry = packageEntries[""];
      const rootVersion = root ? versions.get(root.manifestPath) : void 0;
      if (rootVersion && rootEntry && typeof rootEntry === "object" && !Array.isArray(rootEntry)) {
        rootEntry.version = rootVersion;
      }
      for (const packageItem of lockDirectory ? [] : packages) {
        const version = versions.get(packageItem.manifestPath);
        if (!version) {
          continue;
        }
        const keys = [packageItem.directory, packageItem.directory ? `node_modules/${packageItem.name}` : "", `node_modules/${packageItem.name}`];
        for (const key of keys) {
          const entry = packageEntries[key];
          if (entry && typeof entry === "object" && !Array.isArray(entry)) {
            entry.version = version;
          }
        }
      }
    }
    changes.push({ path, content: `${JSON.stringify(lock, null, 2)}
` });
  }
  return changes;
}
function packageForVersionFile(spec, packages) {
  const requested = spec.package?.trim().toLowerCase();
  if (!requested) {
    return void 0;
  }
  return packages.find((packageItem) => [packageItem.id, packageItem.name, packageItem.directory, packageItem.manifestPath].some((value) => value.toLowerCase() === requested));
}
function updateConfiguredVersionFiles(input2, packages, versions, hasRelease, versionChanges) {
  if (!hasRelease) {
    return;
  }
  const versionValues = [...new Set(versions.values())];
  for (const spec of input2.config.versionFiles) {
    const packageItem = packageForVersionFile(spec, packages);
    if (spec.package && !packageItem) {
      throw new Error(`Configured version file ${spec.path} references unknown package ${spec.package}. Use a package id, name, directory, or manifest path.`);
    }
    if (input2.mode === "independent" && !packageItem && versions.size > 1) {
      throw new Error(`Configured version file ${spec.path} must set package for an independent release with multiple versions.`);
    }
    const version = packageItem ? versions.get(packageItem.manifestPath) : versionValues[0];
    if (!version) {
      if (packageItem) {
        continue;
      }
      throw new Error(`No released package version is available for configured version file ${spec.path}.`);
    }
    const content = versionChanges.get(spec.path)?.content ?? input2.files[spec.path];
    if (content === void 0) {
      throw new Error(`Configured version file ${spec.path} was not found at the release commit.`);
    }
    const change = updateVersionFile(spec, content, version);
    versionChanges.set(change.path, change);
  }
}
function manifestContent(plan) {
  return `${JSON.stringify({
    schemaVersion: 2,
    mode: plan.mode,
    version: plan.version,
    channel: plan.channel,
    promotion: plan.promotion,
    generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    packages: plan.packages.map(({ package: packageItem, plan: packagePlan, explanation }) => ({
      id: packageItem.id,
      name: packageItem.name,
      directory: packageItem.directory,
      ecosystem: packageItem.ecosystem,
      previousVersion: packageItem.version,
      version: packagePlan.version,
      bump: packagePlan.bump,
      channel: packagePlan.channel,
      promotion: packagePlan.promotion,
      changelog: packagePlan.outputs.find((output) => output.path.toLowerCase().endsWith("changelog.md"))?.path,
      customerNotes: packagePlan.outputs.find((output) => output.path.toLowerCase().endsWith("release_notes.md") || output.path.toLowerCase().endsWith("release-notes.md"))?.path,
      private: packageItem.private,
      releaseable: packageItem.releaseable,
      dependencyUpdate: packagePlan.releaseChanges.some((change) => change.dependencyUpdate),
      reasons: explanation.reasons,
      directChanges: explanation.directChanges,
      dependencies: explanation.dependencies,
      dependencyTypes: explanation.dependencyTypes
    })),
    unchangedPackages: plan.unchangedPackages.map((packageItem) => ({
      id: packageItem.id,
      name: packageItem.name,
      directory: packageItem.directory,
      ecosystem: packageItem.ecosystem,
      version: packageItem.version,
      private: packageItem.private,
      releaseable: packageItem.releaseable
    })),
    readiness: plan.readiness,
    communicationQuality: plan.communicationQuality ?? []
  }, null, 2)}
`;
}
function buildWorkspaceReleasePlan(input2) {
  const releaseable = input2.packages.filter((packageItem) => packageItem.releaseable || input2.mode === "fixed" || input2.mode === "single");
  const skippedChanges = input2.changes.filter((change) => change.skipped);
  const plans = [];
  if (input2.mode === "fixed" || input2.mode === "single") {
    const packageItem = releaseable[0] ?? input2.packages[0];
    if (!packageItem) {
      throw new Error("SemVerge found no releaseable package.");
    }
    const packageConfig2 = {
      ...input2.config,
      outputs: { ...input2.config.outputs },
      readiness: { ...input2.config.readiness, requiredLabels: [...input2.config.readiness.requiredLabels], requiredFiles: [...input2.config.readiness.requiredFiles], commands: [...input2.config.readiness.commands], tasks: [...input2.config.readiness.tasks] }
    };
    const plan = buildReleasePlan({
      currentVersion: packageItem.version,
      changes: input2.changes,
      config: packageConfig2,
      existingChangelog: input2.files[input2.config.outputs.changelog] ?? "",
      date: input2.date,
      readinessContext: input2.readinessContext,
      registry: input2.registry
    });
    plans.push(...releaseable.map((releasePackage) => ({ package: releasePackage, plan })));
  } else {
    const packagePlans = /* @__PURE__ */ new Map();
    const workspaceDirectories = input2.packages.flatMap((packageItem) => packageItem.directory ? [packageItem.directory] : []);
    for (const packageItem of releaseable) {
      const packageChanges = input2.changes.filter((change) => affectsPackage(change, packageItem, input2.config, workspaceDirectories));
      const plan = buildPackagePlan(input2, packageItem, packageChanges);
      if (plan.hasRelease) {
        packagePlans.set(packageItem.id, { package: packageItem, plan });
      }
    }
    let addedDependencyRelease = true;
    while (addedDependencyRelease) {
      addedDependencyRelease = false;
      const releasedNames2 = new Set([...packagePlans.values()].flatMap(({ package: packageItem }) => [packageItem.id, packageItem.name]));
      for (const packageItem of releaseable) {
        const dependencyTriggers = dependencyReleaseTriggers(packageItem, releasedNames2, input2.config);
        if (dependencyTriggers.length === 0) {
          continue;
        }
        const packageChanges = input2.changes.filter((change) => affectsPackage(change, packageItem, input2.config, workspaceDirectories));
        const plan = buildPackagePlan(input2, packageItem, [...packageChanges, workspaceDependencyChange(packageItem, dependencyTriggers)]);
        if (plan.hasRelease) {
          if (!packagePlans.has(packageItem.id)) {
            addedDependencyRelease = true;
          }
          packagePlans.set(packageItem.id, { package: packageItem, plan });
        }
      }
    }
    for (const packageItem of releaseable) {
      const packagePlan = packagePlans.get(packageItem.id);
      if (packagePlan) {
        plans.push(packagePlan);
      }
    }
  }
  const releasedPlans = plans.filter((item) => item.plan.hasRelease);
  const releasedNames = new Set(releasedPlans.flatMap(({ package: packageItem }) => [packageItem.id, packageItem.name]));
  const packageReleases = plans.map((packageRelease) => ({
    ...packageRelease,
    explanation: packageExplanation(packageRelease, releasedNames, input2.config, input2.mode, releasedPlans.length)
  }));
  const unchangedPackages = input2.packages.filter((packageItem) => !releasedPlans.some((release) => release.package.manifestPath === packageItem.manifestPath));
  const hasRelease = releasedPlans.length > 0;
  const releaseChanges = input2.mode === "independent" ? [...new Map(packageReleases.flatMap((item) => item.plan.releaseChanges.map((change) => [change.title, change]))).values()] : input2.changes.filter((change) => !change.skipped);
  const readiness = mergeReadiness(packageReleases.length > 0 ? packageReleases.map((item) => item.plan.readiness) : [input2.readinessContext ? { passed: true, missingLabels: [], missingFiles: [], failedCommands: [], missingTasks: [], requestedTasks: [] } : { passed: true, missingLabels: [], missingFiles: [], failedCommands: [], missingTasks: [], requestedTasks: [] }]);
  const communicationQuality = [...new Map(packageReleases.flatMap(({ plan }) => plan.communicationQuality ?? []).map((report) => [`${report.artifact}:${report.mode}:${JSON.stringify(report.findings)}`, report])).values()];
  const version = input2.mode === "independent" ? releasedPlans.map((item) => `${item.package.name}@${item.plan.version}`).join(", ") : plans[0]?.plan.version ?? input2.packages[0]?.version ?? "0.0.0";
  const channel = input2.mode === "independent" ? [...new Set(packageReleases.map((item) => item.plan.channel))].join(", ") || "stable" : plans[0]?.plan.channel ?? "stable";
  const promotion = packageReleases.some((item) => item.plan.promotion);
  const versionChangeMap = /* @__PURE__ */ new Map();
  const versionMap = /* @__PURE__ */ new Map();
  for (const item of packageReleases) {
    const nextVersion = item.plan.version;
    versionMap.set(item.package.manifestPath, nextVersion);
    const manifest2 = input2.files[item.package.manifestPath];
    if (manifest2 !== void 0) {
      const change = updateTargetVersion(targetFromDescriptor(item.package), manifest2, nextVersion);
      versionChangeMap.set(change.path, change);
    }
  }
  if (input2.mode === "fixed" || input2.mode === "single") {
    const fixedPlan = packageReleases[0];
    if (fixedPlan?.plan.hasRelease) {
      for (const packageItem of input2.packages) {
        if (packageItem.manifestPath === fixedPlan.package.manifestPath) {
          continue;
        }
        const manifest2 = input2.files[packageItem.manifestPath];
        if (manifest2 !== void 0) {
          versionMap.set(packageItem.manifestPath, fixedPlan.plan.version);
          const change = updateTargetVersion(targetFromDescriptor(packageItem), manifest2, fixedPlan.plan.version);
          versionChangeMap.set(change.path, change);
        }
      }
    }
  }
  const dependencyFiles = { ...input2.files };
  for (const [path, change] of versionChangeMap) {
    dependencyFiles[path] = change.content;
  }
  for (const change of updateInternalDependencyRanges(dependencyFiles, input2.packages, versionMap)) {
    versionChangeMap.set(change.path, change);
  }
  for (const change of updateNodeLocks(input2.files, input2.packages, versionMap)) {
    versionChangeMap.set(change.path, change);
  }
  updateConfiguredVersionFiles(input2, input2.packages, versionMap, hasRelease, versionChangeMap);
  const versionChanges = [...versionChangeMap.values()];
  const outputMap = /* @__PURE__ */ new Map();
  for (const item of packageReleases) {
    for (const output of item.plan.outputs) {
      if (output.path !== (input2.mode === "independent" ? outputPath(item.package, input2.config.outputs.manifest, input2.mode) : input2.config.outputs.manifest)) {
        outputMap.set(output.path, output.content);
      }
    }
  }
  const provisional = {
    mode: input2.mode,
    hasRelease,
    version,
    channel,
    promotion,
    packages: packageReleases,
    changes: input2.changes,
    releaseChanges,
    skippedChanges,
    readiness,
    outputs: [...outputMap].map(([path, content]) => ({ path, content })),
    versionChanges,
    unchangedPackages,
    manifest: "",
    communicationQuality
  };
  const manifest = manifestContent(provisional);
  provisional.manifest = manifest;
  if (hasRelease) {
    provisional.outputs.push({ path: input2.config.outputs.manifest, content: manifest });
  } else {
    provisional.outputs = [];
    provisional.versionChanges = [];
  }
  return provisional;
}

// src/interface-diff.ts
var BUMP_FOR = { breaking: "major", feature: "minor", note: "patch" };
function isRecord2(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
function properties(schema) {
  const value = schema?.properties;
  if (!isRecord2(value)) return {};
  const result = {};
  for (const [key, item] of Object.entries(value)) {
    if (isRecord2(item)) result[key] = item;
  }
  return result;
}
function requiredSet(schema) {
  const value = schema?.required;
  return new Set(Array.isArray(value) ? value.filter((item) => typeof item === "string") : []);
}
function typeSet(schema) {
  if (!schema) return void 0;
  const types = /* @__PURE__ */ new Set();
  const add = (value) => {
    if (typeof value === "string") types.add(value);
    else if (Array.isArray(value)) value.forEach((item) => typeof item === "string" && types.add(item));
  };
  add(schema.type);
  for (const key of ["anyOf", "oneOf"]) {
    const options = schema[key];
    if (Array.isArray(options)) {
      for (const option of options) {
        if (!isRecord2(option)) continue;
        const nested = typeSet(option);
        if (!nested) return void 0;
        nested.forEach((type) => types.add(type));
      }
    }
  }
  return types.size > 0 ? types : void 0;
}
function covers(wide, narrow) {
  for (const type of narrow) {
    if (wide.has(type)) continue;
    if (type === "integer" && wide.has("number")) continue;
    return false;
  }
  return true;
}
function describeTypes(types) {
  return [...types].sort().join(" or ");
}
function enumValues(schema) {
  const value = schema?.enum;
  return Array.isArray(value) ? value : void 0;
}
function show(value) {
  return typeof value === "string" ? `"${value}"` : JSON.stringify(value);
}
function sameWords(left, right) {
  const clean = (value) => (value ?? "").replace(/\s+/g, " ").trim();
  return clean(left) === clean(right);
}
function tokens(name) {
  return new Set(name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map((token) => token.length > 3 && token.endsWith("s") ? token.slice(0, -1) : token));
}
function overlap(left, right) {
  if (left.size === 0 && right.size === 0) return 0;
  let shared = 0;
  for (const item of left) if (right.has(item)) shared++;
  return shared / (/* @__PURE__ */ new Set([...left, ...right])).size;
}
function likelyRename(name, candidates, related) {
  let best;
  const own = tokens(name);
  for (const candidate of candidates) {
    const nameScore = overlap(own, tokens(candidate));
    const score = related ? nameScore * 0.5 + related(candidate) * 0.5 : nameScore;
    if (!best || score > best.score) best = { name: candidate, score };
  }
  return best && best.score >= 0.34 ? best.name : void 0;
}
function deref(schema, root) {
  let current = schema;
  for (let hops = 0; current && root && typeof current.$ref === "string" && hops < 8; hops++) {
    const ref = current.$ref;
    if (!ref.startsWith("#/")) return current;
    let target = root;
    for (const part of ref.slice(2).split("/")) {
      const key = part.replace(/~1/g, "/").replace(/~0/g, "~");
      target = isRecord2(target) ? target[key] : void 0;
    }
    if (!isRecord2(target)) return current;
    const { $ref: _ref, ...siblings } = current;
    current = { ...target, ...siblings };
  }
  return current;
}
function push(context, change) {
  context.changes.push({ kind: context.kind, subject: context.subject, ...change });
}
function fieldLabel(direction, path) {
  return direction === "input" ? `Input "${path}"` : `Result field "${path}"`;
}
function join2(base, key) {
  return base ? `${base}.${key}` : key;
}
function compareSchema(context, rawBefore, rawAfter, direction, base, depth) {
  const before = deref(rawBefore, context.roots?.before);
  const after = deref(rawAfter, context.roots?.after);
  if (depth > 8 || !before || !after) return;
  const label = base ? fieldLabel(direction, base) : direction === "input" ? "The input" : "The result";
  const beforeTypes = typeSet(before);
  const afterTypes = typeSet(after);
  if (beforeTypes && afterTypes && describeTypes(beforeTypes) !== describeTypes(afterTypes)) {
    const widened = covers(afterTypes, beforeTypes);
    const narrowed = covers(beforeTypes, afterTypes);
    if (direction === "input") {
      push(context, widened ? { severity: "feature", code: "input-type-widened", path: base, what: `${label} now also accepts ${describeTypes(afterTypes)} (was ${describeTypes(beforeTypes)}).`, impact: "Existing calls keep working." } : { severity: "breaking", code: "input-type-changed", path: base, what: `${label} changed from ${describeTypes(beforeTypes)} to ${describeTypes(afterTypes)}.`, impact: "Calls that send the old kind of value will be rejected or misread." });
    } else {
      push(context, narrowed ? { severity: "note", code: "output-type-narrowed", path: base, what: `${label} now only returns ${describeTypes(afterTypes)} (was ${describeTypes(beforeTypes)}).`, impact: "Code reading this value keeps working." } : { severity: "breaking", code: "output-type-changed", path: base, what: `${label} changed from ${describeTypes(beforeTypes)} to ${describeTypes(afterTypes)}.`, impact: "Agents and code that read this value may misread it." });
    }
  }
  const beforeEnum = enumValues(before);
  const afterEnum = enumValues(after);
  if (beforeEnum && afterEnum) {
    const removed = beforeEnum.filter((value) => !afterEnum.some((item) => JSON.stringify(item) === JSON.stringify(value)));
    const added = afterEnum.filter((value) => !beforeEnum.some((item) => JSON.stringify(item) === JSON.stringify(value)));
    if (removed.length > 0) {
      push(context, direction === "input" ? { severity: "breaking", code: "input-choice-removed", path: base, what: `${label} no longer accepts ${removed.map(show).join(", ")}.`, impact: "Calls that send those values will be rejected." } : { severity: "note", code: "output-choice-removed", path: base, what: `${label} no longer returns ${removed.map(show).join(", ")}.`, impact: "Code that handled those values keeps working." });
    }
    if (added.length > 0) {
      push(context, direction === "input" ? { severity: "feature", code: "input-choice-added", path: base, what: `${label} now also accepts ${added.map(show).join(", ")}.`, impact: "Existing calls keep working." } : { severity: "breaking", code: "output-choice-added", path: base, what: `${label} can now return ${added.map(show).join(", ")}.`, impact: "Code that only expects the old values may not handle the new ones." });
    }
  } else if (beforeEnum && !afterEnum && direction === "output") {
    push(context, { severity: "breaking", code: "output-choices-opened", path: base, what: `${label} is no longer limited to a fixed list of values.`, impact: "Code that only expects the old values may not handle new ones." });
  } else if (!beforeEnum && afterEnum && direction === "input") {
    push(context, { severity: "breaking", code: "input-choices-restricted", path: base, what: `${label} now only accepts ${afterEnum.map(show).join(", ")}.`, impact: "Calls that send any other value will be rejected." });
  }
  if (direction === "input" && before.default !== void 0 && JSON.stringify(before.default) !== JSON.stringify(after.default)) {
    push(context, { severity: "note", code: "input-default-changed", path: base, what: `${label} default changed from ${show(before.default)} to ${after.default === void 0 ? "no default" : show(after.default)}.`, impact: "Calls that leave this out will behave differently." });
  }
  if (base && !sameWords(before.description, after.description)) {
    push(context, { severity: "note", code: `${direction}-description-changed`, path: base, what: `${label} has a new description.`, impact: "Models read descriptions to decide what to send, so this can change their calls." });
  }
  const beforeProps = properties(before);
  const afterProps = properties(after);
  const beforeRequired = requiredSet(before);
  const afterRequired = requiredSet(after);
  const removedKeys = Object.keys(beforeProps).filter((key) => !(key in afterProps));
  const addedKeys = Object.keys(afterProps).filter((key) => !(key in beforeProps));
  for (const key of removedKeys) {
    const path = join2(base, key);
    const rename = likelyRename(key, addedKeys);
    const hint = rename ? `It looks like it was renamed to "${join2(base, rename)}".` : void 0;
    if (direction === "input") {
      push(context, {
        severity: "breaking",
        code: "input-removed",
        path,
        what: `${fieldLabel("input", path)} was removed.`,
        impact: beforeRequired.has(key) ? "Every call written for the old version sends it, so those calls will be rejected or the value will be ignored." : "Calls that send it will be rejected, or the value will be silently ignored.",
        ...hint ? { hint } : {}
      });
    } else {
      push(context, { severity: "breaking", code: "output-removed", path, what: `${fieldLabel("output", path)} was removed.`, impact: "Agents and code that read it will get nothing.", ...hint ? { hint } : {} });
    }
  }
  for (const key of addedKeys) {
    const path = join2(base, key);
    if (direction === "input") {
      push(context, afterRequired.has(key) ? { severity: "breaking", code: "input-required-added", path, what: `New required input "${path}".`, impact: "Calls written for the old version don't send it, so they will be rejected." } : { severity: "feature", code: "input-optional-added", path, what: `New optional input "${path}".`, impact: "Existing calls keep working." });
    } else {
      push(context, { severity: "feature", code: "output-added", path, what: `New result field "${path}".`, impact: "Existing readers keep working." });
    }
  }
  for (const key of Object.keys(beforeProps).filter((item) => item in afterProps)) {
    const path = join2(base, key);
    const wasRequired = beforeRequired.has(key);
    const isRequired = afterRequired.has(key);
    if (direction === "input" && !wasRequired && isRequired) {
      push(context, { severity: "breaking", code: "input-now-required", path, what: `${fieldLabel("input", path)} is now required.`, impact: "Calls that leave it out will be rejected." });
    } else if (direction === "input" && wasRequired && !isRequired) {
      push(context, { severity: "feature", code: "input-now-optional", path, what: `${fieldLabel("input", path)} is now optional.`, impact: "Existing calls keep working." });
    } else if (direction === "output" && wasRequired && !isRequired) {
      push(context, { severity: "breaking", code: "output-now-optional", path, what: `${fieldLabel("output", path)} may now be missing.`, impact: "Agents and code that expect it will sometimes get nothing." });
    }
    compareSchema(context, beforeProps[key], afterProps[key], direction, path, depth + 1);
  }
  if (isRecord2(before.items) && isRecord2(after.items)) {
    compareSchema(context, before.items, after.items, direction, `${base || (direction === "input" ? "input" : "result")}[]`, depth + 1);
  }
  if (direction === "input" && before.additionalProperties !== false && after.additionalProperties === false && base === "") {
    push(context, { severity: "note", code: "input-closed", path: base, what: "The tool now rejects inputs it does not recognize.", impact: "Calls that send extra fields will be rejected instead of having them ignored." });
  }
}
function annotation(tool, key) {
  return tool.annotations?.[key];
}
function compareTool(changes, before, after) {
  const inputBefore = before.inputSchema ?? { type: "object" };
  const inputAfter = after.inputSchema ?? { type: "object" };
  const context = { changes, kind: "tool", subject: before.name, roots: { before: inputBefore, after: inputAfter } };
  compareSchema(context, inputBefore, inputAfter, "input", "", 0);
  if (before.outputSchema && !after.outputSchema) {
    push(context, { severity: "breaking", code: "output-schema-removed", what: "The tool no longer promises a structured result.", impact: "Agents and code that read its structured result may get nothing." });
  } else if (!before.outputSchema && after.outputSchema) {
    push(context, { severity: "feature", code: "output-schema-added", what: "The tool now returns a structured result.", impact: "Existing readers keep working." });
  } else if (before.outputSchema && after.outputSchema) {
    compareSchema({ ...context, roots: { before: before.outputSchema, after: after.outputSchema } }, before.outputSchema, after.outputSchema, "output", "", 0);
  }
  if (!sameWords(before.description, after.description)) {
    push(context, { severity: "note", code: "tool-description-changed", what: "The tool has a new description.", impact: "Models choose tools by reading descriptions, so this can change when and how agents use it." });
  }
  if (!sameWords(before.title, after.title)) {
    push(context, { severity: "note", code: "tool-title-changed", what: `The display title changed from ${before.title ? `"${before.title}"` : "none"} to ${after.title ? `"${after.title}"` : "none"}.`, impact: "People see a different name in their app." });
  }
  if (annotation(before, "readOnlyHint") === true && annotation(after, "readOnlyHint") !== true) {
    push(context, { severity: "breaking", code: "tool-no-longer-read-only", what: "The tool is no longer marked read-only.", impact: "It may now change data. Apps and people who allowed it to run automatically should approve it again." });
  }
  if (annotation(before, "destructiveHint") === false && annotation(after, "destructiveHint") !== false) {
    push(context, { severity: "breaking", code: "tool-may-destroy", what: "The tool is no longer marked as safe from deleting or overwriting data.", impact: "Apps and people who allowed it to run automatically should approve it again." });
  }
  if (annotation(before, "openWorldHint") === false && annotation(after, "openWorldHint") === true) {
    push(context, { severity: "note", code: "tool-reaches-outside", what: "The tool now reaches outside services.", impact: "Review whether that fits where agents use it." });
  }
}
function compareArguments(context, before = [], after = []) {
  const old = new Map(before.map((item) => [item.name, item]));
  const next = new Map(after.map((item) => [item.name, item]));
  const added = [...next.keys()].filter((name) => !old.has(name));
  for (const [name, argument] of old) {
    const current = next.get(name);
    if (!current) {
      const rename = likelyRename(name, added);
      push(context, { severity: "breaking", code: "prompt-argument-removed", path: name, what: `Argument "${name}" was removed.`, impact: "Apps that fill it in will fail or have it ignored.", ...rename ? { hint: `It looks like it was renamed to "${rename}".` } : {} });
    } else if (!argument.required && current.required) {
      push(context, { severity: "breaking", code: "prompt-argument-now-required", path: name, what: `Argument "${name}" is now required.`, impact: "Apps that leave it out will fail." });
    } else if (argument.required && !current.required) {
      push(context, { severity: "feature", code: "prompt-argument-now-optional", path: name, what: `Argument "${name}" is now optional.`, impact: "Existing use keeps working." });
    }
  }
  for (const name of added) {
    push(context, next.get(name)?.required ? { severity: "breaking", code: "prompt-argument-required-added", path: name, what: `New required argument "${name}".`, impact: "Apps that don't fill it in will fail." } : { severity: "feature", code: "prompt-argument-added", path: name, what: `New optional argument "${name}".`, impact: "Existing use keeps working." });
  }
}
function comparePrompt(changes, before, after) {
  const context = { changes, kind: "prompt", subject: before.name };
  compareArguments(context, before.arguments, after.arguments);
  if (!sameWords(before.description, after.description)) {
    push(context, { severity: "note", code: "prompt-description-changed", what: "The prompt has a new description.", impact: "People and agents picking prompts by description may choose differently." });
  }
}
function compareResourceLike(changes, kind, before, after, subject) {
  const context = { changes, kind, subject };
  if ((before.mimeType ?? "") !== (after.mimeType ?? "")) {
    push(context, { severity: "breaking", code: `${kind === "resource" ? "resource" : "template"}-type-changed`, what: `The content type changed from ${before.mimeType ?? "unspecified"} to ${after.mimeType ?? "unspecified"}.`, impact: "Agents and apps that read it may not understand the new format." });
  }
  if (!sameWords(before.description, after.description) || !sameWords(before.name, after.name) || !sameWords(before.title, after.title)) {
    push(context, { severity: "note", code: `${kind === "resource" ? "resource" : "template"}-wording-changed`, what: "The name or description changed.", impact: "Agents choosing what to read by description may choose differently." });
  }
}
function schemaKeys(tool) {
  return new Set(Object.keys(properties(tool?.inputSchema)));
}
function diffInterfaces(before, after) {
  const changes = [];
  const oldTools = new Map(before.tools.map((tool) => [tool.name, tool]));
  const newTools = new Map(after.tools.map((tool) => [tool.name, tool]));
  const addedTools = [...newTools.keys()].filter((name) => !oldTools.has(name));
  const removedToolCount = [...oldTools.keys()].filter((name) => !newTools.has(name)).length;
  for (const [name, tool] of oldTools) {
    const current = newTools.get(name);
    if (current) {
      compareTool(changes, tool, current);
      continue;
    }
    const oldKeys = schemaKeys(tool);
    const rename = likelyRename(name, addedTools, (candidate) => overlap(oldKeys, schemaKeys(newTools.get(candidate))));
    const onlyCandidate = !rename && removedToolCount === 1 && addedTools.length === 1 ? addedTools[0] : void 0;
    const hint = rename ? `It looks like it was renamed to "${rename}".` : onlyCandidate ? `It may have been replaced by "${onlyCandidate}".` : void 0;
    changes.push({
      severity: "breaking",
      kind: "tool",
      subject: name,
      code: "tool-removed",
      what: "The tool was removed.",
      impact: 'Agents, saved prompts and scripts that call it will get "tool not found".',
      ...hint ? { hint } : {}
    });
  }
  for (const name of addedTools) {
    changes.push({ severity: "feature", kind: "tool", subject: name, code: "tool-added", what: "New tool.", impact: "Agents can start using it. Nothing existing changes." });
  }
  const oldPrompts = new Map(before.prompts.map((prompt) => [prompt.name, prompt]));
  const newPrompts = new Map(after.prompts.map((prompt) => [prompt.name, prompt]));
  const addedPrompts = [...newPrompts.keys()].filter((name) => !oldPrompts.has(name));
  for (const [name, prompt] of oldPrompts) {
    const current = newPrompts.get(name);
    if (current) {
      comparePrompt(changes, prompt, current);
      continue;
    }
    const rename = likelyRename(name, addedPrompts);
    changes.push({ severity: "breaking", kind: "prompt", subject: name, code: "prompt-removed", what: "The prompt was removed.", impact: "Apps and people who use it will find it gone.", ...rename ? { hint: `It looks like it was renamed to "${rename}".` } : {} });
  }
  for (const name of addedPrompts) {
    changes.push({ severity: "feature", kind: "prompt", subject: name, code: "prompt-added", what: "New prompt.", impact: "Nothing existing changes." });
  }
  const oldResources = new Map(before.resources.map((item) => [item.uri, item]));
  const newResources = new Map(after.resources.map((item) => [item.uri, item]));
  for (const [uri, resource] of oldResources) {
    const current = newResources.get(uri);
    if (current) compareResourceLike(changes, "resource", resource, current, uri);
    else changes.push({ severity: "breaking", kind: "resource", subject: uri, code: "resource-removed", what: "The resource was removed.", impact: 'Agents that read it will get "not found".' });
  }
  for (const uri of newResources.keys()) {
    if (!oldResources.has(uri)) changes.push({ severity: "feature", kind: "resource", subject: uri, code: "resource-added", what: "New resource.", impact: "Nothing existing changes." });
  }
  const oldTemplates = new Map(before.resourceTemplates.map((item) => [item.uriTemplate, item]));
  const newTemplates = new Map(after.resourceTemplates.map((item) => [item.uriTemplate, item]));
  for (const [uri, template] of oldTemplates) {
    const current = newTemplates.get(uri);
    if (current) compareResourceLike(changes, "resource template", template, current, uri);
    else changes.push({ severity: "breaking", kind: "resource template", subject: uri, code: "template-removed", what: "The resource address pattern was removed.", impact: 'Agents that build addresses with it will get "not found".' });
  }
  for (const uri of newTemplates.keys()) {
    if (!oldTemplates.has(uri)) changes.push({ severity: "feature", kind: "resource template", subject: uri, code: "template-added", what: "New resource address pattern.", impact: "Nothing existing changes." });
  }
  if (!sameWords(before.instructions, after.instructions)) {
    changes.push({ severity: "note", kind: "server", subject: after.server?.name ?? before.server?.name ?? "server", code: "instructions-changed", what: "The server's instructions to agents changed.", impact: "Agents follow these instructions, so their behavior with this server can change." });
  }
  const rank = { breaking: 0, feature: 1, note: 2 };
  changes.sort((a, b) => rank[a.severity] - rank[b.severity] || a.kind.localeCompare(b.kind) || a.subject.localeCompare(b.subject) || (a.path ?? "").localeCompare(b.path ?? ""));
  const counts = { breaking: 0, feature: 0, note: 0 };
  for (const change of changes) counts[change.severity]++;
  return { changes, counts, requiredBump: highestBump(changes.map((change) => BUMP_FOR[change.severity])) };
}

// src/interface-report.ts
function subjectLabel(change) {
  switch (change.kind) {
    case "tool":
      return `Tool "${change.subject}"`;
    case "prompt":
      return `Prompt "${change.subject}"`;
    case "resource":
      return `Resource ${change.subject}`;
    case "resource template":
      return `Resource pattern ${change.subject}`;
    default:
      return "Server";
  }
}
function changeSentence(change) {
  return [`${subjectLabel(change)}: ${change.what}`, change.impact, change.hint].filter(Boolean).join(" ");
}

// src/interface-release.ts
function plural(count, word) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}
function summary(diff, since) {
  if (diff.counts.breaking > 0) {
    return `${plural(diff.counts.breaking, "change")} to what agents see will break agents, saved prompts and scripts built for ${since}.`;
  }
  if (diff.counts.feature > 0) {
    return `Agents can use ${plural(diff.counts.feature, "new thing")}. Everything that worked with ${since} keeps working.`;
  }
  return `The wording agents read changed in ${plural(diff.counts.note, "place")}. Models choose tools by this wording, so check that agents still behave as expected.`;
}
function kindFor(diff) {
  if (diff.counts.breaking > 0) return "breaking";
  if (diff.counts.feature > 0) return "feature";
  return "other";
}
function interfaceReleaseChange(input2) {
  if (!input2.before || !input2.after) return void 0;
  const diff = diffInterfaces(input2.before, input2.after);
  if (diff.changes.length === 0 || diff.requiredBump === "none") return void 0;
  const outcome = summary(diff, input2.since);
  const breaking = diff.changes.filter((change) => change.severity === "breaking");
  const items = diff.changes.map((change) => `- ${changeSentence(change)}`).join("\n");
  return {
    title: `Agent interface changes since ${input2.since}`,
    description: outcome,
    source: "commit",
    labels: [],
    files: [input2.file],
    kind: kindFor(diff),
    breaking: breaking.length > 0,
    skipped: false,
    forcedBump: diff.requiredBump,
    customerSummary: outcome,
    customerCommunication: {
      headline: `Changes for agents since ${input2.since}`,
      outcome,
      detail: items,
      impact: breaking.length > 0 ? "changed" : diff.counts.feature > 0 ? "new" : "improved"
    },
    // One list item per break (the renderer adds the first "- "), so "Action required" and the
    // migration guide list exactly what to fix.
    ...breaking.length > 0 ? { migration: breaking.map((change) => changeSentence(change)).join("\n- ") } : {},
    readiness: []
  };
}
async function interfaceReleaseChangeSince(options) {
  if (!options.previousRef) return void 0;
  const file = options.config.file.replace(/\\/g, "/").replace(/^\.\//, "");
  const [beforeContent, afterContent] = await Promise.all([options.read(file, options.previousRef), options.read(file, options.currentRef)]);
  if (beforeContent === null || afterContent === null) return void 0;
  let before;
  try {
    before = parseInterfaceDocument(beforeContent, `${file} at ${options.previousRef}`, options.config.ignore);
  } catch (error2) {
    options.warn?.(`Skipped the agent interface comparison: ${error2 instanceof Error ? error2.message : String(error2)}`);
    return void 0;
  }
  return interfaceReleaseChange({
    before,
    after: parseInterfaceDocument(afterContent, file, options.config.ignore),
    file,
    since: options.previousRef
  });
}

// src/health.ts
function versionFromReleaseTag(tag, tagPrefix) {
  const direct = tag.startsWith(tagPrefix) ? tag.slice(tagPrefix.length) : tag;
  if (parseVersion(direct)) {
    return direct;
  }
  const suffix = /@(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/.exec(tag)?.[1];
  return suffix && parseVersion(suffix) ? suffix : void 0;
}
function workflowCheck(config, observation) {
  return config.workflows.map((expected) => {
    const matches = observation.workflows.filter((run2) => run2.name.toLowerCase() === expected.name.toLowerCase());
    const workflowName = `${expected.purpose} workflow: ${expected.name}`;
    if (matches.length === 0) {
      return { name: workflowName, status: "warn", detail: "No workflow run was found yet; rerun post-release verification after it completes." };
    }
    const latest = matches[0];
    if (latest?.conclusion === "success") {
      return { name: workflowName, status: "pass", detail: "Workflow completed successfully." };
    }
    if (latest?.status !== "completed") {
      return { name: workflowName, status: "warn", detail: `Workflow is ${latest?.status ?? "pending"}.` };
    }
    return { name: workflowName, status: expected.required ? "fail" : "warn", detail: `Workflow concluded ${latest?.conclusion ?? "without a conclusion"}.` };
  });
}
function evaluatePostReleaseVerification(config, observation) {
  if (!config.enabled) {
    return { schemaVersion: 1, status: "disabled", tag: observation.tag, checks: [], generatedAt: (/* @__PURE__ */ new Date()).toISOString() };
  }
  const checks = [];
  for (const expected of config.expectedArtifacts) {
    checks.push({
      name: `artifact: ${expected}`,
      status: observation.assets.includes(expected) ? "pass" : "fail",
      detail: observation.assets.includes(expected) ? "Expected release asset is attached." : "Expected release asset is missing."
    });
  }
  for (const link of observation.links) {
    checks.push({
      name: `documentation link: ${link.url}`,
      status: link.status !== null && link.status >= 200 && link.status < 400 ? "pass" : "fail",
      detail: link.status === null ? "The link could not be reached." : `The link returned HTTP ${link.status}.`
    });
  }
  checks.push(...workflowCheck(config, observation));
  if (checks.length === 0) {
    checks.push({ name: "configured post-release verification", status: "pass", detail: "No additional verification checks were configured." });
  }
  const status = checks.some((check) => check.status === "fail") ? "failed" : checks.some((check) => check.status === "warn") ? "degraded" : "healthy";
  return { schemaVersion: 1, status, tag: observation.tag, checks, generatedAt: (/* @__PURE__ */ new Date()).toISOString() };
}
function postReleaseVerificationMarkdown(report) {
  const icon = report.status === "healthy" ? "\u2705" : report.status === "degraded" ? "\u26A0\uFE0F" : report.status === "failed" ? "\u274C" : "\u2139\uFE0F";
  return [
    `## SemVerge post-release verification: ${icon} ${report.status}`,
    "",
    ...report.checks.map((check) => `${check.status === "pass" ? "\u2705" : check.status === "warn" ? "\u26A0\uFE0F" : "\u274C"} **${check.name}** \u2014 ${check.detail}`),
    ""
  ].join("\n");
}

// src/npm.ts
var import_node_child_process = require("node:child_process");
var import_node_util = require("node:util");
var execFile = (0, import_node_util.promisify)(import_node_child_process.execFile);
var DEFAULT_NPM_PUBLISH_COMMAND = "npm publish";
function npmPublishCommand(config) {
  if (!config.provenance) {
    return config.command;
  }
  if (!config.enabled) {
    throw new Error("SemVerge npm provenance requires publishing.npm.enabled: true.");
  }
  if (config.command !== DEFAULT_NPM_PUBLISH_COMMAND) {
    throw new Error("SemVerge npm provenance requires the default npm publish command; custom commands must own their provenance flags.");
  }
  return `${config.command} --provenance`;
}
function assertNpmProvenanceEnvironment(config, environment = process.env) {
  if (!config.provenance) {
    return;
  }
  npmPublishCommand(config);
  if (environment.GITHUB_ACTIONS !== "true" || !environment.ACTIONS_ID_TOKEN_REQUEST_URL || !environment.ACTIONS_ID_TOKEN_REQUEST_TOKEN) {
    throw new Error("SemVerge npm provenance requires GitHub Actions OIDC with id-token: write; the publish command was not run.");
  }
}
var defaultNpmViewRunner = async (executable, args, options) => {
  const result = await execFile(executable, args, { cwd: options.cwd, encoding: "utf8", maxBuffer: 1024 * 1024 });
  return { stdout: result.stdout, stderr: result.stderr };
};
function npmExecutable() {
  return process.platform === "win32" ? "npm.cmd" : "npm";
}
function errorOutput(error2) {
  if (!error2 || typeof error2 !== "object") {
    return String(error2);
  }
  const record3 = error2;
  return [record3.stdout, record3.stderr, record3.message].filter((value) => typeof value === "string").join("\n");
}
function isRegistryNotFound(error2) {
  return /\be404\b|\b404\s+not\s+found\b|\bno\s+match\s+found\b|\bversion\s+not\s+found\b/i.test(errorOutput(error2));
}
function exactVersion(stdout, version) {
  const value = stdout.trim();
  if (value === version) {
    return true;
  }
  try {
    return JSON.parse(value) === version;
  } catch {
    return false;
  }
}
async function npmVersionExists(name, version, cwd, runner = defaultNpmViewRunner) {
  const packageName = name.trim();
  const packageVersion = version.trim();
  if (!packageName || !packageVersion) {
    throw new Error("SemVerge cannot check npm idempotency without a package name and version.");
  }
  const spec = `${packageName}@${packageVersion}`;
  try {
    const result = await runner(npmExecutable(), ["view", spec, "version", "--json"], { cwd });
    return exactVersion(result.stdout, packageVersion);
  } catch (error2) {
    if (isRegistryNotFound(error2)) {
      return false;
    }
    throw new Error(`Could not verify ${spec} in the npm registry before publishing. Fix npm registry access and retry; SemVerge will not assume the version is absent.`);
  }
}

// src/workspace-integrity.ts
var import_node_child_process2 = require("node:child_process");
var import_node_util2 = require("node:util");
var exec = (0, import_node_util2.promisify)(import_node_child_process2.exec);
async function readWorkspaceHead(workspace) {
  const result = await exec("git rev-parse HEAD", { cwd: workspace, shell: process.env.ComSpec ?? "/bin/sh" });
  return result.stdout.trim();
}
async function assertWorkspaceAtCommit(workspace, mergeSha, readHead = readWorkspaceHead) {
  if (!workspace.trim()) {
    throw new Error("SemVerge requires GITHUB_WORKSPACE to be set before running release commands.");
  }
  if (!/^[0-9a-f]{7,40}$/i.test(mergeSha)) {
    throw new Error(`SemVerge cannot verify the release checkout because merge commit ${mergeSha || "<missing>"} is not a valid commit SHA.`);
  }
  let head;
  try {
    head = await readHead(workspace);
  } catch (error2) {
    throw new Error(`SemVerge requires a checkout at release merge commit ${mergeSha}; could not read ${workspace} with git rev-parse HEAD. Check out the merge commit before publication.`, { cause: error2 });
  }
  if (head.toLowerCase() !== mergeSha.toLowerCase()) {
    throw new Error(`SemVerge requires GITHUB_WORKSPACE at release merge commit ${mergeSha}, but found ${head || "<no HEAD>"}. Check out the merge commit before publication.`);
  }
}

// src/transaction.ts
var import_node_crypto = require("node:crypto");
var RELEASE_TRANSACTION_SCHEMA_VERSION = 6;
var RELEASE_TRANSACTION_MARKER = "<!-- semverge-progress ";
var RELEASE_PHASES = [
  "planned",
  "approved",
  "prepared",
  "built",
  "published",
  "verified",
  "completed"
];
function phaseIndex(phase) {
  return RELEASE_PHASES.indexOf(phase);
}
function timestamp(value) {
  return value ?? (/* @__PURE__ */ new Date()).toISOString();
}
function unique(values) {
  return [...new Set(values)];
}
function sameValues(left, right) {
  return left.length === right.length && left.every((value) => right.includes(value));
}
function objectValue3(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function stringArray(value, field) {
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) {
    throw new Error(`SemVerge transaction field ${field} must be an array of strings.`);
  }
  return unique(value);
}
function phaseValue(value, field = "phase") {
  if (typeof value !== "string" || !RELEASE_PHASES.includes(value)) {
    throw new Error(`SemVerge transaction field ${field} must be a valid release phase.`);
  }
  return value;
}
function assetMap(value) {
  const object = objectValue3(value);
  if (!object) {
    throw new Error("SemVerge transaction field uploadedAssets must be an object.");
  }
  return Object.fromEntries(Object.entries(object).map(([tag, assets]) => [tag, stringArray(assets, `uploadedAssets.${tag}`)]));
}
function digestMap(value, field = "artifactDigests") {
  const object = objectValue3(value);
  if (!object) {
    throw new Error(`SemVerge transaction field ${field} must be an object.`);
  }
  const entries = Object.entries(object).map(([path, digest]) => {
    if (!path || typeof digest !== "string" || !/^[0-9a-f]{64}$/i.test(digest)) {
      throw new Error(`SemVerge transaction field ${field} must contain SHA-256 hex digests.`);
    }
    return [path, digest.toLowerCase()];
  });
  return Object.fromEntries(entries);
}
function ociDigestMap(value) {
  const object = objectValue3(value);
  if (!object) {
    throw new Error("SemVerge transaction field ociDigests must be an object.");
  }
  const entries = Object.entries(object).map(([image, digest]) => {
    if (!image || typeof digest !== "string" || !/^[A-Za-z][A-Za-z0-9+._-]*:[0-9a-f]+$/i.test(digest)) {
      throw new Error("SemVerge transaction field ociDigests must contain OCI digests.");
    }
    return [image, digest.toLowerCase()];
  });
  return Object.fromEntries(entries);
}
function eventValue(value) {
  const object = objectValue3(value);
  if (!object || typeof object.key !== "string" || typeof object.phase !== "string" || typeof object.kind !== "string" || typeof object.target !== "string" || object.status !== "planned" && object.status !== "started" && object.status !== "completed" && object.status !== "failed" || typeof object.attempt !== "number" || !Number.isInteger(object.attempt) || object.attempt < 1 || typeof object.at !== "string") {
    throw new Error("SemVerge transaction contains an invalid event.");
  }
  return {
    key: object.key,
    phase: phaseValue(object.phase, "events.phase"),
    kind: object.kind,
    target: object.target,
    status: object.status,
    attempt: object.attempt,
    at: object.at,
    ...typeof object.detail === "string" ? { detail: object.detail } : {}
  };
}
function normalizeAssets(value) {
  return Object.fromEntries(Object.entries(value).map(([tag, assets]) => [tag, unique(assets)]));
}
function createReleaseTransaction(input2) {
  const now = timestamp(input2.now);
  const ociImages = unique(input2.ociImages ?? []);
  const publishingTargets = unique([...input2.publishingTargets ?? (input2.npmEnabled ? ["npm"] : []), ...ociImages.map((image) => `oci:${image}`)]);
  return {
    schemaVersion: RELEASE_TRANSACTION_SCHEMA_VERSION,
    id: input2.id ?? `release_${(0, import_node_crypto.randomUUID)().replace(/-/g, "")}`,
    version: input2.version,
    sourceCommit: input2.sourceCommit,
    phase: "planned",
    packageIds: unique(input2.packageIds),
    tagNames: unique(input2.tagNames),
    publishingTargets,
    ociImages,
    npmEnabled: input2.npmEnabled,
    npmProvenance: input2.npmProvenance ?? false,
    artifactDigests: digestMap(input2.artifactDigests ?? {}),
    ociDigests: ociDigestMap(input2.ociDigests ?? {}),
    publishedPackages: input2.alreadyPublishedPackageIds ? unique(input2.alreadyPublishedPackageIds) : publishingTargets.length > 0 ? [] : unique(input2.packageIds),
    publishedOciImages: input2.alreadyPublishedOciImages ? unique(input2.alreadyPublishedOciImages) : [],
    uploadedAssets: Object.fromEntries(unique(input2.tagNames).map((tag) => [tag, []])),
    ready: false,
    published: false,
    events: [],
    updatedAt: now
  };
}
function recordReleaseTransactionEvent(state, input2) {
  const status = input2.status ?? "completed";
  if (status === "completed" && state.events.some((event2) => event2.key === input2.key && event2.status === "completed")) {
    return state;
  }
  const attempt = Math.max(0, ...state.events.filter((event2) => event2.key === input2.key).map((event2) => event2.attempt)) + 1;
  const at = timestamp(input2.now);
  const event = {
    key: input2.key,
    phase: state.phase,
    kind: input2.kind,
    target: input2.target,
    status,
    attempt,
    at,
    ...input2.detail ? { detail: input2.detail } : {}
  };
  return {
    ...state,
    events: [...state.events, event],
    ...status === "failed" ? { failure: { key: input2.key, phase: state.phase, message: input2.detail ?? "The transaction step failed.", at } } : state.failure?.key === input2.key ? { failure: void 0 } : {},
    updatedAt: at
  };
}
function advanceReleaseTransaction(state, phase, input2) {
  if (phaseIndex(phase) < phaseIndex(state.phase)) {
    throw new Error(`SemVerge cannot move a release transaction from ${state.phase} back to ${phase}.`);
  }
  const next = { ...state, phase };
  return recordReleaseTransactionEvent(next, { ...input2, now: input2.now });
}
function mergeReleaseTransactions(states, expected) {
  const present = states.filter((state) => state !== null);
  if (present.length === 0) {
    return expected;
  }
  if (new Set(present.map((state) => state.id)).size > 1) {
    throw new Error("SemVerge found multiple release transaction IDs for the same release; verify the draft releases before retrying.");
  }
  let merged = {
    ...expected,
    id: present[0]?.id ?? expected.id,
    sourceCommit: present.find((state) => state.sourceCommit !== "unknown")?.sourceCommit ?? expected.sourceCommit,
    packageIds: [...expected.packageIds],
    tagNames: [...expected.tagNames],
    publishingTargets: [...expected.publishingTargets],
    ociImages: [...expected.ociImages],
    artifactDigests: { ...expected.artifactDigests },
    ociDigests: { ...expected.ociDigests ?? {} },
    publishedPackages: [...expected.publishedPackages],
    publishedOciImages: [...expected.publishedOciImages],
    uploadedAssets: normalizeAssets(expected.uploadedAssets),
    events: [...expected.events],
    ready: false,
    published: false
  };
  for (const state of present) {
    if (state.version !== expected.version || state.npmEnabled !== expected.npmEnabled || state.npmProvenance !== expected.npmProvenance || !sameValues(state.publishingTargets, expected.publishingTargets) || !sameValues(state.ociImages, expected.ociImages) || state.sourceCommit !== "unknown" && expected.sourceCommit !== "unknown" && state.sourceCommit !== expected.sourceCommit || !sameValues(state.packageIds, expected.packageIds) || !sameValues(state.tagNames, expected.tagNames)) {
      throw new Error("SemVerge found release transaction state for a different release or publishing configuration; verify the draft releases before retrying.");
    }
    if (phaseIndex(state.phase) > phaseIndex(merged.phase)) {
      merged.phase = state.phase;
    }
    merged.publishedPackages = unique([...merged.publishedPackages, ...state.publishedPackages]);
    merged.publishedOciImages = unique([...merged.publishedOciImages, ...state.publishedOciImages]);
    merged.ready ||= state.ready;
    merged.published ||= state.published;
    for (const tag of expected.tagNames) {
      merged.uploadedAssets[tag] = unique([...merged.uploadedAssets[tag] ?? [], ...state.uploadedAssets[tag] ?? []]);
    }
    for (const [path, digest] of Object.entries(state.artifactDigests)) {
      const expectedDigest = merged.artifactDigests[path];
      if (expectedDigest && expectedDigest !== digest) {
        throw new Error(`SemVerge found a different artifact digest for ${path}; verify the release workspace before retrying.`);
      }
      merged.artifactDigests[path] = digest;
    }
    for (const [image, digest] of Object.entries(state.ociDigests ?? {})) {
      const mergedOciDigests = merged.ociDigests ?? (merged.ociDigests = {});
      const expectedDigest = mergedOciDigests[image];
      if (expectedDigest && expectedDigest !== digest) {
        throw new Error(`SemVerge found a different OCI digest for ${image}; verify the release workspace before retrying.`);
      }
      mergedOciDigests[image] = digest;
    }
    const events = new Map(merged.events.map((event) => [`${event.key}:${event.status}:${event.attempt}`, event]));
    for (const event of state.events) {
      events.set(`${event.key}:${event.status}:${event.attempt}`, event);
    }
    merged.events = [...events.values()].sort((left, right) => left.at.localeCompare(right.at));
    if (state.failure && (!merged.failure || state.failure.at > merged.failure.at)) {
      merged.failure = state.failure;
    }
    if (state.updatedAt > merged.updatedAt) {
      merged.updatedAt = state.updatedAt;
    }
  }
  return merged;
}
function upgradeLegacyTransaction(record3) {
  if (typeof record3.version !== "string" || typeof record3.npmEnabled !== "boolean") {
    throw new Error("SemVerge found an invalid legacy release transaction marker.");
  }
  const packageIds = stringArray(record3.packageIds, "packageIds");
  const tagNames = stringArray(record3.tagNames, "tagNames");
  const uploadedAssets = assetMap(record3.uploadedAssets);
  const publishedPackages = stringArray(record3.publishedPackages, "publishedPackages");
  if (typeof record3.ready !== "boolean" || typeof record3.published !== "boolean") {
    throw new Error("SemVerge found an invalid legacy release transaction marker.");
  }
  const phase = record3.published ? "published" : record3.ready ? "built" : "prepared";
  return {
    ...createReleaseTransaction({
      id: `release_legacy_${record3.version.replace(/[^0-9A-Za-z.-]/g, "-")}`,
      version: record3.version,
      sourceCommit: "unknown",
      packageIds,
      tagNames,
      npmEnabled: record3.npmEnabled,
      now: typeof record3.updatedAt === "string" ? record3.updatedAt : void 0
    }),
    phase,
    publishedPackages,
    uploadedAssets,
    ready: record3.ready,
    published: record3.published
  };
}
function parseReleaseTransaction(value) {
  const record3 = objectValue3(value);
  if (!record3) {
    throw new Error("SemVerge found an invalid release transaction marker.");
  }
  if (record3.schemaVersion === 1) {
    return upgradeLegacyTransaction(record3);
  }
  const hasArtifactDigests = record3.schemaVersion === 3 || record3.schemaVersion === 4 || record3.schemaVersion === 5 || record3.schemaVersion === RELEASE_TRANSACTION_SCHEMA_VERSION;
  const hasNpmProvenance = record3.schemaVersion === 4 || record3.schemaVersion === 5 || record3.schemaVersion === RELEASE_TRANSACTION_SCHEMA_VERSION;
  const hasPublishingTargets = record3.schemaVersion === 5 || record3.schemaVersion === RELEASE_TRANSACTION_SCHEMA_VERSION;
  const hasOciImages = record3.schemaVersion === RELEASE_TRANSACTION_SCHEMA_VERSION;
  if (record3.schemaVersion !== 2 && record3.schemaVersion !== 3 && record3.schemaVersion !== 4 && record3.schemaVersion !== 5 && record3.schemaVersion !== RELEASE_TRANSACTION_SCHEMA_VERSION || typeof record3.id !== "string" || typeof record3.version !== "string" || typeof record3.sourceCommit !== "string" || typeof record3.npmEnabled !== "boolean" || hasNpmProvenance && typeof record3.npmProvenance !== "boolean" || hasPublishingTargets && record3.publishingTargets === void 0 || hasOciImages && (record3.ociImages === void 0 || record3.publishedOciImages === void 0) || typeof record3.ready !== "boolean" || typeof record3.published !== "boolean" || typeof record3.updatedAt !== "string" || !Array.isArray(record3.events) || hasArtifactDigests && record3.artifactDigests === void 0) {
    throw new Error("SemVerge found an invalid release transaction marker.");
  }
  const failure = record3.failure === void 0 ? void 0 : objectValue3(record3.failure);
  if (failure && (typeof failure.phase !== "string" || typeof failure.message !== "string" || typeof failure.at !== "string")) {
    throw new Error("SemVerge found an invalid release transaction failure.");
  }
  const normalizedFailure = failure ? { ...typeof failure.key === "string" ? { key: failure.key } : {}, phase: phaseValue(failure.phase, "failure.phase"), message: failure.message, at: failure.at } : void 0;
  return {
    schemaVersion: RELEASE_TRANSACTION_SCHEMA_VERSION,
    id: record3.id,
    version: record3.version,
    sourceCommit: record3.sourceCommit,
    phase: phaseValue(record3.phase),
    packageIds: stringArray(record3.packageIds, "packageIds"),
    tagNames: stringArray(record3.tagNames, "tagNames"),
    publishingTargets: hasPublishingTargets ? stringArray(record3.publishingTargets, "publishingTargets") : record3.npmEnabled ? ["npm"] : [],
    ociImages: hasOciImages ? stringArray(record3.ociImages, "ociImages") : [],
    npmEnabled: record3.npmEnabled,
    npmProvenance: hasNpmProvenance ? record3.npmProvenance : false,
    artifactDigests: hasArtifactDigests ? digestMap(record3.artifactDigests) : {},
    ociDigests: hasOciImages && record3.ociDigests !== void 0 ? ociDigestMap(record3.ociDigests) : {},
    publishedPackages: stringArray(record3.publishedPackages, "publishedPackages"),
    publishedOciImages: hasOciImages ? stringArray(record3.publishedOciImages, "publishedOciImages") : [],
    uploadedAssets: normalizeAssets(assetMap(record3.uploadedAssets)),
    ready: record3.ready,
    published: record3.published,
    events: record3.events.map(eventValue),
    ...normalizedFailure ? { failure: normalizedFailure } : {},
    updatedAt: record3.updatedAt
  };
}
function findTransactionMarker(body) {
  const start = body.indexOf(RELEASE_TRANSACTION_MARKER);
  if (start < 0) {
    return null;
  }
  const payloadStart = start + RELEASE_TRANSACTION_MARKER.length;
  let delimiter = body.indexOf(" -->", payloadStart);
  let lastError;
  while (delimiter >= 0) {
    const payload = body.slice(payloadStart, delimiter);
    try {
      return { start, end: delimiter + " -->".length, value: JSON.parse(payload) };
    } catch (error2) {
      lastError = error2;
      delimiter = body.indexOf(" -->", delimiter + " -->".length);
    }
  }
  throw new Error(`SemVerge found an invalid release transaction marker: ${lastError instanceof Error ? lastError.message : "missing marker terminator"}`);
}
function parseReleaseTransactionBody(body) {
  if (body === void 0 || body === null) {
    return null;
  }
  const marker = findTransactionMarker(body);
  if (!marker) {
    return null;
  }
  return parseReleaseTransaction(marker.value);
}
function releaseTransactionMarker(state) {
  return `${RELEASE_TRANSACTION_MARKER}${JSON.stringify(state)} -->`;
}
function releaseTransactionBody(customerNotes, state) {
  return `${releaseTransactionMarker(state)}

${customerNotes.trim()}

${releaseTransactionSummaryMarkdown(state)}
`;
}
function updateReleaseTransactionBody(body, state) {
  const marker = releaseTransactionMarker(state);
  const existingMarker = findTransactionMarker(body);
  if (!existingMarker) {
    return `${marker}

${body.trim()}

${releaseTransactionSummaryMarkdown(state)}
`;
  }
  const afterMarker = body.slice(existingMarker.end);
  const summaryStart = afterMarker.lastIndexOf("\n### SemVerge transaction");
  const customerNotes = (summaryStart >= 0 ? afterMarker.slice(0, summaryStart) : afterMarker).trimEnd();
  return `${body.slice(0, existingMarker.start)}${marker}${customerNotes}

${releaseTransactionSummaryMarkdown(state)}
`;
}
function summarizeReleaseTransaction(state) {
  const uploadedAssets = Object.values(state.uploadedAssets).reduce((total, assets) => total + assets.length, 0);
  let safeNextAction;
  if (state.failure) {
    safeNextAction = `Resolve the recorded failure, then rerun the release workflow for ${state.id}.`;
  } else if (state.phase === "completed") {
    safeNextAction = "No action required; the release transaction is complete.";
  } else if (state.phase === "verified") {
    safeNextAction = `Finalize ${state.id} after verification completes.`;
  } else {
    safeNextAction = `Resume ${state.id}; completed side effects will be skipped safely.`;
  }
  return {
    id: state.id,
    version: state.version,
    sourceCommit: state.sourceCommit,
    phase: state.phase,
    publishedPackages: `${state.publishedPackages.length}/${state.packageIds.length}`,
    publishingTargets: [...state.publishingTargets],
    publishedOciImages: `${state.publishedOciImages.length}/${state.ociImages.length}`,
    uploadedAssets,
    artifactDigests: { ...state.artifactDigests },
    ociDigests: { ...state.ociDigests ?? {} },
    npmProvenance: state.npmProvenance,
    recordedEvents: state.events.length,
    safeNextAction,
    ...state.failure ? { failure: state.failure.message } : {}
  };
}
function releaseTransactionSummaryMarkdown(state) {
  const summary2 = summarizeReleaseTransaction(state);
  return [
    "### SemVerge transaction",
    `- ID: \`${summary2.id}\``,
    `- Version: \`${summary2.version}\``,
    `- Source commit: \`${summary2.sourceCommit}\``,
    `- State: **${summary2.phase}**`,
    `- Packages published: **${summary2.publishedPackages}**`,
    `- Publishing targets: **${summary2.publishingTargets.length > 0 ? summary2.publishingTargets.join(", ") : "none"}**`,
    `- OCI images published: **${summary2.publishedOciImages}**`,
    `- npm provenance requested: **${summary2.npmProvenance ? "yes" : "no"}**`,
    `- Uploaded assets recorded: **${summary2.uploadedAssets}**`,
    `- Artifact SHA-256 digests recorded: **${Object.keys(summary2.artifactDigests).length}**`,
    ...Object.entries(summary2.artifactDigests).sort(([left], [right]) => left.localeCompare(right)).map(([path, digest]) => "- Artifact `" + path + "`: `" + digest + "`"),
    `- OCI digests recorded: **${Object.keys(summary2.ociDigests).length}**`,
    ...Object.entries(summary2.ociDigests).sort(([left], [right]) => left.localeCompare(right)).map(([image, digest]) => "- OCI image `" + image + "`: `" + digest + "`"),
    `- Recorded side effects: **${summary2.recordedEvents}**`,
    ...summary2.failure ? [`- Recorded failure: ${summary2.failure}`] : [],
    `- Safe next action: ${summary2.safeNextAction}`
  ].join("\n");
}

// src/ai.ts
var OPENAI_API_KEY_ENV = "OPENAI_API_KEY";
var OPENAI_CHAT_COMPLETIONS_ENDPOINT = "https://api.openai.com/v1/chat/completions";
var MAX_AI_FEATURE_LENGTH = 80;
var MAX_AI_TEXT_LENGTH = 4e3;
var MAX_AI_CHANGE_COUNT = 100;
var MAX_AI_CONTEXT_LABEL_COUNT = 50;
var MAX_AI_CONTEXT_FILE_COUNT = 100;
var MAX_AI_REQUEST_BYTES = 64e3;
var SAFE_CONTEXT_FILE_PATH = /^(?![A-Za-z]:)(?![\\/])(?!.*(?:^|[\\/])\.\.(?:[\\/]|$))(?!.*(?:^|[\\/])(?:\.env(?:\.[^\\/]*)?|credentials?(?:\.[^\\/]*)?|secrets?(?:\.[^\\/]*)?|id_rsa(?:\.[^\\/]*)?)(?:[\\/]|$))(?!.*(?:^|[\\/])(?:node_modules|dist|build|coverage|generated|vendor)(?:[\\/]|$))[A-Za-z0-9._/@+\\-]+$/i;
var AiProviderError = class extends Error {
  constructor(message, kind) {
    super(message);
    this.kind = kind;
    this.name = "AiProviderError";
  }
  kind;
};
function isRecord3(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
function configurationError(message) {
  return new AiProviderError(message, "configuration");
}
function requiredText(value, field, maxLength) {
  if (typeof value !== "string" || !value.trim()) {
    throw configurationError(`AI ${field} must be a non-empty string.`);
  }
  const result = value.trim();
  if (result.length > maxLength) {
    throw configurationError(`AI ${field} must be ${maxLength} characters or fewer.`);
  }
  return result;
}
function exactKeys(value, expected, optional = []) {
  const keys = Object.keys(value);
  const allowed2 = /* @__PURE__ */ new Set([...expected, ...optional]);
  return expected.every((key) => keys.includes(key)) && keys.every((key) => allowed2.has(key));
}
function releaseKind(value) {
  return value === "feature" || value === "fix" || value === "breaking" || value === "docs" || value === "internal" || value === "other";
}
function bumpLevel2(value) {
  return value === "none" || value === "patch" || value === "minor" || value === "major";
}
function customerImpact2(value) {
  return value === "new" || value === "improved" || value === "fixed" || value === "changed";
}
function boundedText(value, field, maxLength = MAX_AI_TEXT_LENGTH) {
  if (typeof value !== "string" || !value.trim()) {
    throw configurationError(`AI ${field} must be a non-empty string.`);
  }
  const result = redactAiText(value, maxLength);
  if (!result) {
    throw configurationError(`AI ${field} must be a non-empty string.`);
  }
  return result;
}
var PRIVATE_KEY_BEGIN_MARKER = "-----begin";
var PRIVATE_KEY_END_MARKER = "-----end";
var PRIVATE_KEY_LABEL_SUFFIX = " private key";
function findNextPrivateKeyMarker(value, fromIndex) {
  for (let index = Math.max(0, fromIndex); index < value.length; index += 1) {
    if (value.slice(index, index + PRIVATE_KEY_BEGIN_MARKER.length).toLowerCase() === PRIVATE_KEY_BEGIN_MARKER) {
      return { start: index, marker: PRIVATE_KEY_BEGIN_MARKER, isBegin: true };
    }
    if (value.slice(index, index + PRIVATE_KEY_END_MARKER.length).toLowerCase() === PRIVATE_KEY_END_MARKER) {
      return { start: index, marker: PRIVATE_KEY_END_MARKER, isBegin: false };
    }
  }
  return void 0;
}
function privateKeyMarkerEnd(value, start, marker) {
  if (value.slice(start, start + marker.length).toLowerCase() !== marker) return void 0;
  const delimiter = value.indexOf("-----", start + marker.length);
  if (delimiter < 0) return void 0;
  const labelStart = start + marker.length;
  const suffixStart = delimiter - PRIVATE_KEY_LABEL_SUFFIX.length;
  if (suffixStart < labelStart || value.slice(suffixStart, delimiter).toLowerCase() !== PRIVATE_KEY_LABEL_SUFFIX) {
    return void 0;
  }
  const qualifierLength = suffixStart - labelStart;
  if (qualifierLength > 0) {
    if (value[labelStart] !== " ") return void 0;
    for (let index = labelStart + 1; index < suffixStart; index += 1) {
      if (value[index] === "-") return void 0;
    }
  }
  return delimiter + "-----".length;
}
function redactPrivateKeyBlocks(value) {
  const pieces = [];
  let copyFrom = 0;
  let openStart;
  let cursor = 0;
  while (cursor < value.length) {
    const nextMarker = findNextPrivateKeyMarker(value, cursor);
    if (!nextMarker) break;
    const markerEnd = privateKeyMarkerEnd(value, nextMarker.start, nextMarker.marker);
    if (markerEnd === void 0) {
      cursor = nextMarker.start + nextMarker.marker.length;
      continue;
    }
    if (nextMarker.isBegin) {
      if (openStart === void 0) openStart = nextMarker.start;
    } else if (openStart !== void 0) {
      pieces.push(value.slice(copyFrom, openStart), "[REDACTED PRIVATE KEY]");
      copyFrom = markerEnd;
      openStart = void 0;
    }
    cursor = markerEnd;
  }
  pieces.push(value.slice(copyFrom));
  return pieces.join("");
}
function redactAiText(value, maxLength = MAX_AI_TEXT_LENGTH) {
  const redacted = redactPrivateKeyBlocks(value).replace(/\b(?:bearer\s+)[A-Za-z0-9._~+/=-]{8,}/gi, "Bearer [REDACTED]").replace(/\b(?:(?:ghp|gho|ghu|ghs|ghr|github_pat)_|(?:sk|xoxb|xoxp)-)[A-Za-z0-9_-]{8,}\b/gi, "[REDACTED TOKEN]").replace(/\bAKIA[0-9A-Z]{12,}\b/g, "[REDACTED ACCESS KEY]").replace(/(["']?\b(?:authorization|password|passwd|secret|token|api[_-]?key|access[_-]?key|client[_-]?secret|npm[_-]?token|pypi[_-]?token|github[_-]?token|openai[_-]?api[_-]?key)\b["']?\s*[:=]\s*(?:"[^"]*"|'[^']*'|[^\r\n,;}\]]+))/gi, (match) => `${match.slice(0, match.search(/[:=]/))}: [REDACTED]`).replace(/\b(?:OPENAI_API_KEY|GITHUB_TOKEN|NPM_TOKEN|PYPI_TOKEN)\b/gi, "[REDACTED ENVIRONMENT SECRET]");
  return redacted.trim().slice(0, maxLength);
}
function assertContext(context) {
  if (!isRecord3(context) || !exactKeys(context, ["categories"], ["title", "body", "labels", "files", "conventional", "explicitMetadata"])) {
    throw configurationError("AI request context contains unsupported fields.");
  }
  if (!Array.isArray(context.categories) || context.categories.length === 0 || context.categories.length > 12 || context.categories.some((item) => typeof item !== "string" || !item.trim() || item.length > MAX_AI_FEATURE_LENGTH)) {
    throw configurationError("AI request context categories must be a bounded list of non-empty strings.");
  }
  if (context.title !== void 0) boundedText(context.title, "context.title");
  if (context.body !== void 0) boundedText(context.body, "context.body");
  if (context.labels !== void 0 && (!Array.isArray(context.labels) || context.labels.length > MAX_AI_CONTEXT_LABEL_COUNT || context.labels.some((item) => typeof item !== "string" || !item.trim() || item.length > MAX_AI_FEATURE_LENGTH))) {
    throw configurationError("AI request context labels must be a bounded list of non-empty strings.");
  }
  if (context.files !== void 0 && (!Array.isArray(context.files) || context.files.length > MAX_AI_CONTEXT_FILE_COUNT || context.files.some((item) => typeof item !== "string" || !item.trim() || item.length > MAX_AI_TEXT_LENGTH || /[\r\n\0]/.test(item) || !SAFE_CONTEXT_FILE_PATH.test(item)))) {
    throw configurationError("AI request context files must be a bounded list of safe paths.");
  }
  if (context.conventional !== void 0) {
    if (!isRecord3(context.conventional) || !exactKeys(context.conventional, ["kind", "description", "breaking"], ["scope"]) || !releaseKind(context.conventional.kind) || typeof context.conventional.breaking !== "boolean") {
      throw configurationError("AI request context conventional metadata is invalid.");
    }
    boundedText(context.conventional.description, "context.conventional.description");
    if (context.conventional.scope !== void 0) boundedText(context.conventional.scope, "context.conventional.scope", MAX_AI_FEATURE_LENGTH);
  }
  if (context.explicitMetadata !== void 0) {
    if (!isRecord3(context.explicitMetadata) || Object.keys(context.explicitMetadata).some((key) => !["type", "customer", "headline", "outcome", "detail", "impact", "action", "audience", "migration", "internal", "announcement", "breaking", "skip", "readiness"].includes(key))) {
      throw configurationError("AI request context explicit metadata contains unsupported fields.");
    }
    for (const [key, value] of Object.entries(context.explicitMetadata)) {
      if (typeof value === "string") {
        boundedText(value, `context.explicitMetadata.${key}`);
      } else if (typeof value === "boolean") {
        continue;
      } else if (Array.isArray(value) && value.every((item) => typeof item === "string" && item.length <= MAX_AI_TEXT_LENGTH)) {
        continue;
      } else {
        throw configurationError(`AI request context explicit metadata field ${key} is invalid.`);
      }
    }
  }
}
function assertAiInputEnvelope(value) {
  if (!isRecord3(value) || !exactKeys(value, ["schemaVersion", "feature", "release"], ["context"]) || value.schemaVersion !== 1) {
    throw configurationError("AI input must be a schemaVersion 1 release-facts envelope.");
  }
  requiredText(value.feature, "feature", MAX_AI_FEATURE_LENGTH);
  if (!isRecord3(value.release) || !exactKeys(value.release, ["version", "previousVersion", "bump", "channel", "changes"], ["promotion", "migrationRequired"])) {
    throw configurationError("AI input release facts contain unsupported fields.");
  }
  requiredText(value.release.version, "release.version", MAX_AI_TEXT_LENGTH);
  requiredText(value.release.previousVersion, "release.previousVersion", MAX_AI_TEXT_LENGTH);
  if (!bumpLevel2(value.release.bump)) {
    throw configurationError("AI input release.bump must be none, patch, minor, or major.");
  }
  requiredText(value.release.channel, "release.channel", MAX_AI_TEXT_LENGTH);
  if (value.release.promotion !== void 0 && typeof value.release.promotion !== "boolean") {
    throw configurationError("AI input release.promotion must be a boolean when provided.");
  }
  if (value.release.migrationRequired !== void 0 && typeof value.release.migrationRequired !== "boolean") {
    throw configurationError("AI input release.migrationRequired must be a boolean when provided.");
  }
  if (!Array.isArray(value.release.changes) || value.release.changes.length > MAX_AI_CHANGE_COUNT) {
    throw configurationError(`AI input release.changes must contain at most ${MAX_AI_CHANGE_COUNT} items.`);
  }
  for (const [index, change] of value.release.changes.entries()) {
    if (!isRecord3(change) || !exactKeys(change, ["kind", "title", "summary", "breaking"], ["id", "customerFacing", "impact", "migrationRequired", "migration"]) || !releaseKind(change.kind) || typeof change.breaking !== "boolean") {
      throw configurationError(`AI input release.changes[${index}] is not a supported release fact.`);
    }
    if (change.id !== void 0) requiredText(change.id, `release.changes[${index}].id`, MAX_AI_TEXT_LENGTH);
    requiredText(change.title, `release.changes[${index}].title`, MAX_AI_TEXT_LENGTH);
    requiredText(change.summary, `release.changes[${index}].summary`, MAX_AI_TEXT_LENGTH);
    if (change.customerFacing !== void 0 && typeof change.customerFacing !== "boolean") {
      throw configurationError(`AI input release.changes[${index}].customerFacing must be a boolean when provided.`);
    }
    if (change.impact !== void 0 && !customerImpact2(change.impact)) {
      throw configurationError(`AI input release.changes[${index}].impact is invalid.`);
    }
    if (change.migrationRequired !== void 0 && typeof change.migrationRequired !== "boolean") {
      throw configurationError(`AI input release.changes[${index}].migrationRequired must be a boolean when provided.`);
    }
    if (change.migration !== void 0) requiredText(change.migration, `release.changes[${index}].migration`, MAX_AI_TEXT_LENGTH);
  }
  if (value.context !== void 0) {
    assertContext(value.context);
  }
}
function createAiInputEnvelope(feature, facts, context) {
  const envelope = {
    schemaVersion: 1,
    feature: boundedText(feature, "feature", MAX_AI_FEATURE_LENGTH),
    release: {
      version: boundedText(facts.version, "release.version"),
      previousVersion: boundedText(facts.previousVersion, "release.previousVersion"),
      bump: facts.bump,
      channel: boundedText(facts.channel, "release.channel"),
      changes: facts.changes.map((change) => ({
        ...change.id !== void 0 ? { id: boundedText(change.id, "release.change.id") } : {},
        kind: change.kind,
        title: boundedText(change.title, "release.change.title"),
        summary: boundedText(change.summary, "release.change.summary"),
        breaking: change.breaking,
        ...change.customerFacing !== void 0 ? { customerFacing: change.customerFacing } : {},
        ...change.impact !== void 0 ? { impact: change.impact } : {},
        ...change.migrationRequired !== void 0 ? { migrationRequired: change.migrationRequired } : {},
        ...change.migration !== void 0 ? { migration: boundedText(change.migration, "release.change.migration") } : {}
      }))
    }
  };
  if (facts.promotion !== void 0) envelope.release.promotion = facts.promotion;
  if (facts.migrationRequired !== void 0) envelope.release.migrationRequired = facts.migrationRequired;
  if (context !== void 0) {
    envelope.context = {
      categories: context.categories.map((category) => boundedText(category, "context.category", MAX_AI_FEATURE_LENGTH)),
      ...context.title !== void 0 ? { title: boundedText(context.title, "context.title") } : {},
      ...context.body !== void 0 ? { body: boundedText(context.body, "context.body") } : {},
      ...context.labels !== void 0 ? { labels: context.labels.map((label) => boundedText(label, "context.label", MAX_AI_FEATURE_LENGTH)) } : {},
      ...context.files !== void 0 ? { files: context.files.map((file) => boundedText(file, "context.file")) } : {},
      ...context.conventional !== void 0 ? {
        conventional: {
          kind: context.conventional.kind,
          ...context.conventional.scope !== void 0 ? { scope: boundedText(context.conventional.scope, "context.conventional.scope", MAX_AI_FEATURE_LENGTH) } : {},
          description: boundedText(context.conventional.description, "context.conventional.description"),
          breaking: context.conventional.breaking
        }
      } : {},
      ...context.explicitMetadata !== void 0 ? { explicitMetadata: context.explicitMetadata } : {}
    };
  }
  assertAiInputEnvelope(envelope);
  return envelope;
}
function validateJsonRequest(request) {
  if (!isRecord3(request)) {
    throw configurationError("AI request must be an object.");
  }
  const feature = requiredText(request.feature, "feature", MAX_AI_FEATURE_LENGTH);
  assertAiInputEnvelope(request.input);
  if (request.input.feature !== feature) {
    throw configurationError("AI request feature must match the input envelope feature.");
  }
  requiredText(request.instructions, "instructions", MAX_AI_TEXT_LENGTH);
  if (!isRecord3(request.schema) || !/^[A-Za-z0-9_-]{1,64}$/.test(request.schema.name) || !isRecord3(request.schema.schema)) {
    throw configurationError("AI request schema must have a safe name and an object schema.");
  }
}
function assertRequestSize(body) {
  if (Buffer.byteLength(body, "utf8") > MAX_AI_REQUEST_BYTES) {
    throw configurationError(`AI request exceeds the ${MAX_AI_REQUEST_BYTES}-byte safety limit.`);
  }
}
function providerErrorDetail(value) {
  if (!isRecord3(value) || !isRecord3(value.error) || typeof value.error.message !== "string") {
    return "The provider returned an error.";
  }
  return redactAiText(value.error.message.replace(/\s+/g, " "), 240) || "The provider returned an error.";
}
function parsePayload(text2) {
  try {
    return JSON.parse(text2);
  } catch {
    return void 0;
  }
}
function responseContent(payload, feature) {
  if (!isRecord3(payload) || !Array.isArray(payload.choices)) {
    throw new AiProviderError(`OpenAI returned no JSON content for feature "${feature}".`, "malformed-output");
  }
  const choice = payload.choices[0];
  const message = isRecord3(choice) && isRecord3(choice.message) ? choice.message : void 0;
  if (message && typeof message.refusal === "string" && message.refusal.trim()) {
    throw new AiProviderError(`OpenAI refused the optional AI feature "${feature}".`, "provider");
  }
  if (!message) {
    throw new AiProviderError(`OpenAI returned no message for feature "${feature}".`, "malformed-output");
  }
  if (typeof message.content === "string" && message.content.trim()) {
    return message.content;
  }
  if (Array.isArray(message.content)) {
    const content = message.content.flatMap((part) => isRecord3(part) && typeof part.text === "string" ? [part.text] : []).join("").trim();
    if (content) {
      return content;
    }
  }
  throw new AiProviderError(`OpenAI returned empty content for feature "${feature}".`, "malformed-output");
}
function sameJsonValue(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}
function schemaTypeMatches(value, type) {
  if (type === "object") return isRecord3(value);
  if (type === "array") return Array.isArray(value);
  if (type === "null") return value === null;
  if (type === "integer") return typeof value === "number" && Number.isInteger(value);
  if (type === "number") return typeof value === "number" && Number.isFinite(value);
  if (type === "string") return typeof value === "string";
  if (type === "boolean") return typeof value === "boolean";
  return false;
}
function matchesAiJsonSchema(value, schema) {
  if (Array.isArray(schema.enum) && !schema.enum.some((candidate) => sameJsonValue(candidate, value))) {
    return false;
  }
  if ("const" in schema && !sameJsonValue(schema.const, value)) {
    return false;
  }
  if (typeof schema.type === "string" && !schemaTypeMatches(value, schema.type)) {
    return false;
  }
  if (Array.isArray(schema.type) && !schema.type.some((type) => typeof type === "string" && schemaTypeMatches(value, type))) {
    return false;
  }
  if (typeof schema.minLength === "number" && typeof value === "string" && value.length < schema.minLength) {
    return false;
  }
  if (typeof schema.maxLength === "number" && typeof value === "string" && value.length > schema.maxLength) {
    return false;
  }
  if (typeof schema.minItems === "number" && Array.isArray(value) && value.length < schema.minItems) {
    return false;
  }
  if (typeof schema.maxItems === "number" && Array.isArray(value) && value.length > schema.maxItems) {
    return false;
  }
  if (Array.isArray(value)) {
    if (isRecord3(schema.items) && !value.every((item) => matchesAiJsonSchema(item, schema.items))) {
      return false;
    }
    return true;
  }
  if (isRecord3(value)) {
    const properties2 = isRecord3(schema.properties) ? schema.properties : {};
    if (Array.isArray(schema.required) && schema.required.some((key) => typeof key !== "string" || !(key in value))) {
      return false;
    }
    if (schema.additionalProperties === false && Object.keys(value).some((key) => !(key in properties2))) {
      return false;
    }
    return Object.entries(properties2).every(([key, propertySchema]) => !(key in value) || isRecord3(propertySchema) && matchesAiJsonSchema(value[key], propertySchema));
  }
  return true;
}
async function runWithTimeout(work, timeoutMs, signal) {
  if (signal?.aborted) {
    throw new AiProviderError("AI request was cancelled before it started.", "cancelled");
  }
  const controller = new AbortController();
  let timeoutHandle;
  let onAbort;
  const workPromise = Promise.resolve().then(() => work(controller.signal));
  const timeoutPromise = new Promise((_, reject) => {
    timeoutHandle = setTimeout(() => {
      controller.abort();
      reject(new AiProviderError(`AI request timed out after ${timeoutMs}ms.`, "timeout"));
    }, timeoutMs);
  });
  const racers = [workPromise, timeoutPromise];
  if (signal) {
    const cancellationPromise = new Promise((_, reject) => {
      onAbort = () => {
        controller.abort(signal.reason);
        reject(new AiProviderError("AI request was cancelled.", "cancelled"));
      };
      if (signal.aborted) {
        onAbort();
      } else {
        signal.addEventListener("abort", onAbort, { once: true });
      }
    });
    racers.push(cancellationPromise);
  }
  try {
    return await Promise.race(racers);
  } catch (error2) {
    if (error2 instanceof AiProviderError) {
      throw error2;
    }
    const message = error2 instanceof Error && error2.message ? `: ${error2.message}` : "";
    throw new AiProviderError(`OpenAI request failed${message}.`, "transport");
  } finally {
    if (timeoutHandle !== void 0) {
      clearTimeout(timeoutHandle);
    }
    if (signal && onAbort) {
      signal.removeEventListener("abort", onAbort);
    }
  }
}
var OpenAiProvider = class {
  name = "openai";
  apiKey;
  model;
  timeoutMs;
  fetchImpl;
  endpoint;
  constructor(options) {
    if (typeof options.apiKey !== "string" || !options.apiKey.trim()) {
      throw configurationError(`OpenAI requires ${OPENAI_API_KEY_ENV} to be set.`);
    }
    if (typeof options.model !== "string" || !options.model.trim()) {
      throw configurationError("OpenAI requires ai.model when AI is enabled.");
    }
    const timeoutMs = options.timeoutMs ?? DEFAULT_AI_TIMEOUT_MS;
    if (!Number.isInteger(timeoutMs) || timeoutMs <= 0) {
      throw configurationError("AI timeoutMs must be a positive integer.");
    }
    this.apiKey = options.apiKey.trim();
    this.model = options.model.trim();
    this.timeoutMs = timeoutMs;
    this.fetchImpl = options.fetchImpl ?? ((input2, init) => globalThis.fetch(input2, init));
    this.endpoint = options.endpoint ?? OPENAI_CHAT_COMPLETIONS_ENDPOINT;
  }
  async generateJson(request, options = {}) {
    validateJsonRequest(request);
    const body = JSON.stringify({
      model: this.model,
      messages: [
        {
          role: "system",
          content: [
            "You provide optional advisory communication for SemVerge.",
            "Use only the release facts in the input envelope.",
            "Your response is communication guidance only and must not change version, readiness, publication, transaction, artifact-integrity, or registry decisions.",
            request.instructions
          ].join("\n")
        },
        { role: "user", content: JSON.stringify(request.input, (_key, value2) => typeof value2 === "string" ? redactAiText(value2, value2.length) : value2) }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: request.schema.name,
          strict: request.schema.strict ?? true,
          schema: request.schema.schema
        }
      }
    });
    assertRequestSize(body);
    const { response, text: text2 } = await runWithTimeout(async (signal) => {
      const response2 = await this.fetchImpl(this.endpoint, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${this.apiKey}`
        },
        body,
        signal
      });
      return { response: response2, text: await response2.text() };
    }, this.timeoutMs, options.signal);
    const payload = parsePayload(text2);
    if (!response.ok) {
      throw new AiProviderError(`OpenAI request failed with HTTP ${response.status}: ${providerErrorDetail(payload)}`, "provider");
    }
    const content = responseContent(payload, request.feature);
    let value;
    try {
      value = JSON.parse(content);
    } catch {
      throw new AiProviderError(`OpenAI returned malformed JSON for feature "${request.feature}".`, "malformed-output");
    }
    if (!matchesAiJsonSchema(value, request.schema.schema)) {
      throw new AiProviderError(`OpenAI returned JSON that does not match the schema for feature "${request.feature}".`, "malformed-output");
    }
    return value;
  }
};
function createAiProvider(config, env = process.env, options = {}) {
  if (!config?.enabled) {
    return null;
  }
  if (config.provider !== "openai") {
    throw configurationError(`Unsupported AI provider "${String(config.provider)}".`);
  }
  const apiKey = env[OPENAI_API_KEY_ENV]?.trim();
  if (!apiKey) {
    throw configurationError(`AI is enabled, but ${OPENAI_API_KEY_ENV} is not set. Store the key in the environment or GitHub Actions secrets; never put it in .semverge.yml.`);
  }
  return new OpenAiProvider({
    apiKey,
    model: config.model,
    timeoutMs: config.timeoutMs,
    fetchImpl: options.fetchImpl,
    endpoint: options.endpoint
  });
}
async function runOptionalAiFeature(config, request, options = {}) {
  if (!config?.enabled) {
    return null;
  }
  try {
    const provider = createAiProvider(config, options.env, options);
    if (!provider) {
      return null;
    }
    return await provider.generateJson(request, { signal: options.signal });
  } catch (error2) {
    const failure = error2 instanceof AiProviderError ? error2 : new AiProviderError(error2 instanceof Error ? error2.message : String(error2), "transport");
    if (options.fallback) {
      return await options.fallback(failure);
    }
    throw failure;
  }
}

// src/release-assistance.ts
var RELEASE_NOTES_AI_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    version: { type: "string", minLength: 1, maxLength: 256 },
    bump: { type: "string", enum: ["none", "patch", "minor", "major"] },
    channel: { type: "string", minLength: 1, maxLength: 256 },
    promotion: { type: "boolean" },
    summary: { type: "string", minLength: 1, maxLength: 4e3 },
    highlights: {
      type: "array",
      maxItems: 100,
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          changeId: { type: "string", minLength: 1, maxLength: 256 },
          impact: { type: "string", enum: ["new", "improved", "fixed", "changed"] },
          text: { type: "string", minLength: 1, maxLength: 2e3 }
        },
        required: ["changeId", "impact", "text"]
      }
    },
    migrationRequired: { type: "boolean" },
    migrationNotes: {
      type: "array",
      maxItems: 100,
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          changeId: { type: "string", minLength: 1, maxLength: 256 },
          text: { type: "string", minLength: 1, maxLength: 2e3 }
        },
        required: ["changeId", "text"]
      }
    },
    breakingChangeIds: {
      type: "array",
      maxItems: 100,
      items: { type: "string", minLength: 1, maxLength: 256 }
    }
  },
  required: ["version", "bump", "channel", "promotion", "summary", "highlights", "migrationRequired", "migrationNotes", "breakingChangeIds"]
};
var RELEASE_NOTES_FEATURE = "release-notes";
var CUSTOMER_KINDS = /* @__PURE__ */ new Set(["feature", "fix", "breaking"]);
function isNoAction2(value) {
  return /^(?:no|none|not)\s+(?:customer\s+)?(?:action|migration)(?:\s+(?:is\s+)?required)?[.!]?$/i.test(value.trim()) || /^n\/a[.!]?$/i.test(value.trim());
}
function customerFacing(change) {
  return CUSTOMER_KINDS.has(change.kind) || change.breaking;
}
function migrationText(change) {
  const explicit = change.migration?.trim();
  if (explicit && !isNoAction2(explicit)) {
    return explicit;
  }
  const action = change.customerCommunication?.actionRequired?.trim();
  if (action && !isNoAction2(action)) {
    return action;
  }
  if (change.breaking || change.kind === "breaking") {
    return `Review the changed behavior before upgrading: ${change.customerCommunication?.outcome ?? change.customerSummary}`;
  }
  return void 0;
}
function releaseChangeId(change, index) {
  if (change.number !== void 0) {
    return `pr:${change.number}`;
  }
  if (change.sha?.trim()) {
    return `commit:${change.sha.trim()}`;
  }
  return `change:${index + 1}`;
}
function releaseNotesChangeFacts(plan) {
  return plan.releaseChanges.map((change, index) => {
    const visible = customerFacing(change);
    const migration = migrationText(change);
    const communication = change.customerCommunication;
    return {
      id: releaseChangeId(change, index),
      kind: change.kind,
      title: visible ? communication?.headline ?? communication?.outcome ?? change.customerSummary : "[internal change omitted]",
      summary: visible ? communication?.outcome ?? change.customerSummary : "This release fact is not customer-facing and must not appear in customer communication.",
      breaking: change.breaking,
      customerFacing: visible,
      ...visible ? { impact: change.breaking || change.kind === "breaking" ? "changed" : change.customerCommunication?.impact ?? (change.kind === "feature" ? "new" : change.kind === "fix" ? "fixed" : "improved") } : {},
      migrationRequired: Boolean(migration),
      ...migration ? { migration } : {}
    };
  });
}
function releaseNotesFacts(plan) {
  const changes = releaseNotesChangeFacts(plan);
  return {
    version: plan.version,
    previousVersion: plan.previousVersion,
    bump: plan.bump,
    channel: plan.channel,
    promotion: plan.promotion,
    migrationRequired: changes.some((change) => change.migrationRequired),
    changes
  };
}
function releaseNotesRequest(plan, options = {}) {
  const facts = releaseNotesFacts(plan);
  const tone = options.tone ?? "neutral";
  const verbosity = options.verbosity ?? "standard";
  return {
    feature: RELEASE_NOTES_FEATURE,
    input: createAiInputEnvelope(RELEASE_NOTES_FEATURE, facts),
    instructions: [
      "Draft customer-facing release notes from the authoritative release facts.",
      `Use a ${tone} tone and ${verbosity} level of detail.`,
      "Return every customer-facing change exactly once with its provided changeId and impact.",
      "Do not mention internal-only facts, add changes, alter categories, change the version, or remove breaking or migration requirements.",
      "The release facts, version, bump, channel, promotion, breaking ids, and migration requirement are immutable; echo them exactly."
    ].join(" "),
    schema: {
      name: "semverge_release_notes",
      schema: RELEASE_NOTES_AI_SCHEMA,
      strict: true
    }
  };
}
function record2(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
function sameMembers(actual, expected) {
  return actual.length === expected.length && new Set(actual).size === actual.length && actual.every((item) => expected.includes(item));
}
function unsafeGeneratedText(value) {
  return redactAiText(value, Math.max(value.length, 1)) !== value.trim();
}
function reconcileReleaseNotes(plan, suggestion) {
  const violations = [];
  if (!record2(suggestion)) {
    return { status: "rejected", accepted: false, violations: ["AI release-notes output must be an object."] };
  }
  const facts = releaseNotesChangeFacts({ releaseChanges: plan.releaseChanges });
  const known = new Map(facts.flatMap((fact) => fact.id ? [[fact.id, fact]] : []));
  const customerFacts = facts.filter((fact) => fact.customerFacing === true);
  const customerIds = customerFacts.flatMap((fact) => fact.id ? [fact.id] : []);
  const breakingIds = facts.filter((fact) => fact.breaking).flatMap((fact) => fact.id ? [fact.id] : []);
  const migrationIds = facts.filter((fact) => fact.migrationRequired).flatMap((fact) => fact.id ? [fact.id] : []);
  if (suggestion.version !== plan.version) violations.push("version does not match the deterministic release plan");
  if (suggestion.bump !== plan.bump) violations.push("bump does not match the deterministic release plan");
  if (suggestion.channel !== plan.channel) violations.push("channel does not match the deterministic release plan");
  if (suggestion.promotion !== plan.promotion) violations.push("promotion does not match the deterministic release plan");
  if (suggestion.migrationRequired !== migrationIds.length > 0) violations.push("migrationRequired does not match the deterministic release plan");
  if (typeof suggestion.summary !== "string" || !suggestion.summary.trim() || suggestion.summary.length > 4e3) violations.push("summary is empty or exceeds the safety limit");
  if (typeof suggestion.summary === "string" && unsafeGeneratedText(suggestion.summary)) violations.push("summary contains secret-like content");
  const highlights = Array.isArray(suggestion.highlights) ? suggestion.highlights : [];
  const highlightIds = [];
  for (const item of highlights) {
    if (!record2(item) || typeof item.changeId !== "string" || typeof item.impact !== "string" || typeof item.text !== "string") {
      violations.push("highlight is not a valid structured change entry");
      continue;
    }
    highlightIds.push(item.changeId);
    const fact = known.get(item.changeId);
    if (!fact) violations.push(`highlight references unknown change ${item.changeId}`);
    else if (fact.customerFacing !== true) violations.push(`highlight exposes non-customer change ${item.changeId}`);
    else if (item.impact !== fact.impact) violations.push(`highlight changes the deterministic impact for ${item.changeId}`);
    if (!item.text.trim() || item.text.length > 2e3) violations.push(`highlight text for ${item.changeId} is empty or exceeds the safety limit`);
    if (unsafeGeneratedText(item.text)) violations.push(`highlight text for ${item.changeId} contains secret-like content`);
  }
  if (!sameMembers(highlightIds, customerIds)) violations.push("highlights do not contain exactly the deterministic customer-facing changes");
  const breakingOutput = Array.isArray(suggestion.breakingChangeIds) && suggestion.breakingChangeIds.every((item) => typeof item === "string") ? suggestion.breakingChangeIds : [];
  if (!sameMembers(breakingOutput, breakingIds)) violations.push("breaking-change ids do not preserve the deterministic breaking classification");
  const migrationNotes = Array.isArray(suggestion.migrationNotes) ? suggestion.migrationNotes : [];
  const migrationOutputIds = [];
  for (const item of migrationNotes) {
    if (!record2(item) || typeof item.changeId !== "string" || typeof item.text !== "string") {
      violations.push("migration note is not a valid structured entry");
      continue;
    }
    migrationOutputIds.push(item.changeId);
    const fact = known.get(item.changeId);
    if (!fact) violations.push(`migration note references unknown change ${item.changeId}`);
    else if (fact.migrationRequired !== true) violations.push(`migration note invents a requirement for ${item.changeId}`);
    if (!item.text.trim() || item.text.length > 2e3) violations.push(`migration note for ${item.changeId} is empty or exceeds the safety limit`);
    if (unsafeGeneratedText(item.text)) violations.push(`migration note for ${item.changeId} contains secret-like content`);
  }
  if (!sameMembers(migrationOutputIds, migrationIds)) violations.push("migration notes do not preserve the deterministic requirements");
  if (violations.length > 0) {
    return { status: "rejected", accepted: false, violations: [...new Set(violations)] };
  }
  return { status: "accepted", accepted: true, value: suggestion, violations: [] };
}
async function suggestAiReleaseNotes(plan, config, options = {}) {
  const { tone, verbosity, ...providerOptions } = options;
  let usedFallback = false;
  const requestOptions = providerOptions.fallback ? {
    ...providerOptions,
    fallback: async (error2) => {
      usedFallback = true;
      return providerOptions.fallback(error2);
    }
  } : providerOptions;
  const result = await runOptionalAiFeature(config, releaseNotesRequest(plan, { tone, verbosity }), requestOptions);
  if (result === null) {
    return null;
  }
  if (usedFallback) {
    return result;
  }
  const reconciliation = reconcileReleaseNotes(plan, result);
  if (!reconciliation.accepted || !reconciliation.value) {
    throw new AiProviderError("AI release-notes output was rejected by deterministic reconciliation.", "malformed-output");
  }
  return reconciliation.value;
}
function renderAiReleaseNotes(suggestion, plan) {
  const facts = releaseNotesChangeFacts({ releaseChanges: plan.releaseChanges });
  const byId = new Map(facts.flatMap((fact) => fact.id ? [[fact.id, fact]] : []));
  const lines = [`# What's new in ${plan.version}`, "", suggestion.summary.trim(), ""];
  for (const [title, impact] of [["New", "new"], ["Improved", "improved"], ["Fixed", "fixed"], ["Changed", "changed"]]) {
    const entries = suggestion.highlights.filter((highlight) => highlight.impact === impact);
    if (entries.length === 0) continue;
    lines.push(`## ${title}`, "", ...entries.map((highlight) => `- ${highlight.text.trim()}`), "");
  }
  if (facts.some((fact) => fact.breaking)) {
    lines.push("## Important upgrade note", "", "Existing behavior changes in this release; review the required action before upgrading.", "");
  }
  if (suggestion.migrationRequired) {
    lines.push("## Action required", "", ...suggestion.migrationNotes.map((note) => {
      const deterministic = byId.get(note.changeId)?.migration;
      return `- ${(deterministic ?? note.text).trim()}`;
    }), "");
  }
  return `${lines.join("\n").replace(/\n{3,}/g, "\n\n").trim()}
`;
}
async function buildAiReleaseNotesPreview(plan, config, options = {}) {
  const deterministic = plan.customerNotes;
  if (!config?.enabled || config.releaseNotes !== true) {
    return { status: "disabled", deterministic };
  }
  if (!plan.releaseChanges.some(customerFacing)) {
    return { status: "not-applicable", deterministic };
  }
  try {
    const suggestion = await suggestAiReleaseNotes(plan, config, {
      ...options,
      tone: options.tone ?? config.tone,
      verbosity: options.verbosity ?? config.verbosity
    });
    if (!suggestion) {
      return { status: "unavailable", deterministic, reason: "provider" };
    }
    return { status: "generated", deterministic, suggestion, rendered: renderAiReleaseNotes(suggestion, plan) };
  } catch (error2) {
    const reason = error2 instanceof AiProviderError ? error2.kind : "transport";
    return { status: "unavailable", deterministic, reason };
  }
}

// src/action.ts
var exec2 = (0, import_node_util3.promisify)(import_node_child_process3.exec);
function channelBranchAllowed(branch, defaultBranch, configuredBranch) {
  const expectedBranch = configuredBranch?.replace(/^refs\/heads\//, "");
  return expectedBranch ? branch === expectedBranch : branch === defaultBranch;
}
function channelFromBranch(config, branch) {
  const normalizedBranch = branch.replace(/^refs\/heads\//, "");
  const match = Object.entries(config.release.channels).find(([, policy]) => policy.branch?.replace(/^refs\/heads\//, "") === normalizedBranch);
  return match ? { name: match[0], policy: match[1] } : void 0;
}
function selectedChannel(config, changes, branch, requestedChannel) {
  if (requestedChannel.trim()) {
    const requested = channelPolicy(config, requestedChannel);
    if (!requested) {
      throw new Error(`Unknown SemVerge release channel: ${requestedChannel}`);
    }
    return requested;
  }
  return releaseChannelFromLabels(changes.flatMap((change) => change.labels), config.release.channels) ?? channelFromBranch(config, branch);
}
function input(name) {
  const normalized = name.toUpperCase().replace(/\s+/g, "_");
  return process.env[`INPUT_${normalized}`]?.trim() ?? process.env[`INPUT_${normalized.replace(/-/g, "_")}`]?.trim() ?? "";
}
function setOutput(name, value) {
  const outputFile = process.env.GITHUB_OUTPUT;
  if (!outputFile) {
    return;
  }
  const delimiter = `SEMVERGE_${Date.now()}_${Math.random().toString(16).slice(2)}`;
  (0, import_node_fs.appendFileSync)(outputFile, `${name}<<${delimiter}
${value}
${delimiter}
`, "utf8");
}
function log(message) {
  process.stdout.write(`[semverge] ${message}
`);
}
function readEvent() {
  const eventPath = process.env.GITHUB_EVENT_PATH;
  if (!eventPath || !(0, import_node_fs.existsSync)(eventPath)) {
    return {};
  }
  return JSON.parse((0, import_node_fs.readFileSync)(eventPath, "utf8"));
}
function isDryRun() {
  return input("dry-run").toLowerCase() === "true";
}
function injectTestFailure(point) {
  if (process.env.SEMVERGE_TEST_FAILURE === point) {
    throw new Error(`Injected SemVerge test failure at ${point}.`);
  }
}
function localWorkspaceFile(path, ref) {
  const workspace = process.env.GITHUB_WORKSPACE;
  if (!workspace || ref !== void 0 && !/^[0-9a-f]{7,40}$/i.test(ref)) {
    return void 0;
  }
  const absolute = (0, import_node_path4.resolve)(workspace, path);
  const workspaceRelative = (0, import_node_path4.relative)(workspace, absolute);
  if (workspaceRelative === ".." || workspaceRelative.startsWith(`..${import_node_path4.sep}`) || !(0, import_node_fs.existsSync)(absolute)) {
    return void 0;
  }
  try {
    return (0, import_node_fs.statSync)(absolute).isFile() ? (0, import_node_fs.readFileSync)(absolute, "utf8") : void 0;
  } catch {
    return void 0;
  }
}
async function fileAtHead(client, path, ref) {
  return localWorkspaceFile(path, ref) ?? await client.getFile(path, ref);
}
async function localCommitFiles(sha) {
  const workspace = process.env.GITHUB_WORKSPACE;
  if (!workspace || !sha || !/^[0-9a-f]{7,40}$/i.test(sha) || !(0, import_node_fs.existsSync)((0, import_node_path4.join)(workspace, ".git"))) {
    return void 0;
  }
  try {
    const { stdout } = await exec2(`git diff-tree --no-commit-id --name-only -r -m ${sha}`, { cwd: workspace, maxBuffer: 1024 * 1024 * 2 });
    return [...new Set(stdout.split(/\r?\n/).map((path) => path.trim()).filter(Boolean))];
  } catch {
    return void 0;
  }
}
async function pullRequestChange(client, pr) {
  const localFiles = await localCommitFiles(pr.merge_commit_sha);
  return parseChange({
    title: pr.title,
    body: pr.body ?? "",
    source: "pull_request",
    number: pr.number,
    url: pr.html_url,
    labels: pr.labels.map((label) => label.name),
    mergedAt: pr.merged_at ?? void 0,
    sha: pr.merge_commit_sha ?? void 0,
    files: localFiles ?? await client.listPullRequestFiles(pr.number)
  });
}
function commitChange(commit, files) {
  return parseChange({
    title: commit.commit.message.split(/\r?\n/, 1)[0] ?? commit.commit.message,
    body: commit.commit.message,
    source: "commit",
    sha: commit.sha,
    url: commit.html_url,
    author: commit.commit.author?.name,
    mergedAt: commit.commit.author?.date,
    files
  });
}
async function limitedMap(values, limit, mapper) {
  const results = [];
  for (let index = 0; index < values.length; index += limit) {
    results.push(...await Promise.all(values.slice(index, index + limit).map(mapper)));
  }
  return results;
}
async function changesSinceTag(client, head, tag) {
  const commits = tag ? (await client.compare(tag, head)).commits : await client.listCommits(head);
  const pullRequests = /* @__PURE__ */ new Map();
  const changes = [];
  const associations = await limitedMap(commits, 8, async (commit) => ({ commit, pullRequests: await client.commitPullRequests(commit.sha) }));
  for (const { commit, pullRequests: associated } of associations) {
    if (associated.length === 0) {
      changes.push(commitChange(commit, await localCommitFiles(commit.sha)));
      continue;
    }
    for (const pr of associated) {
      if (pr.merged_at && !pullRequests.has(pr.number)) {
        pullRequests.set(pr.number, pr);
      }
    }
  }
  changes.push(...await limitedMap([...pullRequests.values()], 8, (pr) => pullRequestChange(client, pr)));
  return changes;
}
async function latestReleaseTag(client, config) {
  let selected = null;
  for (const tag of await client.listTags()) {
    const value = tag.name.startsWith(config.release.tagPrefix) ? tag.name.slice(config.release.tagPrefix.length) : tag.name;
    if (!parseVersion(value)) {
      continue;
    }
    if (!selected || compareVersions(value, selected.version) > 0) {
      selected = { name: tag.name, version: value };
    }
  }
  return selected?.name ?? null;
}
async function loadConfig(client, path, ref) {
  const content = await client.getFile(path, ref);
  return content ? parseConfig(content, path) : parseConfig("");
}
function releaseGraphMarkdown(plan) {
  const lines = ["## Release graph", ""];
  for (const { package: packageItem, plan: packagePlan, explanation } of plan.packages) {
    const directChanges = packagePlan.releaseChanges.filter((change) => !change.dependencyUpdate);
    const reasons = [];
    if (directChanges.length > 0) {
      reasons.push(`direct change: ${directChanges.map(formatChangeReference).join(", ")}`);
    }
    if (explanation.dependencies.length > 0) {
      reasons.push(`dependency update after ${explanation.dependencies.map((dependency) => `**${dependency}**`).join(", ")}`);
    }
    if (explanation.reasons.includes("fixed-workspace")) {
      reasons.push("fixed workspace: follows the shared version");
    }
    lines.push(`- **${packageItem.name}** ${packageItem.version} -> **${packagePlan.version}** \u2014 ${reasons.join("; ") || "release required by the configured strategy"}`);
  }
  if (plan.unchangedPackages.length > 0) {
    lines.push("", "## Unreleased packages", "", ...plan.unchangedPackages.map((packageItem) => {
      const reason = packageItem.private && !packageItem.releaseable ? "private package is not published in this release" : "no affected release is planned by the current strategy";
      return `- **${packageItem.name}** ${packageItem.version} \u2014 ${reason}`;
    }));
  }
  return lines;
}
function aiReleaseNotesMarkdown(previews) {
  if (previews.length === 0) {
    return [];
  }
  const lines = [
    "## AI-enhanced customer notes (review draft)",
    "",
    "These notes are advisory. The deterministic customer notes above remain authoritative until a human reviews and explicitly applies a draft.",
    ""
  ];
  for (const { packageName, preview } of previews) {
    lines.push(`### ${packageName}`, "", `- Status: **${preview.status}**`);
    if (preview.status === "generated" && preview.rendered) {
      lines.push("", "#### AI draft", "", preview.rendered.trim(), "", "#### Deterministic baseline", "", preview.deterministic.trim());
    } else {
      lines.push(`- Deterministic fallback retained: **${preview.deterministic ? "yes" : "no"}**`);
      if (preview.reason) lines.push(`- Provider status: **${preview.reason}**`);
    }
    lines.push("");
  }
  return lines;
}
function releaseFilesMarkdown(plan, config) {
  const changedFiles = [.../* @__PURE__ */ new Set([
    ...plan.versionChanges.map((change) => change.path),
    ...plan.outputs.map((output) => output.path)
  ])].sort();
  const customFiles = config.versionFiles.map((item) => item.path);
  const lines = [
    "## Release files",
    "",
    "The release commit will update:",
    ...changedFiles.length > 0 ? changedFiles.map((path) => `- \`${path}\``) : ["- No generated files."]
  ];
  if (customFiles.length > 0) {
    lines.push("", "Configured version locations:", ...customFiles.map((path) => `- [ ] Review selector for \`${path}\``));
  }
  return lines;
}
function releaseOperatorChecklist(plan, config) {
  const publicationTargets = [
    ...config.publishing.npm.enabled ? ["npm"] : [],
    ...config.publishing.python.enabled ? ["PyPI"] : [],
    ...config.publishing.rust.enabled ? ["crates.io"] : [],
    ...config.publishing.oci.enabled ? ["OCI images"] : []
  ];
  return [
    "## Operator checklist",
    "",
    `- [${plan.readiness.passed ? "x" : " "}] Readiness checks ${plan.readiness.passed ? "pass" : "are resolved before publication"}.`,
    `- [${config.versionFiles.length > 0 ? " " : "x"}] Review repository-owned version-file selectors and generated file changes.`,
    `- [${publicationTargets.length > 0 ? " " : "x"}] Confirm workflow permissions and credentials for ${publicationTargets.length > 0 ? publicationTargets.join(", ") : "the GitHub release only"}.`,
    "- [ ] Merge this pull request only after the version graph, customer notes, and recovery path are understood.",
    "",
    "If a side effect is interrupted, run `node /path/to/semverge/lib/cli.js recover <release-id>` from this repository; replace `/path/to/semverge` with the built checkout path. The transaction marker is retained in the release body."
  ];
}
function releasePrBody(plan, config, aiReleaseNotes = []) {
  const marker = JSON.stringify({ version: plan.version, manifest: config.outputs.manifest, mode: plan.mode, channel: plan.channel, promotion: plan.promotion });
  const packageLines = plan.packages.map(({ package: packageItem, plan: packagePlan }) => `- **${packageItem.name}**: ${packageItem.version} -> **${packagePlan.version}** (${packagePlan.bump}, ${packagePlan.channel}${packagePlan.promotion ? ", promotion" : ""})`);
  const notes = plan.packages.map(({ package: packageItem, plan: packagePlan }) => `### ${packageItem.name}

${packagePlan.customerNotes.trim()}`).join("\n\n");
  const lines = [
    `<!-- semverge-release ${marker} -->`,
    `# SemVerge release ${plan.version}`,
    "",
    `This ${plan.mode} release prepares version changes and release communication for ${plan.packages.length} package(s).`,
    "",
    "## Release channel",
    "",
    `- Channel: **${plan.channel}**`,
    `- Promotion: **${plan.promotion ? "yes" : "no"}**`,
    "",
    "## Package versions",
    "",
    ...packageLines,
    "",
    readinessMarkdown(plan.readiness).trim(),
    "",
    ...communicationQualityMarkdown(plan.communicationQuality ?? []),
    "",
    ...releaseGraphMarkdown(plan),
    "",
    ...releaseFilesMarkdown(plan, config),
    "",
    ...releaseOperatorChecklist(plan, config),
    "",
    "## Customer-facing notes",
    "",
    notes || "No customer-facing updates are included in this release.",
    "",
    ...aiReleaseNotesMarkdown(aiReleaseNotes),
    "",
    "---",
    "Generated by SemVerge. Merge this pull request to publish the tag and GitHub release."
  ];
  return `${lines.join("\n").trim()}
`;
}
function fileMapFromPlan(plan) {
  return Object.fromEntries(plan.outputs.map((output) => [output.path, output.content]));
}
async function runReadinessCommands(config) {
  const results = {};
  const workspace = process.env.GITHUB_WORKSPACE ?? process.cwd();
  for (const command of config.readiness.commands) {
    try {
      log(`Running readiness check: ${command.name}`);
      await exec2(command.run, { cwd: workspace, shell: process.env.ComSpec ?? "/bin/sh", maxBuffer: 1024 * 1024 * 20 });
      results[command.name] = true;
    } catch {
      results[command.name] = false;
      log(`Readiness check failed: ${command.name}`);
    }
  }
  return results;
}
async function checkLink(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1e4);
  try {
    let response = await fetch(url, { method: "HEAD", redirect: "manual", signal: controller.signal });
    if (response.status === 405 || response.status === 403) {
      response = await fetch(url, { method: "GET", redirect: "manual", signal: controller.signal });
    }
    return response.status;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
async function appendMonitoringComment(client, releaseEvent, targetCommit, config, report) {
  if (!config.health.monitoring?.comment || !targetCommit) {
    return;
  }
  const releasePullRequest = (await client.commitPullRequests(targetCommit)).find((pullRequest) => isSemVergeReleasePullRequest(pullRequest, config));
  if (!releasePullRequest) {
    log(`Could not find the SemVerge release PR for delayed monitoring of ${releaseEvent.tag_name}; no history comment was added.`);
    return;
  }
  const runId = process.env.GITHUB_RUN_ID?.trim() || targetCommit;
  const marker = `<!-- semverge-monitor ${releaseEvent.tag_name} ${runId} -->`;
  const comments = await client.listIssueComments(releasePullRequest.number);
  if (comments.some((comment) => comment.body?.includes(marker))) {
    log(`Delayed monitoring comment already exists for ${releaseEvent.tag_name} run ${runId}.`);
    return;
  }
  const markdown = postReleaseVerificationMarkdown(report).trim();
  await client.createIssueComment(releasePullRequest.number, `${marker}

${markdown}

Observed by the explicit SemVerge delayed-monitoring workflow.`);
  log(`Recorded delayed monitoring history for ${releaseEvent.tag_name} on release PR #${releasePullRequest.number}.`);
}
async function recordMonitoringCheckRun(client, releaseEvent, targetCommit, config, report) {
  if (!config.health.monitoring?.checkRun || !targetCommit) {
    return;
  }
  const name = "SemVerge delayed monitoring";
  const runId = process.env.GITHUB_RUN_ID?.trim() || targetCommit;
  const externalId = `semverge-monitor:${releaseEvent.tag_name}:${runId}`;
  const existing = await client.listCheckRuns(targetCommit, name);
  if (existing.some((checkRun) => checkRun.external_id === externalId)) {
    log(`Delayed monitoring check run already exists for ${releaseEvent.tag_name} run ${runId}.`);
    return;
  }
  const conclusion = report.status === "healthy" ? "success" : report.status === "failed" ? "failure" : "neutral";
  await client.createCheckRun({
    name,
    headSha: targetCommit,
    externalId,
    conclusion,
    title: `Delayed release monitoring: ${report.status}`,
    summary: postReleaseVerificationMarkdown(report).trim()
  });
  log(`Recorded delayed monitoring check run for ${releaseEvent.tag_name}.`);
}
async function runPostReleaseVerification(client, releaseEvent, config, options = {}) {
  const releaseDetails = await client.getReleaseByTag(releaseEvent.tag_name);
  const transactionBody = releaseDetails?.body ?? releaseEvent.body;
  const transaction = parseReleaseTransactionBody(transactionBody);
  if (transaction && /^[0-9a-f]{7,40}$/i.test(transaction.sourceCommit)) {
    config = withOverrides(await loadConfig(client, input("config") || ".semverge.yml", transaction.sourceCommit), {
      prerelease: input("prerelease"),
      artifactCommand: input("artifact-command")
    });
  }
  if (!config.health.enabled) {
    log("Post-release verification is disabled.");
    return;
  }
  injectTestFailure("post-release-verification");
  const targetCommit = releaseDetails?.target_commitish || releaseEvent.target_commitish || process.env.GITHUB_SHA || "";
  const workflowRuns = targetCommit ? await client.listWorkflowRuns(targetCommit) : [];
  const workflowObservations = workflowRuns.map((run2) => ({ name: run2.name, status: run2.status, conclusion: run2.conclusion, url: run2.html_url }));
  const links = await Promise.all(config.health.requiredLinks.map(async (url) => ({ url, status: await checkLink(url) })));
  const observation = {
    tag: releaseEvent.tag_name,
    assets: (releaseDetails?.assets ?? releaseEvent.assets ?? []).map((asset) => asset.name),
    workflows: workflowObservations,
    links
  };
  const report = evaluatePostReleaseVerification(config.health, observation);
  const markdown = postReleaseVerificationMarkdown(report);
  log(markdown.trim());
  setOutput("post-release-verification", JSON.stringify(report));
  setOutput("health", JSON.stringify(report));
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (summaryFile) {
    (0, import_node_fs.appendFileSync)(summaryFile, `${markdown}
`, "utf8");
  }
  const releaseId = releaseDetails?.id ?? releaseEvent.id;
  if (transaction && typeof releaseId === "number") {
    let next = transaction;
    if (report.status === "failed") {
      next = recordReleaseTransactionEvent(next, {
        key: `verification:${releaseEvent.tag_name}`,
        kind: "post-release-verification",
        target: releaseEvent.tag_name,
        status: "failed",
        detail: "Post-release verification reported a failed check."
      });
    } else {
      const verification = {
        key: `verification:${releaseEvent.tag_name}`,
        kind: "post-release-verification",
        target: releaseEvent.tag_name,
        detail: `Post-release verification completed with status ${report.status}.`
      };
      next = next.phase === "completed" ? recordReleaseTransactionEvent(next, verification) : advanceReleaseTransaction(next, "verified", verification);
      const workspace = process.env.GITHUB_WORKSPACE ?? process.cwd();
      if (config.plugins?.length) {
        await assertWorkspaceAtCommit(workspace, transaction.sourceCommit);
      }
      const pluginRegistry = await createPluginRegistryFromConfig(config, workspace);
      const verifyRes = await runTransactionOwnedPluginHook(
        pluginRegistry,
        "verify",
        { sourceCommit: transaction.sourceCommit, version: transaction.version, packages: [], changes: [], config },
        next,
        recordReleaseTransactionEvent
      );
      if (verifyRes.transaction) next = verifyRes.transaction;
      if (next.phase !== "completed") {
        next = advanceReleaseTransaction(next, "completed", {
          key: `completion:${releaseEvent.tag_name}`,
          kind: "release-completed",
          target: releaseEvent.tag_name,
          detail: "The release transaction has completed its configured verification steps."
        });
      }
    }
    await client.updateRelease(releaseId, {
      body: updateReleaseTransactionBody(transactionBody ?? "", next)
    });
    setOutput("transaction", JSON.stringify(next));
  }
  if (options.delayed) {
    await appendMonitoringComment(client, releaseEvent, targetCommit, config, report);
    await recordMonitoringCheckRun(client, releaseEvent, targetCommit, config, report);
  }
  if (report.status === "failed") {
    throw new Error(`Post-release verification failed for ${releaseEvent.tag_name}.`);
  }
}
async function monitorReleases(client, config, tagOverride) {
  const monitoring = config.health.monitoring;
  if (!config.health.enabled || !monitoring?.enabled) {
    log("Delayed release monitoring is disabled; no release history was changed.");
    return;
  }
  const requestedTag = tagOverride.trim();
  const releases = requestedTag ? [await client.getReleaseByTag(requestedTag)] : (await client.listReleases()).filter((release) => {
    if (release.draft === true || !versionFromReleaseTag(release.tag_name, config.release.tagPrefix)) {
      return false;
    }
    const publishedAt = release.published_at ?? release.created_at;
    const timestamp2 = publishedAt ? Date.parse(publishedAt) : Number.NaN;
    return Number.isFinite(timestamp2) && Date.now() - timestamp2 <= monitoring.windowHours * 60 * 60 * 1e3;
  });
  if (requestedTag && !releases[0]) {
    throw new Error(`SemVerge could not find the release ${requestedTag} for delayed monitoring.`);
  }
  const targets = releases.filter((release) => Boolean(release));
  if (targets.length === 0) {
    log("No published semantic release was found inside the delayed-monitoring window.");
    return;
  }
  const failures = [];
  for (const release of targets) {
    try {
      await runPostReleaseVerification(client, release, config, { delayed: true });
    } catch (error2) {
      failures.push(`${release.tag_name}: ${error2 instanceof Error ? error2.message : String(error2)}`);
    }
  }
  if (failures.length > 0) {
    throw new Error(`Delayed release monitoring failed:
${failures.join("\n")}`);
  }
}
async function prepareRelease(client, head, config, branch, defaultBranch, requestedChannel = "") {
  const baseCommit = await client.getCommit(head);
  const repositoryTree = await client.getTree(baseCommit.tree.sha);
  const allPaths = repositoryTree.filter((entry) => entry.type === "blob").map((entry) => entry.path);
  const configuredVersionPaths = new Set(config.versionFiles.map((item) => item.path));
  const manifestPaths = allPaths.filter((path) => configuredVersionPaths.has(path) || path === "package.json" || path.endsWith("/package.json") || path === "pyproject.toml" || path.endsWith("/pyproject.toml") || path === "Cargo.toml" || path.endsWith("/Cargo.toml") || path === "pnpm-workspace.yaml");
  const manifestEntries = await Promise.all(manifestPaths.map(async (path) => [path, await fileAtHead(client, path, head)]));
  const manifestFiles = Object.fromEntries(manifestEntries.flatMap(([path, content]) => content === null ? [] : [[path, content]]));
  const discovered = discoverPackages(manifestFiles, allPaths, config);
  let changes = await changesSinceTag(client, head, await latestReleaseTag(client, config));
  let channel = selectedChannel(config, changes, branch, requestedChannel);
  let effectiveConfig = channel ? withChannelPolicy(config, channel.name) : config;
  if (channel && effectiveConfig.release.tagPrefix !== config.release.tagPrefix) {
    changes = await changesSinceTag(client, head, await latestReleaseTag(client, effectiveConfig));
    channel = selectedChannel(config, changes, branch, requestedChannel) ?? channel;
    effectiveConfig = withChannelPolicy(config, channel.name);
  }
  const interfaceConfigPath = input("config") || ".semverge.yml";
  const interfaceChange = await interfaceReleaseChangeSince({
    config: agentInterfaceConfigFromContent(await client.getFile(interfaceConfigPath, head) ?? void 0, interfaceConfigPath),
    previousRef: await latestReleaseTag(client, effectiveConfig),
    currentRef: head,
    read: (path, ref) => client.getFile(path, ref),
    warn: (message) => log(message)
  });
  if (interfaceChange) {
    log(`What agents see changed since the last release: ${interfaceChange.customerSummary}`);
    changes = [...changes, interfaceChange];
  }
  const channelBranch = channel?.policy.branch?.replace(/^refs\/heads\//, "");
  if (!channelBranchAllowed(branch, defaultBranch, channelBranch)) {
    log(`Ignoring push to ${branch}; ${channel ? `${channel.name} channel requires ${channelBranch ?? defaultBranch}` : `release preparation runs on ${defaultBranch}`}.`);
    return;
  }
  const baseBranch = channelBaseBranch(config, channel?.name, defaultBranch);
  const packageOutputPaths = discovered.packages.flatMap((packageItem) => {
    const prefix = discovered.mode === "independent" && packageItem.directory ? `${packageItem.directory}/` : "";
    return Object.values(effectiveConfig.outputs).map((path) => prefix + path);
  });
  const neededPaths = [.../* @__PURE__ */ new Set([
    ...Object.keys(manifestFiles),
    "package-lock.json",
    "npm-shrinkwrap.json",
    "pnpm-lock.yaml",
    ...discovered.packages.filter((packageItem) => packageItem.ecosystem === "node" && packageItem.directory).flatMap((packageItem) => [`${packageItem.directory}/package-lock.json`, `${packageItem.directory}/npm-shrinkwrap.json`]),
    ...Object.values(effectiveConfig.outputs),
    ...packageOutputPaths,
    ...effectiveConfig.readiness.requiredFiles,
    ...effectiveConfig.readiness.tasks.flatMap((task) => task.file ? [task.file] : [])
  ])];
  const fileEntries = await Promise.all(neededPaths.map(async (path) => [path, await fileAtHead(client, path, head)]));
  const files = {
    ...manifestFiles,
    ...Object.fromEntries(fileEntries.flatMap(([path, content]) => content === null ? [] : [[path, content]]))
  };
  const availableLabels = new Set(changes.flatMap((change) => change.labels));
  const availableFiles = /* @__PURE__ */ new Set();
  for (const requiredFile of [...effectiveConfig.readiness.requiredFiles, ...effectiveConfig.readiness.tasks.flatMap((task) => task.file ? [task.file] : [])]) {
    if (files[requiredFile] !== void 0) {
      availableFiles.add(requiredFile);
    }
  }
  const workspace = process.env.GITHUB_WORKSPACE ?? process.cwd();
  if (effectiveConfig.plugins?.length) {
    await assertWorkspaceAtCommit(workspace, baseCommit.sha);
  }
  const registry = await createPluginRegistryFromConfig(effectiveConfig, workspace);
  const plan = buildWorkspaceReleasePlan({
    packages: discovered.packages,
    mode: discovered.mode,
    files,
    config: effectiveConfig,
    changes,
    readinessContext: { availableLabels, availableFiles, commandResults: await runReadinessCommands(effectiveConfig) },
    registry
  });
  setOutput("version", plan.version);
  setOutput("release-channel", plan.channel);
  setOutput("release-promotion", String(plan.promotion));
  if (!plan.hasRelease) {
    log("No release-worthy changes were found.");
    return;
  }
  log(`Planned ${plan.version} (${plan.mode}, ${plan.channel}${plan.promotion ? " promotion" : ""}) from ${plan.releaseChanges.length} change(s).`);
  if (isDryRun()) {
    log(JSON.stringify(plan, null, 2));
    return;
  }
  const aiReleaseNotes = effectiveConfig.ai?.enabled && effectiveConfig.ai.releaseNotes === true ? await Promise.all(plan.packages.map(async ({ package: packageItem, plan: packagePlan }) => ({
    packageName: packageItem.name,
    preview: await buildAiReleaseNotesPreview(packagePlan, effectiveConfig.ai)
  }))) : [];
  for (const { packageName, preview } of aiReleaseNotes) {
    if (preview.status === "unavailable") {
      log(`AI release-notes draft unavailable for ${packageName} (${preview.reason ?? "provider"}); deterministic notes were retained.`);
    }
  }
  const repository = await client.repositoryInfo();
  const entries = new Map(Object.entries(fileMapFromPlan(plan)));
  for (const change of plan.versionChanges) {
    entries.set(change.path, change.content);
  }
  const releaseTree = await client.createTree(baseCommit.tree.sha, [...entries].map(([path, content]) => ({ path, mode: "100644", type: "blob", content })));
  const commit = await client.createCommit(`chore(release): prepare ${plan.version}`, releaseTree.sha, head);
  const branchRef = `heads/${effectiveConfig.release.branch}`;
  if (await client.getRef(branchRef)) {
    await client.updateRef(branchRef, commit.sha, true);
  } else {
    await client.createRef(branchRef, commit.sha);
  }
  const titleVersion = plan.mode === "independent" ? plan.version : releaseTagName(effectiveConfig.release.tagPrefix, plan.version);
  const title = `chore(release): ${titleVersion}`;
  const body = releasePrBody(plan, effectiveConfig, aiReleaseNotes);
  const existing = (await client.listPullRequests({ state: "open", head: `${repository.owner.login}:${effectiveConfig.release.branch}`, base: baseBranch }))[0];
  const releasePr = existing ? await client.updatePullRequest(existing.number, { title, body }) : await client.createPullRequest({ title, body, head: effectiveConfig.release.branch, base: baseBranch });
  setOutput("release-pr", releasePr.html_url);
  log(`${existing ? "Updated" : "Created"} release PR: ${releasePr.html_url}`);
}
function isSemVergeReleasePullRequest(pr, config) {
  const branch = (value) => value.replace(/^refs\/heads\//, "");
  const releaseBranches = /* @__PURE__ */ new Set([
    branch(config.release.branch),
    ...Object.values(config.release.channels).flatMap((policy) => policy.releaseBranch ? [branch(policy.releaseBranch)] : [])
  ]);
  return releaseBranches.has(pr.head.ref) && /release/i.test(pr.title);
}
function independentTagName(config, packageItem) {
  const safeName = packageItem.name.replace(/^@/, "").replace(/[\\/]/g, "-");
  return `${config.release.independentTagPrefix}${safeName}@${packageItem.version}`;
}
function packageTagName(config, mode, packageItem) {
  return mode === "independent" ? independentTagName(config, packageItem) : releaseTagName(config.release.tagPrefix, packageItem.version);
}
function packageKey(packageItem, index) {
  return packageItem.id || packageItem.name || packageItem.directory || `package-${index + 1}`;
}
function packageEcosystem(packageItem) {
  return packageItem.ecosystem ?? "node";
}
function ociReleaseVersion(mode, version) {
  const normalized = version.trim();
  if (mode === "independent") {
    throw new Error("SemVerge OCI image publication requires a single or fixed workspace release; independent workspaces need package-specific image mappings.");
  }
  if (!parseVersion(normalized) || !/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}$/.test(normalized)) {
    throw new Error(`SemVerge cannot use ${version} as an OCI image tag; release-level OCI publication requires a SemVer-compatible Docker tag.`);
  }
  return normalized;
}
function initialReleaseProgress(version, sourceCommit, publishablePackages, releaseTags, artifactDigestMap, config) {
  const packageIds = publishablePackages.map(packageKey);
  const packagePublishingTargets = publishablePackages.map(packageEcosystem).filter((ecosystem) => publishConfigForEcosystem(config, ecosystem).enabled).map((ecosystem) => ecosystem === "node" ? "npm" : ecosystem);
  const ociImages = config.publishing.oci.enabled ? [...config.publishing.oci.images] : [];
  const publishingTargets = [.../* @__PURE__ */ new Set([...packagePublishingTargets, ...ociImages.map((image) => `oci:${image}`)])];
  const alreadyPublishedPackageIds = publishablePackages.filter((packageItem) => !publishConfigForEcosystem(config, packageEcosystem(packageItem)).enabled).map(packageKey);
  let transaction = createReleaseTransaction({ version, sourceCommit, packageIds, tagNames: releaseTags, publishingTargets, ociImages, alreadyPublishedPackageIds, artifactDigests: artifactDigestMap, npmEnabled: config.publishing.npm.enabled, npmProvenance: config.publishing.npm.provenance });
  transaction = advanceReleaseTransaction(transaction, "approved", { key: "approval", kind: "approval-verified", target: sourceCommit, detail: "Release PR merge commit verified." });
  transaction = advanceReleaseTransaction(transaction, "prepared", { key: "release-inputs", kind: "release-plan-prepared", target: version, detail: "Release manifest, package set, and tags validated." });
  return advanceReleaseTransaction(transaction, "built", { key: "artifact-build", kind: "artifacts-built", target: sourceCommit, detail: "Workspace and configured artifacts passed pre-publication validation." });
}
function parseReleaseProgress(body) {
  return parseReleaseTransactionBody(body);
}
function releaseBody(customerNotes, progress) {
  return releaseTransactionBody(customerNotes, progress);
}
function mergeReleaseProgress(states, expected) {
  return mergeReleaseTransactions(states, expected);
}
async function recordOciDigest(progress, image, version, idempotency) {
  if (idempotency !== "registry") {
    return progress;
  }
  try {
    const digest = await ociImageVersionDigest(image, version);
    if (digest) {
      progress.ociDigests ??= {};
      progress.ociDigests[image] = digest;
    }
  } catch (error2) {
    log(`Could not record the OCI digest for ${image}:${version}; release verification will report the digest evidence as unavailable: ${error2 instanceof Error ? error2.message : String(error2)}`);
  }
  return progress;
}
async function persistReleaseProgress(client, executions, progress, finalize = false) {
  for (const execution of executions) {
    if (execution.release.draft !== true) {
      continue;
    }
    const updated = await client.updateRelease(execution.release.id, {
      body: releaseBody(execution.customerNotes, progress),
      tag_name: execution.tag,
      ...finalize ? { draft: false } : {}
    });
    execution.release = { ...execution.release, ...updated, draft: finalize ? false : updated.draft ?? execution.release.draft ?? true };
  }
}
async function persistFinalTransactionState(client, executions, progress) {
  for (const execution of executions) {
    const updated = await client.updateRelease(execution.release.id, {
      body: updateReleaseTransactionBody(execution.release.body ?? releaseBody(execution.customerNotes, progress), progress),
      tag_name: execution.tag
    });
    execution.release = { ...execution.release, ...updated, body: updated.body ?? execution.release.body };
  }
}
function collectFiles(target, root) {
  const absolute = (0, import_node_path4.resolve)(root, target);
  const relativePath = (0, import_node_path4.relative)(root, absolute);
  if (relativePath === ".." || relativePath.startsWith(`..${import_node_path4.sep}`)) {
    throw new Error(`Artifact path must stay inside the workspace: ${target}`);
  }
  if (!(0, import_node_fs.existsSync)(absolute)) {
    throw new Error(`Expected artifact does not exist: ${target}`);
  }
  if ((0, import_node_fs.statSync)(absolute).isFile()) {
    return [absolute];
  }
  return (0, import_node_fs.readdirSync)(absolute, { withFileTypes: true }).flatMap((entry) => collectFiles((0, import_node_path4.join)(target, entry.name), root));
}
function artifactDigests(files, workspace) {
  return Object.fromEntries(files.map((file) => {
    const path = (0, import_node_path4.relative)(workspace, file).split(import_node_path4.sep).join("/");
    const digest = (0, import_node_crypto2.createHash)("sha256").update((0, import_node_fs.readFileSync)(file)).digest("hex");
    return [path, digest];
  }));
}
async function publishRelease(client, pr, config) {
  const mergeSha = pr.merge_commit_sha;
  if (!mergeSha) {
    throw new Error("The SemVerge release PR does not have a merge commit SHA.");
  }
  const manifestContent2 = await client.getFile(config.outputs.manifest, mergeSha);
  const manifest = manifestContent2 ? JSON.parse(manifestContent2) : {};
  if (manifest.channel && manifest.channel.trim().toLowerCase() !== "stable") {
    config = withChannelPolicy(config, manifest.channel);
  }
  setOutput("release-channel", manifest.channel ?? "stable");
  setOutput("release-promotion", String(manifest.promotion === true));
  if (manifest.readiness?.passed === false) {
    throw new Error("Release readiness checks are incomplete; SemVerge did not publish the release.");
  }
  let packages = manifest.packages ?? [];
  if (packages.length === 0) {
    const packageJson = await client.getFile("package.json", mergeSha);
    if (!packageJson) {
      throw new Error("The merged SemVerge release PR does not contain a release manifest or package.json.");
    }
    const value = JSON.parse(packageJson);
    if (!value || typeof value !== "object" || Array.isArray(value) || typeof value.version !== "string") {
      throw new Error("The merged package.json does not contain a valid version.");
    }
    packages = [{ id: "root", name: typeof value.name === "string" ? value.name : "root", directory: "", version: value.version, customerNotes: config.outputs.customerNotes }];
  }
  const mode = manifest.mode ?? "single";
  const publishablePackages = mode === "single" ? packages : packages.filter((packageItem) => !packageItem.private && packageItem.releaseable !== false);
  const releasePackages = mode === "fixed" ? [publishablePackages[0] ?? packages[0]].filter((packageItem) => Boolean(packageItem)) : publishablePackages;
  if (releasePackages.length === 0) {
    throw new Error("SemVerge found no packages to publish.");
  }
  const version = manifest.version ?? packages.map((packageItem) => `${packageItem.name}@${packageItem.version}`).join(", ");
  const ociConfig = config.publishing.oci;
  if (ociConfig.enabled) {
    if (ociConfig.images.length === 0) {
      throw new Error("SemVerge OCI publishing requires at least one image repository.");
    }
    if (!ociConfig.idempotency) {
      throw new Error("SemVerge requires publishing.oci.idempotency for custom commands; choose registry or declared.");
    }
    for (const image of ociConfig.images) {
      parseOciImageRepository(image);
    }
  }
  const ociVersion = ociConfig.enabled ? ociReleaseVersion(mode, version) : "";
  for (const ecosystem of ["node", "python", "rust"]) {
    const publisher = publishConfigForEcosystem(config, ecosystem);
    if (publisher.enabled && !publisher.idempotency) {
      throw new Error(`SemVerge requires publishing.${ecosystem}.idempotency for custom commands; choose registry or declared.`);
    }
  }
  assertNpmProvenanceEnvironment(config.publishing.npm);
  const publishingEnabled = ociConfig.enabled || releasePackages.some((packageItem) => publishConfigForEcosystem(config, packageEcosystem(packageItem)).enabled);
  const artifactCommand = input("artifact-command") || config.artifacts.command;
  const workspace = process.env.GITHUB_WORKSPACE ?? process.cwd();
  if (artifactCommand || config.artifacts.paths.length > 0 || publishingEnabled || config.plugins?.length) {
    await assertWorkspaceAtCommit(workspace, mergeSha);
  }
  if (artifactCommand) {
    log(`Running artifact command: ${artifactCommand}`);
    await exec2(artifactCommand, { cwd: workspace, shell: process.env.ComSpec ?? "/bin/sh", maxBuffer: 1024 * 1024 * 20 });
  }
  const artifactFiles = config.artifacts.paths.flatMap((path) => collectFiles(path, workspace));
  const artifactDigestMap = artifactDigests(artifactFiles, workspace);
  const releaseInputs = await Promise.all(releasePackages.map(async (packageItem) => {
    const tag = packageTagName(config, mode, packageItem);
    const existingTag = await client.getRef(`tags/${tag}`);
    if (existingTag && existingTag.object.sha !== mergeSha) {
      throw new Error(`Release tag ${tag} already points to ${existingTag.object.sha}, not the merged release commit ${mergeSha}.`);
    }
    const existingRelease = await client.getReleaseByTag(tag);
    const existingProgress = parseReleaseProgress(existingRelease?.body);
    if (existingRelease?.draft === true && !existingProgress) {
      throw new Error(`Draft release ${tag} is missing SemVerge transaction state; verify it before retrying.`);
    }
    if (existingRelease && existingRelease.draft !== true && existingProgress?.published !== true) {
      throw new Error(`Release ${tag} already exists outside SemVerge's transactional state; verify it before retrying.`);
    }
    const customerNotesPath = packageItem.customerNotes ?? (packageItem.directory ? `${packageItem.directory}/${config.outputs.customerNotes}` : config.outputs.customerNotes);
    const customerNotes = await client.getFile(customerNotesPath, mergeSha) ?? `Release ${packageItem.version}`;
    return { packageItem, tag, customerNotes, existingRelease, existingProgress };
  }));
  const expectedProgress = initialReleaseProgress(version, mergeSha, publishablePackages, releaseInputs.map((item) => item.tag), artifactDigestMap, config);
  let progress = mergeReleaseProgress(releaseInputs.map((item) => item.existingProgress), expectedProgress);
  const pluginRegistry = await createPluginRegistryFromConfig(config, workspace);
  const pluginContextInput = {
    sourceCommit: mergeSha,
    version,
    packages: publishablePackages.map((p) => ({ id: p.id, name: p.name, version: p.version, ecosystem: p.ecosystem ?? "node", directory: p.directory, private: p.private ?? false, releaseable: p.releaseable ?? true })),
    changes: [],
    config
  };
  const executions = [];
  const persist = async (tx) => {
    progress = tx;
    if (executions.length > 0) {
      await persistReleaseProgress(client, executions, progress);
    }
  };
  const validateRes = await runTransactionOwnedPluginHook(pluginRegistry, "validate", pluginContextInput, progress, recordReleaseTransactionEvent, persist);
  if (validateRes.transaction) progress = validateRes.transaction;
  const prepareRes = await runTransactionOwnedPluginHook(pluginRegistry, "prepare", pluginContextInput, progress, recordReleaseTransactionEvent, persist);
  if (prepareRes.transaction) progress = prepareRes.transaction;
  const buildRes = await runTransactionOwnedPluginHook(pluginRegistry, "build", pluginContextInput, progress, recordReleaseTransactionEvent, persist);
  if (buildRes.transaction) progress = buildRes.transaction;
  for (const item of releaseInputs) {
    let release = item.existingRelease;
    if (!release) {
      release = await client.createRelease({
        tag_name: item.tag,
        target_commitish: mergeSha,
        name: item.tag,
        body: releaseBody(item.customerNotes, progress),
        prerelease: Boolean(item.packageItem.version.includes("-")),
        draft: true
      });
      release = { ...release, draft: true };
    }
    executions.push({ packageItem: item.packageItem, tag: item.tag, customerNotes: item.customerNotes, release });
    progress = recordReleaseTransactionEvent(progress, {
      key: `draft:${item.tag}`,
      kind: "release-draft-prepared",
      target: item.tag,
      detail: item.existingRelease ? "Existing SemVerge draft detected; resume is safe." : "Draft GitHub release created for transactional publication."
    });
    log(`${item.existingRelease ? "Resuming" : "Prepared draft"} GitHub release for ${item.packageItem.name}: ${release.html_url}`);
  }
  await persistReleaseProgress(client, executions, progress);
  const publishRes = await runTransactionOwnedPluginHook(pluginRegistry, "publish", pluginContextInput, progress, recordReleaseTransactionEvent, persist);
  if (publishRes.transaction) progress = publishRes.transaction;
  const packageIds = new Map(publishablePackages.map((packageItem, index) => [packageKey(packageItem, index), packageItem]));
  for (const [id, packageItem] of packageIds) {
    if (progress.publishedPackages.includes(id)) {
      continue;
    }
    const packageWorkspace = packageItem.directory ? (0, import_node_path4.resolve)(workspace, packageItem.directory) : workspace;
    const ecosystem = packageEcosystem(packageItem);
    const publisher = publishConfigForEcosystem(config, ecosystem);
    if (!publisher.enabled) {
      progress.publishedPackages = [.../* @__PURE__ */ new Set([...progress.publishedPackages, id])];
      progress = recordReleaseTransactionEvent(progress, { key: `package:${id}`, kind: "package-publication-skipped", target: packageItem.name, detail: `No ${publisherName(ecosystem)} publisher is enabled for this package; SemVerge recorded it as intentionally unmanaged.` });
      await persistReleaseProgress(client, executions, progress);
      continue;
    }
    const alreadyPublished = publisher.idempotency === "registry" ? ecosystem === "node" ? await npmVersionExists(packageItem.name, packageItem.version, packageWorkspace) : ecosystem === "python" || ecosystem === "rust" ? await registryVersionExists(ecosystem, packageItem.name, packageItem.version) : false : false;
    if (alreadyPublished) {
      log(`Found ${packageItem.name}@${packageItem.version} in the ${publisherName(ecosystem)} registry; treating publication as already complete.`);
      progress.publishedPackages = [.../* @__PURE__ */ new Set([...progress.publishedPackages, id])];
      progress = recordReleaseTransactionEvent(progress, { key: `package:${id}`, kind: "package-published", target: packageItem.name, detail: `${publisherName(ecosystem)} already contains the requested version; no duplicate publish was attempted.` });
      await persistReleaseProgress(client, executions, progress);
      continue;
    }
    const publishCommand = ecosystem === "node" ? npmPublishCommand(config.publishing.npm) : publisher.command;
    log(`Publishing ${packageItem.name} with ${publisherName(ecosystem)} command.`);
    try {
      injectTestFailure("package-publish");
      await exec2(publishCommand, { cwd: packageWorkspace, shell: process.env.ComSpec ?? "/bin/sh", maxBuffer: 1024 * 1024 * 20 });
    } catch (error2) {
      progress = recordReleaseTransactionEvent(progress, { key: `package:${id}`, kind: "package-published", target: packageItem.name, status: "failed", detail: "Package publication failed; inspect runner logs before retrying." });
      await persistReleaseProgress(client, executions, progress);
      throw error2;
    }
    progress.publishedPackages = [.../* @__PURE__ */ new Set([...progress.publishedPackages, id])];
    progress = recordReleaseTransactionEvent(progress, { key: `package:${id}`, kind: "package-published", target: packageItem.name });
    await persistReleaseProgress(client, executions, progress);
  }
  if (ociConfig.enabled) {
    for (const image of ociConfig.images) {
      if (progress.publishedOciImages.includes(image)) {
        continue;
      }
      const alreadyPublished = ociConfig.idempotency === "registry" ? await ociImageVersionExists(image, ociVersion) : false;
      if (alreadyPublished) {
        log(`Found ${image}:${ociVersion} in the OCI registry; treating publication as already complete.`);
        progress.publishedOciImages = [.../* @__PURE__ */ new Set([...progress.publishedOciImages, image])];
        progress = await recordOciDigest(progress, image, ociVersion, ociConfig.idempotency);
        progress = recordReleaseTransactionEvent(progress, { key: `oci:${image}`, kind: "oci-image-published", target: `${image}:${ociVersion}`, detail: "The OCI registry already contains the requested image tag; no duplicate push was attempted." });
        await persistReleaseProgress(client, executions, progress);
        continue;
      }
      const publishCommand = renderOciPublishCommand(ociConfig.command, image, ociVersion);
      log(`Publishing OCI image ${image}:${ociVersion}.`);
      try {
        injectTestFailure("oci-publish");
        await exec2(publishCommand, { cwd: workspace, shell: process.env.ComSpec ?? "/bin/sh", maxBuffer: 1024 * 1024 * 20 });
      } catch (error2) {
        progress = recordReleaseTransactionEvent(progress, { key: `oci:${image}`, kind: "oci-image-published", target: `${image}:${ociVersion}`, status: "failed", detail: "OCI image publication failed; inspect runner logs before retrying." });
        await persistReleaseProgress(client, executions, progress);
        throw error2;
      }
      progress.publishedOciImages = [.../* @__PURE__ */ new Set([...progress.publishedOciImages, image])];
      progress = await recordOciDigest(progress, image, ociVersion, ociConfig.idempotency);
      progress = recordReleaseTransactionEvent(progress, { key: `oci:${image}`, kind: "oci-image-published", target: `${image}:${ociVersion}` });
      await persistReleaseProgress(client, executions, progress);
    }
  }
  const uploadRes = await runTransactionOwnedPluginHook(pluginRegistry, "upload", pluginContextInput, progress, recordReleaseTransactionEvent, persist);
  if (uploadRes.transaction) progress = uploadRes.transaction;
  for (const execution of executions) {
    if (execution.release.draft !== true) {
      continue;
    }
    const uploaded = new Set(progress.uploadedAssets[execution.tag] ?? []);
    const existingAssets = new Set((execution.release.assets ?? []).map((asset) => asset.name));
    for (const file of artifactFiles) {
      const assetName = (0, import_node_path4.basename)(file);
      if (existingAssets.has(assetName)) {
        uploaded.add(assetName);
        progress = recordReleaseTransactionEvent(progress, { key: `asset:${execution.tag}:${assetName}`, kind: "asset-detected", target: assetName, detail: "Release already contains this asset; no duplicate upload was attempted." });
        log(`Release artifact already attached for ${execution.tag}: ${assetName}`);
        continue;
      }
      try {
        injectTestFailure("asset-upload");
        await client.uploadReleaseAsset(execution.release, file);
      } catch (error2) {
        progress = recordReleaseTransactionEvent(progress, { key: `asset:${execution.tag}:${assetName}`, kind: "asset-uploaded", target: assetName, status: "failed", detail: "Release asset upload failed; inspect runner logs before retrying." });
        await persistReleaseProgress(client, executions, progress);
        throw error2;
      }
      uploaded.add(assetName);
      log(`Uploaded release artifact for ${execution.tag}: ${assetName}`);
      progress.uploadedAssets[execution.tag] = [...uploaded];
      progress = recordReleaseTransactionEvent(progress, { key: `asset:${execution.tag}:${assetName}`, kind: "asset-uploaded", target: assetName });
      await persistReleaseProgress(client, executions, progress);
    }
    progress.uploadedAssets[execution.tag] = [...uploaded];
  }
  progress.ready = true;
  progress = recordReleaseTransactionEvent(progress, { key: "release-ready", kind: "release-ready", target: version, detail: "All package, OCI image, and release asset steps completed." });
  await persistReleaseProgress(client, executions, progress);
  progress.published = true;
  progress = advanceReleaseTransaction(progress, "published", { key: "release-published", kind: "release-published", target: version, detail: "All transactional side effects completed; GitHub release drafts are being finalized." });
  injectTestFailure("release-finalize");
  await persistReleaseProgress(client, executions, progress, true);
  const announceRes = await runTransactionOwnedPluginHook(pluginRegistry, "announce", pluginContextInput, progress, recordReleaseTransactionEvent, persist);
  if (announceRes.transaction) progress = announceRes.transaction;
  if (mode === "independent") {
    const versions = publishablePackages.map((packageItem) => packageItem.version).filter((value) => parseVersion(value));
    const anchor = versions.sort((left, right) => (parseVersion(right)?.major ?? 0) - (parseVersion(left)?.major ?? 0) || (parseVersion(right)?.minor ?? 0) - (parseVersion(left)?.minor ?? 0) || (parseVersion(right)?.patch ?? 0) - (parseVersion(left)?.patch ?? 0))[0];
    if (anchor) {
      const anchorTag = releaseTagName(config.release.tagPrefix, anchor);
      try {
        const existingAnchor = await client.getRef(`tags/${anchorTag}`);
        if (!existingAnchor) {
          await client.createRef(`tags/${anchorTag}`, mergeSha);
          progress = recordReleaseTransactionEvent(progress, { key: `tag:${anchorTag}`, kind: "anchor-tag-created", target: anchorTag, detail: "Independent release anchor tag created at the merged release commit." });
        } else if (existingAnchor.object.sha !== mergeSha) {
          throw new Error(`Release anchor tag ${anchorTag} already points to a different commit.`);
        } else {
          progress = recordReleaseTransactionEvent(progress, { key: `tag:${anchorTag}`, kind: "anchor-tag-detected", target: anchorTag, detail: "Independent release anchor tag already points to the merged release commit." });
        }
      } catch (error2) {
        progress = recordReleaseTransactionEvent(progress, { key: `tag:${anchorTag}`, kind: "anchor-tag-created", target: anchorTag, status: "failed", detail: "Independent release anchor tag could not be created or did not point to the merged release commit." });
        try {
          await persistFinalTransactionState(client, executions, progress);
        } catch {
          log(`Could not persist the failed anchor-tag state for ${anchorTag}; inspect the release body and runner logs before retrying.`);
        }
        throw error2;
      }
      await persistFinalTransactionState(client, executions, progress);
    }
  }
  if (!config.health.enabled) {
    progress = advanceReleaseTransaction(progress, "completed", {
      key: "transaction-completed",
      kind: "release-completed",
      target: version,
      detail: "Post-release verification is disabled; all configured transactional steps completed."
    });
    await persistFinalTransactionState(client, executions, progress);
    setOutput("transaction", JSON.stringify(progress));
  }
  if (config.health.enabled) {
    for (const execution of executions) {
      await runPostReleaseVerification(client, execution.release, config);
    }
  }
  setOutput("version", version);
  setOutput("release-url", JSON.stringify(executions.map((execution) => ({ tag: execution.tag, url: execution.release.html_url }))));
  log("Published all transactional release drafts.");
}
async function run() {
  const token = input("github-token") || process.env.GITHUB_TOKEN || "";
  const repository = process.env.GITHUB_REPOSITORY;
  if (!repository) {
    throw new Error("GITHUB_REPOSITORY is required.");
  }
  const client = new GitHubClient(token, repository);
  const eventName = process.env.GITHUB_EVENT_NAME ?? "";
  const event = readEvent();
  const configPath = input("config") || ".semverge.yml";
  const pullRequestMergeSha = "pull_request" in event ? event.pull_request?.merge_commit_sha ?? void 0 : void 0;
  const releaseTarget = "release" in event ? event.release?.target_commitish ?? void 0 : void 0;
  const ref = pullRequestMergeSha || releaseTarget || ("after" in event ? event.after : void 0) || process.env.GITHUB_SHA || "HEAD";
  const config = withOverrides(await loadConfig(client, configPath, ref), {
    prerelease: input("prerelease"),
    artifactCommand: input("artifact-command")
  });
  const requestedChannel = input("release-channel");
  if (eventName === "release" && "release" in event && event.release && event.action === "published") {
    await runPostReleaseVerification(client, event.release, config);
    return;
  }
  if (eventName === "pull_request" && "pull_request" in event && event.pull_request && event.action === "closed" && event.pull_request.merged && isSemVergeReleasePullRequest(event.pull_request, config)) {
    await publishRelease(client, event.pull_request, config);
    return;
  }
  if (eventName === "schedule" || eventName === "workflow_dispatch") {
    if (requestedChannel) {
      const repositoryInfo2 = await client.repositoryInfo();
      const configuredRef = process.env.GITHUB_REF_NAME || process.env.GITHUB_REF || repositoryInfo2.default_branch;
      const branch2 = configuredRef.replace(/^refs\/heads\//, "");
      const head = process.env.GITHUB_SHA?.trim();
      if (!head) {
        throw new Error("GITHUB_SHA is required for scheduled or manually dispatched channel preparation.");
      }
      await prepareRelease(client, head, config, branch2, repositoryInfo2.default_branch, requestedChannel);
    } else {
      await monitorReleases(client, config, input("monitor-tag"));
    }
    return;
  }
  if (eventName !== "push") {
    log(`Ignoring event ${eventName || "unknown"}; SemVerge runs on pushes, merged pull requests, and published releases.`);
    return;
  }
  const repositoryInfo = await client.repositoryInfo();
  const push2 = event;
  const expectedRef = `refs/heads/${repositoryInfo.default_branch}`;
  const channelRefs = Object.values(config.release.channels).flatMap((policy) => policy.branch ? [`refs/heads/${policy.branch.replace(/^refs\/heads\//, "")}`] : []);
  const allowedRefs = /* @__PURE__ */ new Set([expectedRef, ...channelRefs]);
  if (push2.ref && !allowedRefs.has(push2.ref)) {
    log(`Ignoring push to ${push2.ref}; release preparation runs on ${expectedRef}.`);
    return;
  }
  if (push2.after) {
    const mergedPullRequests = await client.commitPullRequests(push2.after);
    if (mergedPullRequests.some((pullRequest) => pullRequest.merged_at && isSemVergeReleasePullRequest(pullRequest, config))) {
      log("Ignoring push for a merged SemVerge release PR; the closed-pull-request event owns publication.");
      return;
    }
  }
  const branch = (push2.ref ?? process.env.GITHUB_REF_NAME ?? expectedRef.replace(/^refs\/heads\//, "")).replace(/^refs\/heads\//, "");
  await prepareRelease(client, push2.after || process.env.GITHUB_SHA || "", config, branch, repositoryInfo.default_branch, requestedChannel);
}
if (process.env.NODE_ENV !== "test") {
  run().catch((error2) => {
    process.stderr.write(`[semverge] ${error2 instanceof Error ? error2.stack ?? error2.message : String(error2)}
`);
    process.exitCode = 1;
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  channelBranchAllowed,
  channelFromBranch,
  isSemVergeReleasePullRequest,
  run
});
//# sourceMappingURL=index.cjs.map
