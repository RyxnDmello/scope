import { FileText } from "lucide-react";

/** Renders the neutral foundation page while application workflows are deferred. */
export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-5 px-8">
      <FileText
        aria-hidden="true"
        className="h-10 w-10 text-muted-foreground"
      />
      <h1 className="text-4xl font-semibold tracking-tight">Scope</h1>
      <p className="max-w-lg text-lg leading-relaxed text-muted-foreground">
        Private document intelligence.
      </p>
    </main>
  );
}
