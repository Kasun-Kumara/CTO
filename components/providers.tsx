"use client";

import { AutonomousModeProvider } from "./autonomous-mode-provider";

export function Providers({
  children
}: {
  children: React.ReactNode;
}) {
  return <AutonomousModeProvider>{children}</AutonomousModeProvider>;
}
