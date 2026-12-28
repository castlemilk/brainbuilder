import { everyTime, patterns, recaps } from "@brainbuilder/courseware/kit";
import { useEffect } from "react";
import { RouteLink } from "../components/RouteLink";
import { ActionLink } from "../design/components";
import { Rich } from "../design/course";
import { ArrowRight } from "../design/icons/glyphs";
import type { Navigate } from "../lib/navigation";
import { Sheet } from "./Sheet";
import { interviewsHref } from "./store";

/** Everything worth reading again the night before, and nothing new. */
export function RecapPage({ onNavigate }: { onNavigate: Navigate }) {
  useEffect(() => { document.title = "The night before — Brainbuilder"; }, []);
  return <Sheet back={{ href: interviewsHref, label: "Back to the interview course" }} steps={1} current={0} label="Part" onNavigate={onNavigate}>
    <div className="iv-ask"><div><h1 tabIndex={-1}>The night before</h1><p>Nothing here is new. Read it through once, then get some sleep.</p></div>
      <section className="ck-task"><h2>Whatever they ask</h2><ol className="wb-steps">{everyTime.map((one) => <li key={one}><Rich>{one}</Rich></li>)}</ol></section>
      <section aria-labelledby="iv-recap"><h2 id="iv-recap">Every approach</h2><p>Cover up the name, and see if you can say it from what you’d hear.</p>
        <ul className="iv-recap">{patterns.map((one) => { const { hear, cost, careful } = recaps[one.id]; return <li key={one.id} className="ck-task"><h3>{one.name}</h3>
          <dl className="iv-notes"><div><dt>You’d hear</dt><dd><Rich>{hear}</Rich></dd></div><div><dt>It costs</dt><dd><Rich>{cost}</Rich></dd></div><div><dt>Watch for</dt><dd><Rich>{careful}</Rich></dd></div></dl>
          <RouteLink className="iv-aside-link" to={`${interviewsHref}/lessons/${one.lesson}`} onNavigate={onNavigate}>The lesson<span className="sr-only"> on {one.name.toLowerCase()}</span></RouteLink></li>; })}</ul></section>
      <div className="ck-keys"><ActionLink href="/interviews/spot" onNavigate={onNavigate}>Five quick questions<ArrowRight size={20} aria-hidden="true" /></ActionLink></div></div>
  </Sheet>;
}
