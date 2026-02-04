import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { usersApi } from '../api/endpoints/users';
import { useAuthStore } from '../stores/authStore';
import { ConfirmModal } from '../components/shared/ConfirmModal';

const profileSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  email: z.string().email('Invalid email'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export function Settings() {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { data: user, isLoading } = useQuery({ queryKey: ['user', 'me'], queryFn: usersApi.getMe });
  const updateUser = useMutation({ mutationFn: usersApi.update });
  const deleteUser = useMutation({ mutationFn: usersApi.delete });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: '', email: '', dateOfBirth: '' },
  });

  useEffect(() => {
    if (user) {
      reset({ name: user.name, email: user.email, dateOfBirth: user.dateOfBirth });
    }
  }, [user, reset]);

  const onSubmit = async (data: ProfileFormData) => {
    await updateUser.mutateAsync(data);
  };

  const handleDeleteAccount = async () => {
    await deleteUser.mutateAsync();
    logout();
    navigate('/login');
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="h-8 w-32 bg-gray-200 rounded animate-pulse" />
        <div className="bg-white border rounded-lg p-6 space-y-4">
          {[1, 2, 3].map((i) => <div key={i} className="h-16 bg-gray-100 rounded animate-pulse" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>

      {/* Profile */}
      <div className="bg-white border rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Profile</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input {...register('name')} className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input {...register('email')} type="email" className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
            <input {...register('dateOfBirth')} type="date" className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            {errors.dateOfBirth && <p className="text-xs text-red-500 mt-1">{errors.dateOfBirth.message}</p>}
          </div>
          {user && (
            <p className="text-sm text-gray-500">Age: <span className="font-medium">{user.age}</span></p>
          )}
          <button type="submit" disabled={isSubmitting || !isDirty} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50 transition-colors">
            Save Profile
          </button>
        </form>
      </div>

      {/* Danger Zone */}
      <div className="border border-red-200 rounded-lg p-6 bg-red-50">
        <h2 className="text-lg font-semibold text-red-800 mb-2">Danger Zone</h2>
        <p className="text-sm text-red-600 mb-4">
          Once you delete your account, all associated data including accounts, records, categories, labels, and templates will be permanently removed.
        </p>
        <button onClick={() => setShowDeleteConfirm(true)} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors">
          Delete Account
        </button>
      </div>

      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteAccount}
        title="Delete Account"
        message="This will permanently delete your account and all associated data including accounts, records, categories, labels, and templates. This action cannot be undone."
        confirmLabel="Delete My Account"
      />
    </div>
  );
}
