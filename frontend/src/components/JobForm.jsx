import { useState } from 'react';
import { useVoxelHud } from './VoxelPlayerHud';

const STATUS_OPTIONS = ['saved', 'applied', 'interview', 'rejected', 'selected'];

export default function JobForm({ initialData, onSubmit, submitLabel }) {
  const { triggerAction, hoverLabel } = useVoxelHud();
  const [form, setForm] = useState({
    company: initialData?.company || '',
    position: initialData?.position || '',
    location: initialData?.location || '',
    job_url: initialData?.job_url || '',
    description: initialData?.description || '',
    status: initialData?.status || 'saved',
    applied_date: initialData?.applied_date || '',
    notes: initialData?.notes || '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    triggerAction('SAVE JOB', e.clientX);
    try {
      const payload = { ...form, applied_date: form.applied_date || null };
      await onSubmit(payload);
    } catch (err) {
      setError('Something went wrong. Check your inputs and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="voxel-panel max-w-lg space-y-3 p-4 sm:p-6">
      {error && (
        <div className="voxel-panel-subtle border-red-500/70 bg-red-500/15 px-3 py-2 text-sm text-red-400">
          {error}
        </div>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium text-fg">Company</label>
        <input
          name="company"
          value={form.company}
          onChange={handleChange}
          className="voxel-input w-full px-3 py-2 text-sm"
          required
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-fg">Position</label>
        <input
          name="position"
          value={form.position}
          onChange={handleChange}
          className="voxel-input w-full px-3 py-2 text-sm"
          required
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-fg">Location</label>
        <input
          name="location"
          value={form.location}
          onChange={handleChange}
          className="voxel-input w-full px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-fg">Job URL</label>
        <input
          name="job_url"
          type="url"
          value={form.job_url}
          onChange={handleChange}
          className="voxel-input w-full px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-fg">Status</label>
        <select
          name="status"
          value={form.status}
          onChange={handleChange}
          className="voxel-input w-full px-3 py-2 text-sm"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s} className="bg-[var(--surface)] text-[var(--fg)]">
              {s}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-fg">Applied Date</label>
        <input
          name="applied_date"
          type="date"
          value={form.applied_date}
          onChange={handleChange}
          className="voxel-input w-full px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-fg">Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          className="voxel-input w-full px-3 py-2 text-sm"
          rows={3}
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-fg">Notes</label>
        <textarea
          name="notes"
          value={form.notes}
          onChange={handleChange}
          className="voxel-input mb-1 w-full px-3 py-2 text-sm"
          rows={2}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        onMouseEnter={(e) => hoverLabel('SAVE', e.clientX)}
        className="voxel-btn w-full bg-[var(--voxel-grass)] py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        {loading ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}
