import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link } from 'react-router-dom';
import { registerSchema, RegisterFormData } from '../schemas/authSchema';
import { useRegister } from '../hooks/useAuth';
import { errorMessage } from '../api/errorMessage';
import { AuthCard } from '../components/layout/AuthCard';
import { DateOfBirthInput } from '../components/shared/DateOfBirthInput';
import { PasswordInput } from '../components/shared/PasswordInput';
import { Button } from '../components/ui/Button';
import { Input, Field } from '../components/ui/Input';

export function Register() {
  const navigate = useNavigate();
  const register_ = useRegister();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', dateOfBirth: '' },
  });

  const onSubmit = async (data: RegisterFormData) => {
    await register_.mutateAsync(data);
    navigate('/');
  };

  return (
    <AuthCard
      subtitle="Create a new account"
      error={register_.error ? errorMessage(register_.error) : undefined}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3.5">
        <Field label="Name" error={errors.name?.message}>
          <Input {...register('name')} type="text" autoComplete="name" placeholder="Your name" invalid={!!errors.name} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <Input {...register('email')} type="email" autoComplete="email" placeholder="you@example.com" invalid={!!errors.email} />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <PasswordInput {...register('password')} autoComplete="new-password" placeholder="Min. 8 characters" invalid={!!errors.password} />
        </Field>
        <Field group label="Date of birth" error={errors.dateOfBirth?.message}>
          <Controller
            name="dateOfBirth"
            control={control}
            render={({ field: { ref, value, onChange, onBlur } }) => (
              <DateOfBirthInput ref={ref} value={value} onChange={onChange} onBlur={onBlur} invalid={!!errors.dateOfBirth} />
            )}
          />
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
