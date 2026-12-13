import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EvalBench — AI Feature Evals, Latency & Cost Simulator",
  description:
    "AI Product Management console for golden eval suites, Go/No-Go launch guardrails, and LLM unit economics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
