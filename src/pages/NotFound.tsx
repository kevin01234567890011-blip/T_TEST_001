import { Link } from "react-router-dom";
import { Reveal } from "../components/ui";
import { IconArrow } from "../components/icons";

export default function NotFound() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center">
      <Reveal>
        <p className="font-display font-black text-[clamp(5rem,16vw,10rem)] leading-none text-ink/12 select-none">404</p>
        <h1 className="font-display font-black text-3xl sm:text-4xl tracking-tight -mt-6">
          This aisle doesn't exist.
        </h1>
        <p className="mt-3 text-ink-soft max-w-md mx-auto leading-relaxed">
          Whatever was stacked here has been moved, sold, or never ordered in the first
          place. The shelf, however, is fully stocked.
        </p>
        <Link to="/" className="btn btn-spruce btn-hard mt-8">
          Back to the shelf <IconArrow size={16} />
        </Link>
      </Reveal>
    </div>
  );
}
