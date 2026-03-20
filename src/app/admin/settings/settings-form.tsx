'use client';

import { useState, useTransition } from 'react';
import { updateSiteSettings } from '@/lib/actions';

interface SiteSettings {
  name: string;
  tagline: string;
  description: string;
  email: string;
  phone: string;
  address: string;
  instagram: string;
  facebook: string;
  pinterest: string;
  youtube: string;
}

const FIELD_GROUPS = [
  {
    title: 'Brand',
    description: 'Your studio name, tagline, and description.',
    fields: [
      { key: 'name' as const, label: 'Name', placeholder: 'Studio name' },
      { key: 'tagline' as const, label: 'Tagline', placeholder: 'A short tagline' },
      {
        key: 'description' as const,
        label: 'Description',
        placeholder: 'Describe your photography business',
        multiline: true,
      },
    ],
  },
  {
    title: 'Contact',
    description: 'How clients can reach you.',
    fields: [
      { key: 'email' as const, label: 'Email', placeholder: 'hello@example.com', type: 'email' },
      { key: 'phone' as const, label: 'Phone', placeholder: '+1 (555) 123-4567', type: 'tel' },
      { key: 'address' as const, label: 'Address', placeholder: 'Studio address' },
    ],
  },
  {
    title: 'Social Media',
    description: 'Links to your social profiles.',
    fields: [
      { key: 'instagram' as const, label: 'Instagram', placeholder: 'https://instagram.com/...' },
      { key: 'facebook' as const, label: 'Facebook', placeholder: 'https://facebook.com/...' },
      { key: 'pinterest' as const, label: 'Pinterest', placeholder: 'https://pinterest.com/...' },
      { key: 'youtube' as const, label: 'YouTube', placeholder: 'https://youtube.com/@...' },
    ],
  },
];

export default function SettingsForm({
  initialSettings,
}: {
  initialSettings: SiteSettings;
}) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  function handleChange(field: keyof SiteSettings, value: string) {
    setSettings((prev) => ({ ...prev, [field]: value }));
    if (message) setMessage(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const formData = new FormData();
    Object.entries(settings).forEach(([key, value]) => {
      formData.append(key, value);
    });

    startTransition(async () => {
      const result = await updateSiteSettings(formData);
      if (result?.error) {
        setMessage({ type: 'error', text: result.error });
      } else {
        setMessage({ type: 'success', text: 'Settings saved successfully.' });
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      {FIELD_GROUPS.map((group) => (
        <div
          key={group.title}
          className="bg-white rounded-xl border border-border p-6"
        >
          <h2 className="font-serif text-xl text-text-primary mb-1">
            {group.title}
          </h2>
          <p className="text-text-tertiary text-sm mb-5">{group.description}</p>

          <div className="space-y-4">
            {group.fields.map((field) => (
              <div key={field.key}>
                <label
                  htmlFor={field.key}
                  className="block text-sm font-medium text-text-secondary mb-1.5"
                >
                  {field.label}
                </label>
                {'multiline' in field && field.multiline ? (
                  <textarea
                    id={field.key}
                    name={field.key}
                    rows={3}
                    value={settings[field.key]}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="input-apple resize-none"
                  />
                ) : (
                  <input
                    id={field.key}
                    name={field.key}
                    type={'type' in field ? field.type : 'text'}
                    value={settings[field.key]}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="input-apple"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Feedback message */}
      {message && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-medium ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Save button */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </form>
  );
}
