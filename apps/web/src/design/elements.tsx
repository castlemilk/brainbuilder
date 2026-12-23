// Gamma Task check adapted for study choices. Provenance: docs/design-system/gamma-task-check.json.
import { useId, useState, type InputHTMLAttributes } from "react";
import { nextHintIds, type HintItem } from "@brainbuilder/design-system";
import { Check, ChevronRight } from "./icons/glyphs";

export type TaskCheckProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "onChange" | "children"
> & {
  label: string;
  detail?: string;
  onCheckedChange?: (checked: boolean) => void;
};

/** HTML checkbox with a deliberate selection response. */
export function TaskCheck({
  label,
  detail,
  checked,
  defaultChecked = false,
  onCheckedChange,
  id,
  className = "",
  ...inputProps
}: TaskCheckProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [internalChecked, setInternalChecked] = useState(
    Boolean(defaultChecked),
  );
  const isChecked = checked ?? internalChecked;
  return (
    <label
      className={`bb-task-check ${isChecked ? "is-checked" : ""} ${className}`}
      htmlFor={inputId}
    >
      <input
        {...inputProps}
        id={inputId}
        type="checkbox"
        aria-label={inputProps["aria-label"] ?? label}
        aria-describedby={[inputProps["aria-describedby"],detail ? `${inputId}-detail` : undefined].filter(Boolean).join(" ") || undefined}
        checked={isChecked}
        onChange={(event) => {
          if (checked === undefined) setInternalChecked(event.target.checked);
          onCheckedChange?.(event.target.checked);
        }}
      />
      <span className="bb-task-check-box" aria-hidden="true">
        <Check size={15} strokeWidth={3} />
      </span>
      <span className="bb-task-check-copy">
        <span className="bb-task-check-label">{label}</span>
        {detail && <span id={`${inputId}-detail`} className="bb-task-check-detail">{detail}</span>}
      </span>
    </label>
  );
}

/** Gamma Disclosure stack, constrained to readable supporting hints on both platforms. */
export function HintDisclosure({ items, mode = "single", defaultOpen = [], openIds, collapsible = true, onOpenChange }: { items: readonly HintItem[]; mode?: "single" | "multiple"; defaultOpen?: string[]; openIds?: string[]; collapsible?: boolean; onOpenChange?: (ids: string[]) => void }) {
  const id = useId(), [internal,setInternal] = useState(defaultOpen);
  const current = openIds ?? internal;
  function toggle(itemId: string) {
    const next = nextHintIds(current,itemId,mode,collapsible);
    if (openIds === undefined) setInternal(next);
    onOpenChange?.(next);
  }
  return <div className="bb-hints">{items.map((item,index) => {
    const expanded=current.includes(item.id),trigger=`${id}-trigger-${index}`,panel=`${id}-panel-${index}`;
    return <section className="bb-hint" key={item.id} data-expanded={expanded}><h3><button type="button" id={trigger} aria-controls={panel} aria-expanded={expanded} onClick={()=>toggle(item.id)}><span>{item.title}</span><ChevronRight size={18} aria-hidden="true"/></button></h3><div id={panel} className="bb-hint-panel" role="region" aria-labelledby={trigger} aria-hidden={!expanded} inert={!expanded}><div><p>{item.content}</p></div></div></section>;
  })}</div>;
}
