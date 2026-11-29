'use client';

import { useState, useEffect, useRef } from 'react';
import { HeroBanner } from '../../../../components/ui/Dashboard';
import { errorMessage } from '../../../../lib/api/client';
import { useAuth }         from '../../../../lib/auth/auth.context';
import { customerService, uploadService } from '../../../../lib/api/endpoints';
import { refreshProfile, setProfileImage } from '../../../../lib/hooks/useProfile';
import { normalisePhone } from '../../../../lib/vendors/contact';
import { LoadingSpinner }  from '../../../../components/common/LoadingSpinner';
import { User, Phone, Mail, Save, Loader2, Camera } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone,    setPhone]    = useState('');
  const [saving,   setSaving]   = useState(false);
  const [loading,  setLoading]  = useState(true);

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);


 useEffect(() => {
  customerService.getProfile()
    .then(res => {
      const p = (res as any).data;
      setFullName(p.fullName ?? '');
      setPhone(p.phone ?? '');
      setAvatarUrl(p.avatarUrl ?? null);   // ← ADD
    })
    .catch(() => {})
    .finally(() => setLoading(false));
}, []);


  const handleAvatarSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) { toast.error('Please select an image file'); return; }
  if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }

  setUploadingAvatar(true);
  try {
    const uploadRes = await uploadService.uploadImage(file, 'profile_photo');
    const uploaded = (uploadRes as any).data;
    const newUrl = uploaded.url;

    await customerService.updateProfile({ avatarUrl: newUrl });
    setProfileImage(newUrl);
    setAvatarUrl(newUrl);
    toast.success('Profile photo updated');
  } catch (err) {
    toast.error(errorMessage(err, 'Failed to upload photo'));
  } finally {
    setUploadingAvatar(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }
};

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await customerService.updateProfile({ fullName, ...(phone.trim() ? { phone: normalisePhone(phone) ?? phone.trim() } : {}) });
      void refreshProfile();
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to update'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="space-y-5">
      <HeroBanner title="My Profile" subtitle="Update your personal information and photo." />
      <div className="max-w-[640px] space-y-5">

      {/* Avatar card */}
      {/* Avatar card */}
      <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
        <div className="relative shrink-0">
          <div className="w-14 h-14 rounded-full bg-ink flex items-center justify-center overflow-hidden">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <span className="text-accent-bg text-xl font-black">
                {(fullName || user?.email || 'U').charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadingAvatar}
            aria-label="Change profile photo"
            className="absolute -bottom-1 -right-1 w-6 h-6 bg-accent-bg rounded-full
              flex items-center justify-center border-2 border-white
              hover:brightness-95 transition disabled:opacity-50"
          >
            {uploadingAvatar
              ? <Loader2 size={11} className="text-ink animate-spin" />
              : <Camera size={11} className="text-ink" />}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleAvatarSelect}
          />
        </div>
        <div>
          <p className="text-sm font-bold text-gray-900">{fullName || 'Your Name'}</p>
          <p className="text-xs text-gray-400">{user?.email}</p>
          <p className="text-[10px] font-bold text-emerald-600 mt-0.5 uppercase tracking-wide">
            Customer
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSave}
        className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm space-y-4">
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
          Personal Info
        </p>

        <div>
          <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-1.5">
            Full Name
          </label>
          <div className="relative">
            <User size={13} className="absolute left-3 top-3 text-gray-400 pointer-events-none" />
            <input value={fullName} onChange={e => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 bg-white
                text-gray-900 focus:outline-none focus:ring-2 focus:ring-ink
                focus:border-transparent transition" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-1.5">
            Email
          </label>
          <div className="relative">
            <Mail size={13} className="absolute left-3 top-3 text-gray-400 pointer-events-none" />
            <input value={user?.email ?? ''} disabled
              className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-100
                bg-gray-50 text-gray-400 cursor-not-allowed" />
          </div>
          <p className="text-[10px] text-gray-400 mt-1">Email cannot be changed.</p>
        </div>

        <div>
          <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-1.5">
            Phone
          </label>
          <div className="relative">
            <Phone size={13} className="absolute left-3 top-3 text-gray-400 pointer-events-none" />
            <input value={phone} onChange={e => setPhone(e.target.value)}
              placeholder="+254 7XX XXX XXX"
              className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 bg-white
                text-gray-900 focus:outline-none focus:ring-2 focus:ring-ink
                focus:border-transparent transition" />
          </div>
        </div>

        <button type="submit" disabled={saving}
          className="w-full flex items-center justify-center gap-2 py-3
            bg-ink text-white text-sm font-black rounded-xl
            hover:bg-ink-hover transition disabled:opacity-50">
          {saving
            ? <><Loader2 size={14} className="animate-spin" /> Saving…</>
            : <><Save size={13} /> Save Changes</>}
        </button>
      </form>
      </div>
    </div>
  );
}