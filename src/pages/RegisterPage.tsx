import { AuthCardLayout, RegisterFormContainer } from '@/features/auth';

export function RegisterPage() {
  return (
    <AuthCardLayout
      title="Create your account"
      subtitle="Start managing projects, tasks, and analytics in one place"
    >
      <RegisterFormContainer />
    </AuthCardLayout>
  );
}
