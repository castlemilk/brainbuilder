import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterEach } from "vitest";

// How long to wait for something to show. The usual second is too short for a page fetched when it's opened, on a busy runner.
configure({ asyncUtilTimeout: 10_000 });

afterEach(() => {
  cleanup();
});
