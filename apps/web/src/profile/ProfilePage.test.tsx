import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfilePage } from "./ProfilePage";

it("continues to the learner's next steps without forcing a specific lesson", async () => {
  const onNavigate = vi.fn();
  render(
    <ProfilePage
      profile={{ name: "Jordan", email: "jordan@example.com", objectiveIds: ["daily-habit"] }}
      notice={{ text: "", error: false }}
      onSave={vi.fn()}
      onNavigate={onNavigate}
    />,
  );
  const link = screen.getByRole("link", { name: "Continue learning" });
  expect(link).toHaveAttribute("href", "/learn");
  await userEvent.setup().click(link);
  expect(onNavigate).toHaveBeenCalledWith("/learn");
});
