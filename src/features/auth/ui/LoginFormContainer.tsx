import { type FormEvent, useState } from 'react';
import { getApiErrorMessage } from '@/shared/api/httpClient';
import { useLoginMutation } from '../model/useAuth';
import { LoginFormPresenter } from './LoginFormPresenter';

export function LoginFormContainer() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useLoginMutation();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!identifier.trim() || !password) return;
    loginMutation.mutate({ identifier: identifier.trim(), password });
  };

  const handleFillDemo = () => {
    setIdentifier('demo@nexus.dev');
    setPassword('Password123!');
  };

  const errorMessage = loginMutation.isError
    ? getApiErrorMessage(loginMutation.error, 'Invalid email/username or password.')
    : null;

  return (
    <LoginFormPresenter
      identifier={identifier}
      password={password}
      showPassword={showPassword}
      isSubmitting={loginMutation.isPending}
      errorMessage={errorMessage}
      onIdentifierChange={setIdentifier}
      onPasswordChange={setPassword}
      onToggleShowPassword={() => setShowPassword((prev) => !prev)}
      onFillDemo={handleFillDemo}
      onSubmit={handleSubmit}
    />
  );
}
