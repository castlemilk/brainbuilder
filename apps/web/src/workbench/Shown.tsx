import { Fragment } from "react";
import { shownValue } from "./work";

type Tree = { value: unknown; left: Tree | null; right: Tree | null };
const isTree = (value: unknown): value is Tree => typeof value === "object" && value !== null && "value" in value && "left" in value && "right" in value;
type Placed = { text: string; column: number; row: number; above?: Placed };
/** Left to right, the way it's read. A big one gives nothing back, because its drawing wouldn't fit on a page. */
function place(root: Tree): Placed[] | undefined {
  const all: Placed[] = [];
  const add = (tree: Tree | null, row: number, above?: Placed) => {
    if (!tree || row > 5 || all.length > 15) { if (tree) all.length = 99; return; }
    const one: Placed = { text: typeof tree.value === "string" ? tree.value : shownValue(tree.value), column: 0, row, above };
    add(tree.left, row + 1, one); one.column = all.push(one) - 1; add(tree.right, row + 1, one);
  };
  add(root, 0);
  return all.length > 15 ? undefined : all;
}
/** Said out loud as what's under what, since nobody can listen to a drawing. */
const said = ({ value, left, right }: Tree): string => { const under = [left && `left ${said(left)}`, right && `right ${said(right)}`].filter(Boolean); return `${shownValue(value)}${under.length ? ` (${under.join(", ")})` : ""}`; };

function TreePicture({ tree, placed }: { tree: Tree; placed: readonly Placed[] }) {
  const wide = Math.max(30, ...placed.map((one) => one.text.length * 9 + 14)), across = wide + 5, down = 48;
  const x = (one: Placed) => one.column * across + wide / 2 + 2, y = (one: Placed) => one.row * down + 17, width = placed.length * across, height = Math.max(...placed.map((one) => one.row)) * down + 34;
  return <span className="wb-tree" role="img" aria-label={`A tree: ${said(tree)}`} tabIndex={width > 280 ? 0 : undefined}><svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
    {placed.map((one) => one.above && <line key={one.column} x1={x(one.above)} y1={y(one.above)} x2={x(one)} y2={y(one)} />)}
    {placed.map((one) => <g key={one.column}><rect x={x(one) - wide / 2} y={y(one) - 15} width={wide} height={30} rx={15} /><text x={x(one)} y={y(one) + 5}>{one.text}</text></g>)}
  </svg></span>;
}

/** What goes in or comes out. A tree is drawn, because written down it's nearly all brackets. */
export function Shown({ values }: { values: readonly unknown[] }) {
  return <>{values.map((value, i) => { const placed = isTree(value) ? place(value) : undefined; return <Fragment key={i}>{i > 0 && " and "}{placed ? <TreePicture tree={value as Tree} placed={placed} /> : <code>{shownValue(value)}</code>}</Fragment>; })}</>;
}
