import { useState } from 'react';
import { useVoxelHud } from './VoxelPlayerHud';

const STATUS_OPTIONS = [
  { value: 'saved', label: 'Saved' },
  { value: 'applied', label: 'Applied' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
];

export default function JobForm({
  initialValues = {},
  onSubmit,
  submitLabel = 'Save Job',
  loading = false,
}) {
  const { triggerAction, hoverLabel } = useVoxelHud();
  const [form, setForm] = useState({
    position: initialValues.position ?? '',
    company: initialValues.company ?? '',
    location: initialValues.location ?? '',
    status: initialValues.status ?? 'saved',
    description: initialValues.description ?? '',
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    triggerAction('SAVE JOB', e.clientX);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Could not save job.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="voxel-panel max-w-2xl space-y-4 p-4 sm:p-6">
      {error && (
        <div className="voxel-panel-subtle border-red-500/70 bg-red-500/15 px-3 py-2 text-sm text-red-400">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="position" className="mb-1.5 block text-sm font-medium text-fg">
          Role / Position
        </label>
        <input
          id="position"
          name="position"
          value={form.position}
          onChange={handleChange}
          placeholder="e.g. Backend Engineer"
          className="voxel-input w-full px-3 py-2 text-sm"
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="company" className="mb-1.5 block text-sm font-medium text-fg">
            Company
          </label>
          <input
            id="company"
            name="company"
            value={form.company}
            onChange={handleChange}
            placeholder="e.g. XarTech"
            className="voxel-input w-full px-3 py-2 text-sm"
            required
          />
        </div>

        <div>
          <label htmlFor="location" className="mb-1.5 block text-sm font-medium text-fg">
            Location
          </label>
          <input
            id="location"
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="Remote / Bengaluru"
            className="voxel-input w-full px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor="status" className="mb-1.5 block text-sm font-medium text-fg">
          Status
        </label>
        <select
          id="status"
          name="status"
          value={form.status}
          onChange={handleChange}
          className="voxel-input w-full px-3 py-2 text-sm"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-[var(--surface)] text-[var(--fg)]">
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-fg">
          Job Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={6}
          value={form.description}
          onChange={handleChange}
          placeholder="Paste responsibilities, stack, and requirements..."
          className="voxel-input w-full px-3 py-2 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        onMouseEnter={(e) => hoverLabel('SAVE', e.clientX)}
        className="voxel-btn bg-[var(--voxel-grass)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        {loading ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}
