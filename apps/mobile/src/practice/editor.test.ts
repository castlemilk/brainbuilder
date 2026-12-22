import { indentCode, insertCode } from "./editor";

it("wraps a selected expression and positions the cursor before the closing token", () => {
  expect(insertCode({ code: "return value;", selection: { start: 7, end: 12 } }, "(", ")")).toEqual({ code: "return (value);", selection: { start: 13, end: 13 } });
  expect(insertCode({ code: "", selection: { start: 0, end: 0 } }, "{", "}")).toEqual({ code: "{}", selection: { start: 1, end: 1 } });
});
it("indents selected lines while excluding the next line when the selection ends at its start", () => {
  const original = { code: "one\ntwo\nthree", selection: { start: 0, end: 8 } };
  const indented = indentCode(original);
  expect(indented.code).toBe("  one\n  two\nthree");
  expect(indented.selection).toEqual({ start: 2, end: 12 });
  expect(indentCode(indented, true)).toEqual(original);
});
it("outdents a cursor inside indentation without producing a negative selection", () => {
  expect(indentCode({ code: "  value\n\tnext", selection: { start: 1, end: 1 } }, true)).toEqual({ code: "value\n\tnext", selection: { start: 0, end: 0 } });
});
