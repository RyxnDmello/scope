import AuthGate from "@components/Auth/AuthGate";
import ProjectDetails from "@components/Project/ProjectDetails";

interface ProjectAskPageProps {
  params: Promise<{
    projectId: string;
  }>;
}

export default async function ProjectAskPage({ params }: ProjectAskPageProps) {
  const { projectId } = await params;

  return (
    <main id="main-content" className="workspace">
      <AuthGate>
        <ProjectDetails key={projectId} projectId={projectId} ask />
      </AuthGate>
    </main>
  );
}
