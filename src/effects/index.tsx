import type { Item } from "../catalog";
import * as patterns from "./patterns";
import * as runtime from "./runtime";
import type { EffectProps, Trigger, Frame } from "./runtime";
import { spec } from "./spec";
import type { Timing } from "./timing";

export function Effect({
  item,
  settings,
  ...props
}: EffectProps & { item: Item; settings: Timing }) {
  const { design, interaction, style } = spec(item);
  const render = patterns[
    design as keyof typeof patterns
  ] as React.ComponentType<Frame>;
  const trigger = runtime[interaction as keyof typeof runtime] as Trigger;
  return (
    <runtime.Surface
      key={item.id}
      render={render}
      settings={settings}
      interaction={trigger}
      {...style}
      label={item.name}
      {...props}
    />
  );
}
