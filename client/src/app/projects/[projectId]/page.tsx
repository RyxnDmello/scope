import AuthGate from "@components/Auth/AuthGate";
import ProjectDetails from "@components/Project/ProjectDetails";

interface ProjectPageProps {
  params: Promise<{
    projectId: string;
  }>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { projectId } = await params;

  return (
    <main id="main-content" className="workspace">
      <AuthGate>
        <ProjectDetails key={projectId} projectId={projectId} />
      </AuthGate>
    </main>
  );
}
