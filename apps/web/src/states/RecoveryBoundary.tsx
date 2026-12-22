import { Component, Fragment, type ReactNode } from "react";
import { screenStates, supportEmail } from "@brainbuilder/learning-model";
import { ScreenState } from "./ScreenState";

export class RecoveryBoundary extends Component<{ children: ReactNode }, { failed: boolean; attempt: number }> {
  state = { failed: false, attempt: 0 };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return <Fragment key={this.state.attempt}>{this.props.children}</Fragment>;
    return (
      <main className="today-shell app-recovery">
        <div>
          <div className="app-recovery-brand">brainbuilder</div>
          <ScreenState kind="error" {...screenStates.screenError} headingLevel={1}
            action={{
              label: "Try again",
              onAction: () => this.setState(s => ({ failed: false, attempt: s.attempt + 1 })),
            }}
            secondary={{ label: "Email support", href: `mailto:${supportEmail}?subject=Brainbuilder%20support` }}
          />
          <p>Support: {supportEmail}</p>
        </div>
      </main>
    );
  }
}
