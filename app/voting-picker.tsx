"use client";

import dynamic from "next/dynamic";
import { VotingPlaceholder } from "./voting-placeholder";

export const VotingPicker = dynamic(
  () => import("./voting-controls").then((module) => module.VotingControls),
  { ssr: false, loading: () => <VotingPlaceholder loading /> },
);
