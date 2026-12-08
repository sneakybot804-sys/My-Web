'use client';

import { Calendar, Mail, Pencil, Phone, User, type LucideIcon } from 'lucide-react';
import { formatMobile, type Profile } from '@/lib/account';

interface ProfileCardProps {
  profile: Profile;
  onEdit: () => void;
}

export default function ProfileCard({ profile, onEdit }: ProfileCardProps) {
  const since = new Date(profile.memberSince);
  const sinceText = Number.isNaN(since.getTime())
    ? 'Unavailable'
    : since.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

  const cards: Array<{ label: string; value: string; icon: LucideIcon }> = [
    { label: 'Full Name', value: profile.fullName, icon: User },
    { label: 'Mobile Number', value: formatMobile(profile.mobile), icon: Phone },
    { label: 'Email Address', value: profile.email, icon: Mail },
    { label: 'Member Since', value: sinceText, icon: Calendar },
  ];

  return (
    <section id='profile' className='ac-card' aria-labelledby='ac-profile-title'>
      <div className='ac-card-head'>
        <div>
          <h2 id='ac-profile-title'>My Profile</h2>
          <p className='muted'>Manage your personal information and account details.</p>
        </div>
        <button type='button' className='btn btn-outline ac-edit' onClick={onEdit}>
          <Pencil size={14} aria-hidden /> Edit Profile
        </button>
      </div>

      <dl className='ac-info'>
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className='ac-info-card'>
            <Icon size={20} aria-hidden />
            <div>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          </div>
        ))}
      </dl>
      <p className='muted ac-demo-note'>Demo account: this profile is saved on this device only. There is no sign-in yet.</p>
    </section>
  );
}
