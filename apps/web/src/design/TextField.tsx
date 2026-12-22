import { useId, type InputHTMLAttributes, type RefObject } from "react";
export function TextField({ label, description, error, inputRef, id, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; description?: string; error?: string; inputRef?: RefObject<HTMLInputElement | null> }) {
  const generated=useId(),inputId=id??generated,messageId=`${inputId}-message`;
  return <div className="bb-field"><label htmlFor={inputId}>{label}</label><input {...props} ref={inputRef} id={inputId} aria-invalid={error ? true : props["aria-invalid"]} aria-describedby={[props["aria-describedby"],(error||description)?messageId:undefined].filter(Boolean).join(" ")||undefined}/>{(error||description)&&<p id={messageId} className="bb-field-message" role={error?"status":undefined}>{error||description}</p>}</div>;
}
