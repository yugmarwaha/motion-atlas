import { byId, Preview } from "./shared";
import { effectPath, type Detail } from "./routes";

/** One live effect with nothing around it, for an iframe on another site. */
export function Embed({ detail }: { detail: Detail | null }) {
  if (!detail)
    return (
      <div className="app embed empty">
        This effect does not exist.
        <a href="/" target="_blank" rel="noopener">
          Motion Atlas ↗
        </a>
      </div>
    );
  const item = byId(detail.id);
  return (
    <div className="app embed">
      <Preview item={item} options={detail.o} />
      <a href={effectPath(item, detail.o)} target="_blank" rel="noopener">
        {item.name} · Motion Atlas ↗
      </a>
    </div>
  );
}
