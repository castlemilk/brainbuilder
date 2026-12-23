import { parser } from "@lezer/javascript";
import { Misspelt } from "./reader";

/**
 * TypeScript is JavaScript with notes about types. This rubs the notes out and leaves everything else where it was, so
 * line numbers still match, and the JavaScript runner can do the rest. It doesn't check that the types are right.
 */
const notes = new Set(["TypeAnnotation", "TypeParamList", "TypeArgList", "InterfaceDeclaration", "TypeAliasDeclaration", "Privacy", "Optional", "AmbientDeclaration", "TypePredicate"]);
const words = new Set(["readonly", "abstract", "override", "declare"]);
const cannot: Record<string, string> = { EnumDeclaration: "an enum", NamespaceDeclaration: "a namespace", Decorator: "a decorator" };
const typed = parser.configure({ dialect: "ts" });

export function plainFrom(code: string): string {
  const gone: [number, number][] = [], lineOf = (at: number) => code.slice(0, at).split("\n").length;
  typed.parse(code).iterate({
    enter(node) {
      if (cannot[node.name]) throw new Misspelt(`This page can't step through ${cannot[node.name]} yet.`, { line: lineOf(node.from) });
      if (notes.has(node.name)) { gone.push([node.from, node.to]); return false; }
      if (words.has(node.name)) { gone.push([node.from, node.to]); return false; }
      if (node.name === "ParamList" && node.node.parent?.name === "MethodDeclaration") for (let one = node.node.firstChild; one; one = one.nextSibling) if (one.name === "Privacy" || one.name === "readonly") throw new Misspelt("This page can't step through that short way of making a field. Write the field above, and set it in the constructor.", { line: lineOf(one.from) });
      // `value as Kind`, `value satisfies Kind`
      if (node.name === "as" || node.name === "satisfies") { const whole = node.node.parent!; gone.push([node.from, whole.to]); return false; }
      if (node.name === "LogicOp" && code.slice(node.from, node.to) === "!" && node.node.parent?.name !== "UnaryExpression") gone.push([node.from, node.to]);
      if (node.name === "ClassDeclaration" || node.name === "ClassExpression") for (let one = node.node.firstChild; one; one = one.nextSibling) if (one.name === "implements") { let end = one.nextSibling; while (end && end.name !== "ClassBody") end = end.nextSibling; gone.push([one.from, end?.from ?? one.to]); }
      return undefined;
    },
  });
  let out = code;
  for (const [from, to] of gone) out = out.slice(0, from) + out.slice(from, to).replace(/[^\n]/g, " ") + out.slice(to);
  return out;
}
