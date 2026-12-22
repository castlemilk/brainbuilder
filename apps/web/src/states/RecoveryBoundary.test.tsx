import { render,screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach,describe,it,expect,vi } from "vitest";
import { RecoveryBoundary } from "./RecoveryBoundary";
afterEach(()=>vi.restoreAllMocks());
describe("screen recovery",()=>{
 it("recovers a rendering failure without clearing saved data or showing raw error details",async()=>{vi.spyOn(console,"error").mockImplementation(()=>{});let broken=true;function Screen(){if(broken)throw Error("private stack detail");return <p>Screen recovered</p>;}localStorage.setItem("recovery-test","keep");const user=userEvent.setup();render(<RecoveryBoundary><Screen/></RecoveryBoundary>);expect(screen.getByRole("heading",{name:"Try again"})).toBeInTheDocument();expect(screen.queryByText(/private stack/)).not.toBeInTheDocument();expect(screen.getByRole("link",{name:"Email support"})).toHaveAttribute("href",expect.stringContaining("mailto:ben.ebsworth@gmail.com"));broken=false;await user.click(screen.getByRole("button",{name:"Try again"}));expect(screen.getByText("Screen recovered")).toBeInTheDocument();expect(localStorage.getItem("recovery-test")).toBe("keep");});
 it("keeps a persistent failure recoverable instead of looping or clearing data",async()=>{vi.spyOn(console,"error").mockImplementation(()=>{});function Screen(){throw Error("still broken");return null;}const user=userEvent.setup();render(<RecoveryBoundary><Screen/></RecoveryBoundary>);await user.click(screen.getByRole("button",{name:"Try again"}));expect(screen.getByRole("link",{name:"Email support"})).toBeInTheDocument();});
});
