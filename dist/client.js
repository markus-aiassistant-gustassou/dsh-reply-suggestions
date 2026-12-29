window.__ModuleLoader__.load({
  id: "dsh-reply-suggestions",
  factory(require) {
    var module = { exports: {} };
    var exports = module.exports;
    (function (module, exports, require) {
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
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

// src/client/entry.ts
var entry_exports = {};
__export(entry_exports, {
  FIELDS: () => FIELDS,
  apply: () => apply,
  dictionaries: () => dictionaries,
  helpers: () => helpers,
  inject: () => inject
});
module.exports = __toCommonJS(entry_exports);

// src/client/chips.ts
var React = __toESM(require("react"), 1);
var import_client = require("@deepseek-ai/dsh-client-ui-primitives/client");

// src/types.ts
var SUGGESTION_FENCE = "dsh-suggestions";

// src/parse.ts
var LABEL_LIMIT = 48;
function cleanText(value) {
  return value.replace(/\s+/gu, " ").trim();
}
function shortLabel(text) {
  const cleaned = cleanText(text);
  if (cleaned.length <= LABEL_LIMIT) return cleaned;
  const cut = cleaned.slice(0, LABEL_LIMIT);
  const lastSpace = cut.lastIndexOf(" ");
  const base = lastSpace > 12 ? cut.slice(0, lastSpace) : cut.trimEnd();
  return `${base.trimEnd()}\u2026`;
}

// src/click.ts
function planSuggestionClick(input) {
  if (input.phase !== "plain") return { action: "disabled" };
  const suggestion = input.suggestion.trim();
  if (suggestion === "") return { action: "disabled" };
  const draft = input.draft;
  if (draft.trim() === "") {
    return input.attachmentCount === 0 ? { action: "send", draft: suggestion } : { action: "fill", draft: suggestion };
  }
  return { action: "fill", draft: `${draft.replace(/\s+$/u, "")}

${suggestion}` };
}

// src/client/chips.ts
var h = React.createElement;
var containerStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(168px, 100%), 1fr))",
  gap: "10px",
  marginTop: "10px"
};
var buttonStyle = {
  minHeight: "52px",
  padding: "12px 16px",
  borderRadius: "var(--dsw-radius-lg)",
  backgroundColor: "color-mix(in srgb, var(--dsw-specific-menu) 70%, #000)",
  color: "var(--dsw-alias-label-primary)",
  textAlign: "left",
  whiteSpace: "normal",
  overflowWrap: "anywhere"
};
function suggestionViewOf(item) {
  if (typeof item === "string") {
    const text2 = item.replace(/\s+/gu, " ").trim();
    return text2 === "" ? void 0 : { label: shortLabel(text2), text: text2 };
  }
  if (item === null || typeof item !== "object") return void 0;
  const record = item;
  const text = typeof record.text === "string" ? record.text.replace(/\s+/gu, " ").trim() : "";
  if (text === "") return void 0;
  const label = typeof record.label === "string" && record.label.trim() !== "" ? record.label.replace(/\s+/gu, " ").trim() : shortLabel(text);
  return { label, text };
}
function normalizeView(value) {
  if (value === null || typeof value !== "object") return null;
  const record = value;
  const turn = record.turn;
  if (typeof turn !== "number" || !Number.isInteger(turn) || turn < 0) return null;
  if (!Array.isArray(record.suggestions)) return null;
  const seen = /* @__PURE__ */ new Set();
  const suggestions = [];
  for (const item of record.suggestions) {
    const suggestion = suggestionViewOf(item);
    if (suggestion === void 0 || seen.has(suggestion.text)) continue;
    seen.add(suggestion.text);
    suggestions.push(suggestion);
    if (suggestions.length >= 3) break;
  }
  return suggestions.length > 0 ? { turn, suggestions } : null;
}
function hasClosingAssistant(turn) {
  const data = turn.data?.get("turn-tail");
  return data?.closing !== null && data?.closing !== void 0;
}
function ReplySuggestionsTail(props) {
  const view = normalizeView(props.useProjection("replySuggestions"));
  const turn = props.turn;
  if (view === null || turn.turn !== view.turn || turn.end === void 0 || turn.end === null || !hasClosingAssistant(turn)) {
    return null;
  }
  const input = props.useInput((state) => state);
  const busy = input.phase !== "plain";
  const choose = (suggestion) => {
    const plan = planSuggestionClick({
      draft: input.draft,
      attachmentCount: input.attachmentIds.length,
      phase: input.phase,
      suggestion
    });
    if (plan.action === "disabled" || props.inputActions === void 0) return;
    props.inputActions.setDraft(plan.draft);
    if (plan.action === "send") props.inputActions.submit();
  };
  return h(
    "div",
    {
      role: "group",
      "aria-label": props.t("groupLabel"),
      "data-reply-suggestions": String(view.turn),
      style: containerStyle
    },
    ...view.suggestions.map((suggestion) => h(import_client.Button, {
      key: suggestion.text,
      type: "button",
      variant: "outline",
      size: "md",
      disabled: busy,
      title: suggestion.text,
      onClick: () => choose(suggestion.text),
      style: buttonStyle
    }, suggestion.label))
  );
}
function HiddenSuggestionBlock() {
  return null;
}

// src/client/locales.ts
var en = {
  groupLabel: "Suggested replies"
};
var pt = {
  groupLabel: "Respostas sugeridas"
};
var es = {
  groupLabel: "Respuestas sugeridas"
};
var zh = {
  groupLabel: "\u5EFA\u8BAE\u7684\u56DE\u590D"
};
var dictionaries = {
  en,
  pt,
  es,
  zh
};

// src/client/entry.ts
var NS = "replySuggestions";
var inject = ["slots", "locale"];
function apply(ctx) {
  ctx.effect?.(() => ctx.locale.register(NS, dictionaries), "reply-suggestions: dicion\xE1rios");
  ctx.slots.inject("conversation.chat.turnTail", () => ctx.slots.register({
    name: "conversation.chat.turnTail",
    id: "dsh-reply-suggestions",
    order: 100,
    locale: NS
  }, ReplySuggestionsTail));
  ctx.slots.inject("conversation.chat.markdown.fence", () => ctx.slots.register({
    name: "conversation.chat.markdown.fence",
    key: SUGGESTION_FENCE,
    id: "dsh-reply-suggestions/block"
  }, HiddenSuggestionBlock));
}
var FIELDS = [];
var helpers = {
  dictionaries,
  FIELDS,
  planSuggestionClick,
  ReplySuggestionsTail,
  HiddenSuggestionBlock
};

    })(module, exports, require);
    return { ...module.exports };
  },
});
