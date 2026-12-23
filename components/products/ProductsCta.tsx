import Link from "next/link";
import { ArrowRight } from "lucide-react";

import CtaPanel from "@/components/site/CtaPanel";

/** The closing panel, shared by the products index and every product page. */
export default function ProductsCta() {
  return (
    <CtaPanel
      title="Build something like this"
      actions={
        <>
          <Link href="/contact" className="btn-primary">
            Talk to us about a build <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link href="/portfolio" className="btn-secondary">
            Hardware &amp; research work
          </Link>
        </>
      }
    />
  );
}
