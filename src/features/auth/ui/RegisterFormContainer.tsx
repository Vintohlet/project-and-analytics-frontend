import { type FormEvent, useState } from 'react';
import { getApiErrorMessage } from '@/shared/api/httpClient';
import { useRegisterMutation } from '../model/useAuth';
import { RegisterFormPresenter } from './RegisterFormPresenter';

export function RegisterFormContainer() {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const registerMutation = useRegisterMutation();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    registerMutation.mutate({
      fullName: fullName.trim(),
      username: username.trim(),
      email: email.trim(),
      password,
    });
  };

  const errorMessage = registerMutation.isError
    ? getApiErrorMessage(registerMutation.error, 'Could not create account.')
    : null;

  return (
    <RegisterFormPresenter
      fullName={fullName}
      username={username}
      email={email}
      password={password}
      showPassword={showPassword}
      isSubmitting={registerMutation.isPending}
      errorMessage={errorMessage}
      onFullNameChange={setFullName}
      onUsernameChange={setUsername}
      onEmailChange={setEmail}
      onPasswordChange={setPassword}
      onToggleShowPassword={() => setShowPassword((prev) => !prev)}
      onSubmit={handleSubmit}
    />
  );
}
