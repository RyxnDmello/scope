import AuthGate from "@components/Auth/AuthGate";
import FileWorkspace from "@components/File/FileWorkspace";

export default function HomePage() {
  return (
    <main id="main-content" className="workspace">
      <AuthGate>
        <FileWorkspace />
      </AuthGate>
    </main>
  );
}
