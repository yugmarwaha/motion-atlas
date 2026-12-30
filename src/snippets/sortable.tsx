import { useState } from "react";
import { MotionConfig, Reorder } from "motion/react";

const transition = { duration: 0.36, ease: [0.22, 1, 0.36, 1] } as const;

export default function SortableList() {
  const [rows, setRows] = useState([
    "Strategy",
    "Research",
    "Design",
    "Launch",
  ]);
  // Dragging needs an alternative, so the arrow keys move a row too.
  const move = (row: string, by: number) => {
    const to = Math.max(0, rows.indexOf(row) + by);
    const next = rows.filter((other) => other !== row);
    next.splice(to, 0, row);
    setRows(next);
  };
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <Reorder.Group
        values={rows}
        onReorder={setRows}
        style={{ width: 240, padding: 0, listStyle: "none" }}
      >
        {rows.map((row) => (
          <Reorder.Item
            key={row}
            value={row}
            tabIndex={0}
            onKeyDown={(e) => {
              const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
              if (!by) return;
              e.preventDefault();
              move(row, by);
            }}
            whileDrag={{ scale: 1.04 }}
            style={{
              marginBottom: 8,
              padding: 12,
              borderRadius: 10,
              background: "#26262b",
              color: "#f4f1e8",
              cursor: "grab",
            }}
          >
            {row}
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </MotionConfig>
  );
}
