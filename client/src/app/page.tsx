import AuthGate from "@components/Auth/AuthGate";
import FileWorkspace from "@components/File/FileWorkspace";
import ProjectWorkspace from "@components/Project/ProjectWorkspace";
import { ProjectForm } from "@components/Project/ProjectActions";
import UploadDialog from "@components/File/UploadDialog";

export default function HomePage() {
  return (
    <main id="main-content" className="workspace">
      <AuthGate>
        <header className="workspace-heading">
          <h1>Workspace</h1>
          <p>Manage your projects and standalone files here.</p>
        </header>

        <div className="workspace-actions">
          <UploadDialog triggerVariant="tile" />
          <ProjectForm triggerVariant="tile" />
        </div>

        <ProjectWorkspace />

        <section id="documents" aria-label="Standalone files">
          <FileWorkspace />
        </section>
      </AuthGate>
    </main>
  );
}
