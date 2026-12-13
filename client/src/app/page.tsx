import AuthGate from "@components/Auth/AuthGate";
import FileWorkspace from "@components/File/FileWorkspace";
import ProjectWorkspace from "@components/Project/ProjectWorkspace";

export default function HomePage() {
  return (
    <main id="main-content" className="workspace">
      <AuthGate>
        <ProjectWorkspace />

        <section id="documents" aria-label="Standalone files">
          <FileWorkspace />
        </section>
      </AuthGate>
    </main>
  );
}
