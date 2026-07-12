import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link } from 'react-router-dom';
import { registerSchema, RegisterFormData } from '../schemas/authSchema';
import { useRegister } from '../hooks/useAuth';
import { AuthCard } from '../components/layout/AuthCard';
import { Button } from '../components/ui/Button';
import { Input, Field } from '../components/ui/Input';

export function Register() {
  const navigate = useNavigate();
  const register_ = useRegister();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (data: RegisterFormData) => {
    await register_.mutateAsync(data);
    navigate('/');
  };

  return (
    <AuthCard
      subtitle="Create a new account"
      error={register_.error ? 'Registration failed. Please try again.' : undefined}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3.5">
        <Field label="Name" error={errors.name?.message}>
          <Input {...register('name')} type="text" placeholder="Your name" invalid={!!errors.name} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <Input {...register('email')} type="email" placeholder="you@example.com" invalid={!!errors.email} />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <Input {...register('password')} type="password" placeholder="Min. 8 characters" invalid={!!errors.password} />
        </Field>
        <Field label="Date of birth" error={errors.dateOfBirth?.message}>
          <Input {...register('dateOfBirth')} type="date" invalid={!!errors.dateOfBirth} />
        </Field>
        <Button type="submit" disabled={isSubmitting} className="w-full mt-1.5 py-[11px]">
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="text-center text-[13px] text-muted mt-[18px] mb-0">
        Already have an account?{' '}
        <Link to="/login" className="text-accent font-semibold no-underline hover:text-accent-hover">
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}
