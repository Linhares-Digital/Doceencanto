import { createFileRoute } from "@tanstack/react-router";

import { bakeryHead, DoceEncantoPage } from "@/components/doce-encanto/doce-encanto-page";

export const Route = createFileRoute("/doce-encanto")({
  head: bakeryHead,
  component: DoceEncantoPage,
});
