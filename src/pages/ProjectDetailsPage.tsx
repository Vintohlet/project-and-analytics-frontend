import { Stack } from '@mui/material';
import { Navigate, useParams } from 'react-router-dom';
import { ProjectDetailsOverview } from '@/features/projects';
import { TasksListContainer } from '@/features/tasks';

export function ProjectDetailsPage() {
  const { id } = useParams<{ id: string }>();

  if (!id) {
    return <Navigate to="/projects" replace />;
  }

  return (
    <Stack spacing={3}>
      <ProjectDetailsOverview projectId={id} />
      <TasksListContainer
        fixedProjectId={id}
        heading="Project Tasks"
        subtitle="Create, filter, and update task statuses for this project"
      />
    </Stack>
  );
}
