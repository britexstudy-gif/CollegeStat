"use client";
import { RecoveryScreen } from "@/components/college/recovery-screen";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <RecoveryScreen error={error} retry={reset} />;
}
