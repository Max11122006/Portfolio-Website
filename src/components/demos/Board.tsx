"use client";

import { useId, useState } from "react";
import FlapText from "@/components/board/FlapText";
import { DemoLayout } from "./controls";

const ROWS = 4;
const COLUMNS = 14;
const EXAMPLES = ["Welcome aboard", "Mind the gap between theory and practice", "All flights delayed by coursework"];

/** Wraps words onto the board, splitting any word too long for a row. */
function wrap(text: string) {
  const rows: string[] = [];
  let row = "";
  const words = text.trim().split(/\s+/).flatMap((word) => word.match(new RegExp(`.{1,${COLUMNS}}`, "gu")) ?? []);
  for (const word of words) {
    if (!row) row = word;
    else if (row.length + 1 + word.length <= COLUMNS) row += ` ${word}`;
    else {
      rows.push(row);
      row = word;
    }
  }
  if (row) rows.push(row);
  const top = Math.max(0, Math.floor((ROWS - rows.length) / 2));
  return Array.from({ length: ROWS }, (_, i) => rows[i - top] ?? "");
}

export default function Board() {
  const id = useId();
  const [text, setText] = useState(EXAMPLES[0]);

  return (
    <DemoLayout
      controls={
        <>
          <div>
            <label htmlFor={id} className="mb-1.5 block text-sm text-muted">
              Your message
            </label>
            <textarea
              id={id}
              rows={2}
              maxLength={48}
              value={text}
              onChange={(event) => setText(event.target.value)}
              className="portfolio-field resize-none"
            />
          </div>
          <div>
            <p className="mb-2 text-sm text-muted">Or try one of these</p>
            <div className="flex flex-col items-start gap-2">
              {EXAMPLES.map((example) => (
                <button key={example} type="button" className="demo-option text-left" onClick={() => setText(example)}>
                  {example}
                </button>
              ))}
            </div>
          </div>
        </>
      }
      note="Only the tiles that change turn over, the way a station board works."
    >
      <div className="board flex flex-col items-center gap-1.5 px-3 py-6 sm:py-10">
        {wrap(text).map((row, i) => (
          <FlapText key={i} text={row} length={COLUMNS} align="center" tone={i % 2 ? "white" : "amber"} max="38px" inset="28px" />
        ))}
      </div>
    </DemoLayout>
  );
}
