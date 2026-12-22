import { fireEvent } from "@testing-library/react";

/** Reads a lesson to its end by pressing the key a person would, a section at a time. */
export function openAll() {
  for (let i = 0; i < 40; i += 1) {
    const key = document.querySelector<HTMLButtonElement>(".ck-on button");
    if (!key) return;
    fireEvent.click(key);
  }
  throw new Error("The lesson never ended");
}
