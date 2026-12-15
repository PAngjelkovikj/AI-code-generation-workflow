import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Remove rendered components after every test (globals are not enabled).
afterEach(() => {
  cleanup();
});
