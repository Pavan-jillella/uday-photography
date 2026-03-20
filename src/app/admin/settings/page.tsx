import { getSiteSettings } from '@/lib/db';
import SettingsForm from './settings-form';

export default async function SettingsPage() {
  const settings = await getSiteSettings();

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-text-primary">Site Settings</h1>
        <p className="text-text-tertiary text-sm mt-1">
          Manage your brand, contact information, and social media links.
        </p>
      </div>

      <SettingsForm initialSettings={settings} />
    </div>
  );
}
