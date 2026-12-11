import { AuthCardLayout, LoginFormContainer } from '@/features/auth';

export function LoginPage() {
  return (
    <AuthCardLayout
      title="Projects & Analytics Hub"
      subtitle="Sign in to access your projects, tasks, and analytics workspace"
    >
      <LoginFormContainer />
    </AuthCardLayout>
  );
}
