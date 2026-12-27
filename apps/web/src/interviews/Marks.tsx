import { marks, type MarkId, type Marked } from "@brainbuilder/courseware/kit";

/** Four things to mark from 1 to 4. Used by somebody marking themselves, and by whoever's playing the interviewer. */
export function Marks({ given, onMark }: { given: Partial<Marked>; onMark: (id: MarkId, mark: number) => void }) {
  return <div className="iv-marks">{marks.map((one) => <fieldset key={one.id}><legend>{one.name}</legend>
    <div>{[1, 2, 3, 4].map((mark) => <label key={mark}><input type="radio" name={`mark-${one.id}`} checked={given[one.id] === mark} onChange={() => onMark(one.id, mark)} /><span><span className="sr-only">{one.name} </span>{mark}</span></label>)}</div>
    <p><span><strong>1</strong> {one.from}</span><span><strong>4</strong> {one.to}</span></p></fieldset>)}</div>;
}
export const allMarked = (given: Partial<Marked>): given is Marked => marks.every((one) => given[one.id] !== undefined);
