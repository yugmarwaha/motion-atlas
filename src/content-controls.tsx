import { useId, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import type { Item } from "./catalog";
import { longest, pictured, useContent, worded } from "./content";

/** Your own words or picture, for the effects that can show them. */
export function ContentControls({ item }: { item: Item }) {
  const { text, picture, change } = useContent();
  const [problem, report] = useState("");
  const id = useId();
  const words = worded.has(item.id),
    pictures = pictured.has(item.id);
  if (!words && !pictures) return null;
  async function choose(file?: File) {
    if (!file) return;
    const address = URL.createObjectURL(file);
    try {
      const test = new Image();
      test.src = address;
      await test.decode();
      change({ picture: address });
      report("");
    } catch {
      URL.revokeObjectURL(address);
      report("This file is not a picture the browser can show.");
    }
  }
  return (
    <fieldset className="own">
      <legend>Your content</legend>
      {words && (
        <label>
          Text
          <input
            type="text"
            maxLength={longest}
            placeholder="Sample text"
            value={text}
            onChange={(e) => change({ text: e.target.value })}
          />
        </label>
      )}
      {pictures && (
        <label className="file" htmlFor={id}>
          <ImagePlus />
          {picture ? "Change picture" : "Choose picture"}
          <input
            id={id}
            type="file"
            accept="image/*"
            onChange={(e) => {
              void choose(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
      )}
      {problem && <p role="alert">{problem}</p>}
      {((words && text) || (pictures && picture)) && (
        <button
          onClick={() =>
            change({
              ...(words && { text: "" }),
              ...(pictures && { picture: "" }),
            })
          }
        >
          <X />
          Use the sample again
        </button>
      )}
      <p>
        Shown in every preview that fits it.
        {pictures && " The picture stays on this device until you reload."}
      </p>
    </fieldset>
  );
}
