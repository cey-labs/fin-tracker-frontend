import { isAxiosError } from 'axios';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link } from 'react-router-dom';
import { loginSchema, LoginFormData } from '../schemas/authSchema';
import { useLogin } from '../hooks/useAuth';
import { AuthCard } from '../components/layout/AuthCard';
import { PasswordInput } from '../components/shared/PasswordInput';
import { Button } from '../components/ui/Button';
import { Input, Field } from '../components/ui/Input';

const loginErrorMessage = (error: Error) =>
  isAxiosError(error) && error.response?.status === 429
    ? 'Too many failed attempts. Please try again later.'
    : 'Invalid email or password';

export function Login() {
  const navigate = useNavigate();
  const login = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginFormData) => {
    await login.mutateAsync(data);
    navigate('/');
  };

  return (
    <AuthCard subtitle="Sign in to your account" error={login.error ? loginErrorMessage(login.error) : undefined}>
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3.5">
        <Field label="Email" error={errors.email?.message}>
          <Input {...register('email')} type="email" autoComplete="email" placeholder="you@example.com" invalid={!!errors.email} />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <PasswordInput {...register('password')} autoComplete="current-password" placeholder="••••••••" invalid={!!errors.password} />
        </Field>
        <Button type="submit" disabled={isSubmitting} className="w-full mt-1.5 py-[11px]">
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <p className="text-center text-[13px] text-muted mt-[18px] mb-0">
        Don't have an account?{' '}
        <Link to="/register" className="text-accent font-semibold no-underline hover:text-accent-hover">
          Sign up
        </Link>
      </p>
    </AuthCard>
  );
}
