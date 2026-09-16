import { useEffect, useState } from 'react';
import { getResumes, uploadResume, deleteResume } from '../services/resumeService';

export default function Resumes() {
  const [resumes, setResumes] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    const res = await getResumes();
    setResumes(res.data.results ?? res.data); // handles paginated or plain-array response
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setError('');
    setUploading(true);
    try {
      await uploadResume(file);
      await fetchResumes();
    } catch (err) {
      setError(err.response?.data?.file?.[0] || 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = ''; // allow re-selecting the same file if needed
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this resume?')) return;
    await deleteResume(id);
    fetchResumes();
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">My Resumes</h1>

      <label className="inline-block bg-blue-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-700 mb-4">
        {uploading ? 'Uploading...' : 'Upload PDF'}
        <input type="file" accept=".pdf" onChange={handleFileChange} className="hidden" disabled={uploading} />
      </label>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      <div className="bg-white rounded-lg shadow divide-y">
        {resumes.length === 0 && (
          <p className="p-4 text-gray-500">No resumes uploaded yet.</p>
        )}
        {resumes.map((r) => (
          <div key={r.id} className="p-4 flex justify-between items-center">
            <a href={r.file} target="_blank" rel="noopener noreferrer" className="text-blue-600">
              {r.original_filename}
            </a>
            <button onClick={() => handleDelete(r.id)} className="text-red-600 text-sm">
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}