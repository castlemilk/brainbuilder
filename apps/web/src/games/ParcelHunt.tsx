import { useLayoutEffect, useReducer, useRef } from "react";
import { createParcelHunt, parcelTurn, type ParcelHuntState } from "@brainbuilder/learning-model";
import { Button } from "../design/components";
import { GameFrame } from "./GameFrame";
import "./parcel-hunt.css";

type Parcel = ParcelHuntState["parcels"][number];

// The same parcel stays in its slot as its tag flips over or gets crossed out.
function ParcelArt({ parcel, index }: { parcel: Parcel; index: number }) {
  const stamp = ["#a34831", "#33697c", "#486342"][index % 3];
  return (
    <svg viewBox="0 0 128 112" aria-hidden="true" className="parcel-art">
      <ellipse cx="63" cy="100" rx="56" ry="6" fill="#392008" opacity=".15" />
      <g strokeLinejoin="round">
        <path d="M6 23 20 8h94l8 15v73l-11 5H17L6 96Z" fill="#c98b51" stroke="#875128" />
        <path d="M7 23 20 8h94l8 15Z" fill="#f7d69c" />
        <rect x="6" y="22" width="116" height="76" rx="4" fill="#ebbb7f" stroke="#965e37" />
        <path d="M10 23h107M8 27l9 8m102-9-8 9" fill="none" stroke="#ffe3af" strokeWidth="2" />
        <path d="m7 93 11-9m103 9-10-9M13 16h104" fill="none" stroke="#9d5a31" opacity=".6" />
        <path d="M7 90q39 6 114 1v4q0 3-4 3H10q-4 0-3-8" fill="#dba267" />
        <path d="M14 76h9m-9 4h5m57-48h7m-4 3h3M103 90h12" stroke="#965e37" opacity=".55" />
      </g>
      <g>
        <path fill="#f7e6c8" d="M8 23h112v5H8z" />
        <path fill="#b05233" d="M9 28l5-5h8l-5 5zm28 0 5-5h8l-5 5zm28 0 5-5h8l-5 5zm28 0 5-5h8l-5 5z" />
        <path fill="#306f72" d="M23 28l5-5h8l-5 5zm28 0 5-5h8l-5 5zm28 0 5-5h8l-5 5zm28 0 5-5h8l-5 5z" />
      </g>
      <g fill="none" strokeLinecap="round">
        <path d="M6 47h116M37 8l-6 15v77" stroke="#82522c" strokeWidth="4" />
        <path d="M6 46h116M36 8l-6 15v77" stroke="#fff4cf" strokeWidth="2.5" />
        <path d="M30 46C7 16 11 56 30 46c25-25 19 12 0 0l-8 19m8-19 7 12" stroke="#83532e" strokeWidth="4" />
        <path d="M30 45C7 15 11 55 30 45c25-25 19 12 0 0l-8 19m8-19 7 12" stroke="#fff4cf" strokeWidth="2.5" />
      </g>
      <g transform="rotate(7 104 39)">
        <rect
          x="94"
          y="28"
          width="20"
          height="22"
          fill="#fff4cf"
          stroke="#fff4cf"
          strokeWidth="3"
          strokeDasharray="2 2"
        />
        <path fill={stamp} d="M95 29h18v20H95z" />
        <circle cx="108" cy="34" r="2.5" fill="#fff4cf" />
        <path fill="#fff4cf" d="m96 45 6-10 4 7 2-3 4 6z" />
      </g>
      <g fill="none" stroke="#49321b" strokeWidth="1.3" opacity=".65">
        <circle cx="90" cy="38" r="8" />
        <circle cx="90" cy="38" r="5" />
        <path d="M97 39q4 3 8 0t9 0m-17 3q4 3 8 0t9 0" />
      </g>
      <g transform={`rotate(${index % 2 ? 3 : -3} 71 68)`}>
        <g key={parcel.state} className="parcel-tag">
          <rect x="39" y="48" width="64" height="42" rx="3" fill="#9e663d" />
          <rect x="39" y="46" width="64" height="42" rx="3" fill="#fff9e9" />
          <text x="71" y="80" textAnchor="middle" fontSize="36" fontWeight="600" fill="#243026">
            {parcel.order ?? (parcel.state === "excluded" ? "×" : "?")}
          </text>
        </g>
      </g>
      {parcel.state === "found" && (
        <g>
          <circle cx="106" cy="87" r="14" fill="#006b63" stroke="#fff9e9" strokeWidth="3" />
          <path d="m99 87 5 5 9-11" fill="none" stroke="#fff9e9" strokeWidth="3.5" />
        </g>
      )}
    </svg>
  );
}

export function ParcelHunt() {
  const [state, dispatch] = useReducer(parcelTurn, 0, createParcelHunt);
  const board = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);
  const won = state.outcome === "won";
  useLayoutEffect(() => {
    if (restoreFocus.current && !won) board.current?.querySelector<HTMLButtonElement>("button:enabled")?.focus();
    restoreFocus.current = false;
  }, [state, won]);

  return (
    <GameFrame
      game="parcels"
      round={state.round}
      prompt={state.prompt}
      status={state.status}
      feedback={state.feedback}
      outcome={state.outcome}
      onHint={() => dispatch({ type: "hint" })}
      onReset={() => dispatch({ type: "reset" })}
      onNext={() => dispatch({ type: "next" })}
    >
      <div className="parcel-hunt" ref={board}>
        <div
          className="parcel-slots"
          role="group"
          aria-label="Parcels in ascending order"
          data-count={state.parcels.length}
        >
          {state.parcels.map((parcel, index) => (
            <button
              key={index}
              type="button"
              className="parcel-slot"
              data-state={parcel.state}
              aria-label={parcel.label}
              disabled={won || parcel.state !== "closed"}
              onClick={(event) => {
                restoreFocus.current = event.detail === 0;
                dispatch({ type: "open", index });
              }}
            >
              <ParcelArt parcel={parcel} index={index} />
              <span>Parcel {index + 1}</span>
            </button>
          ))}
        </div>
        {state.allowMissing && (
          <Button variant="secondary" disabled={won} onClick={() => dispatch({ type: "missing" })}>
            Order is missing
          </Button>
        )}
      </div>
    </GameFrame>
  );
}
