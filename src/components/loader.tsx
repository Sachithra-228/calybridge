import { Mark, Word } from "@/components/logo";

/** Brand loading screen. Loops until it is unmounted. */
export function Loader() {
  return (
    <div className="cb-loader" role="status" aria-label="Loading">
      <Mark className="cb-mark" />
      <Word className="cb-word" />
      <p>Finding your way forward</p>
    </div>
  );
}
