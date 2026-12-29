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
  display: "flex",
  flexWrap: "wrap",
  gap: "8px",
  marginTop: "8px"
};
var buttonStyle = {
  flex: "1 1 220px",
  minHeight: "44px",
  textAlign: "left",
  whiteSpace: "normal",
  overflowWrap: "anywhere"
};
function normalizeView(value) {
  if (value === null || typeof value !== "object") return null;
  const record = value;
  const turn = record.turn;
  if (typeof turn !== "number" || !Number.isInteger(turn) || turn < 0) return null;
  if (!Array.isArray(record.suggestions)) return null;
  const suggestions = record.suggestions.filter((item) => typeof item === "string" && item.trim() !== "").slice(0, 3);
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
      key: suggestion,
      type: "button",
      variant: "outline",
      size: "md",
      disabled: busy,
      onClick: () => choose(suggestion),
      style: buttonStyle
    }, suggestion))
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

// src/types.ts
var SUGGESTION_FENCE = "dsh-suggestions";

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
