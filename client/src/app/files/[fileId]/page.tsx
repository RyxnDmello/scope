import AuthGate from "@components/Auth/AuthGate";
import FileDetails from "@components/File/FileDetails";

interface FilePageProps {
  params: Promise<{
    fileId: string;
  }>;
}

export default async function FilePage({ params }: FilePageProps) {
  const { fileId } = await params;

  return (
    <main id="main-content" className="workspace">
      <AuthGate>
        <FileDetails key={fileId} fileId={fileId} />
      </AuthGate>
    </main>
  );
}
