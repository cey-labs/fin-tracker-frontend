import { useState, useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dateOfBirth } from '../schemas/dateOfBirth';
import { usersApi } from '../api/endpoints/users';
import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';
import { ConfirmModal } from '../components/shared/ConfirmModal';
import { DateOfBirthInput } from '../components/shared/DateOfBirthInput';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Field } from '../components/ui/Input';

const profileSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name too long'),
  email: z.email('Invalid email'),
  dateOfBirth,
});

type ProfileFormData = z.infer<typeof profileSchema>;

export function Settings() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logout = useAuthStore((s) => s.logout);
  const privacyMode = useUiStore((s) => s.privacyMode);
  const togglePrivacy = useUiStore((s) => s.togglePrivacy);
  const showToast = useUiStore((s) => s.showToast);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { data: user, isLoading } = useQuery({ queryKey: ['user', 'me'], queryFn: usersApi.getMe });
  const updateUser = useMutation({
    mutationFn: usersApi.update,
    onSuccess: (updated) => queryClient.setQueryData(['user', 'me'], updated),
  });
  const deleteUser = useMutation({ mutationFn: usersApi.delete });

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: '', email: '', dateOfBirth: '' },
  });

  useEffect(() => {
    if (user) {
      reset({ name: user.name, email: user.email, dateOfBirth: user.dob ?? '' });
    }
  }, [user, reset]);

  const onSubmit = async (data: ProfileFormData) => {
    await updateUser.mutateAsync(data);
    showToast('Profile saved');
  };

  const handleDeleteAccount = async () => {
    await deleteUser.mutateAsync();
    logout();
    navigate('/login');
  };

  if (isLoading) {
    return (
      <div className="max-w-[620px] mx-auto space-y-4">
        <div className="h-8 w-32 bg-line-soft rounded-input animate-pulse" />
        <div className="h-72 bg-line-soft rounded-card animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-[620px] mx-auto">
      <h1 className="text-[22px] font-bold tracking-tight m-0 mb-5">Settings</h1>

      {/* Profile */}
      <Card className="p-5 mb-4">
        <h3 className="text-base font-semibold m-0 mb-3.5">Profile</h3>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3.5">
          <Field label="Name" error={errors.name?.message}>
            <Input {...register('name')} autoComplete="name" invalid={!!errors.name} />
          </Field>
          <Field label="Email" error={errors.email?.message}>
            <Input {...register('email')} type="email" autoComplete="email" invalid={!!errors.email} />
          </Field>
          <Field group label="Date of birth" error={errors.dateOfBirth?.message} hint={user ? `Age: ${user.age}` : undefined}>
            <Controller
              name="dateOfBirth"
              control={control}
              render={({ field: { ref, value, onChange, onBlur } }) => (
                <DateOfBirthInput ref={ref} value={value} onChange={onChange} onBlur={onBlur} invalid={!!errors.dateOfBirth} />
              )}
            />
          </Field>
          <div>
            <Button type="submit" disabled={isSubmitting || !isDirty}>Save profile</Button>
          </div>
        </form>
      </Card>

      {/* Preferences */}
      <Card className="p-5 mb-4">
        <h3 className="text-base font-semibold m-0 mb-1.5">Privacy</h3>
        <p className="text-[13px] text-muted m-0 mb-3.5 leading-relaxed">
          Privacy mode hides all amounts across the app — useful when someone is looking over your shoulder.
        </p>
        <label className="flex items-center gap-2 cursor-pointer text-[13px] font-medium">
          <input type="checkbox" checked={privacyMode} onChange={togglePrivacy} className="w-[15px] h-[15px]" />
          Hide amounts
        </label>
      </Card>

      {/* Danger zone */}
      <div className="bg-surface border-[1.5px] border-danger/25 rounded-card p-5">
        <h3 className="text-base font-semibold text-danger m-0 mb-1.5">Danger zone</h3>
        <p className="text-[13px] text-muted m-0 mb-3.5 leading-relaxed">
          Deleting your account permanently removes all accounts, records, categories, labels and templates.
          This cannot be undone.
        </p>
        <Button variant="danger" onClick={() => setShowDeleteConfirm(true)}>Delete account</Button>
      </div>

      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteAccount}
        title="Delete account"
        message="This will permanently delete your account and all associated data including accounts, records, categories, labels, and templates. This action cannot be undone."
        confirmLabel="Delete my account"
      />
    </div>
  );
}
