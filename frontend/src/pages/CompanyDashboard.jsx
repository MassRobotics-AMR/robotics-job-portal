import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { companyApi, resumeApi } from '../services/api';
import { settings } from '../config/settings';

export default function CompanyDashboard() {
  const { user } = useAuth();
  const [candidates, setCandidates] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);

  const [filters, setFilters] = useState({
    keywords: '',
    positionType: '',
    workMode: '',
    preferredLocation: '',
    fromDate: '',
    interestedInUs: false,
  });

  const searchCandidates = async (page = 1) => {
    setLoading(true);
    try {
      const params = {
        page,
        ...(filters.keywords && { keywords: filters.keywords }),
        ...(filters.positionType && { positionType: filters.positionType }),
        ...(filters.workMode && { workMode: filters.workMode }),
        ...(filters.preferredLocation && { preferredLocation: filters.preferredLocation }),
        ...(filters.fromDate && { fromDate: filters.fromDate }),
        ...(filters.interestedInUs && { interestedInUs: 'true' }),
      };

      const res = await companyApi.searchCandidates(params);
      setCandidates(res.data.candidates);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    searchCandidates();
  }, []);

  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilters({
      ...filters,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    searchCandidates(1);
  };

  const handleDownload = (candidateId, candidateName) => {
    const token = localStorage.getItem('token');
    const link = document.createElement('a');
    link.href = `${resumeApi.getDownloadUrl(candidateId)}`;
    link.download = `resume-${candidateName}.pdf`;
    // Open in new tab with auth header - using fetch for download
    fetch(resumeApi.getDownloadUrl(candidateId), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.blob())
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `resume-${candidateName}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      });
  };

  return (
    <div className="container">
      <h1 className="page-title">Company Dashboard - {user?.profile?.name}</h1>

      {/* Filter Panel */}
      <div className="filter-panel">
        <h3>Search Candidates</h3>
        <form onSubmit={handleSearch}>
          <div className="filter-row">
            <div className="form-group">
              <label htmlFor="keywords">Keywords</label>
              <input
                type="text"
                id="keywords"
                name="keywords"
                value={filters.keywords}
                onChange={handleFilterChange}
                placeholder="e.g., python, ros, machine learning"
              />
            </div>
            <div className="form-group">
              <label htmlFor="positionType">Position Type</label>
              <select
                id="positionType"
                name="positionType"
                value={filters.positionType}
                onChange={handleFilterChange}
              >
                <option value="">All</option>
                {settings.POSITION_TYPES.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="workMode">Preferred Work Mode</label>
              <select
                id="workMode"
                name="workMode"
                value={filters.workMode}
                onChange={handleFilterChange}
              >
                <option value="">All</option>
                {settings.WORK_MODES.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="preferredLocation">Location</label>
              <input
                type="text"
                id="preferredLocation"
                name="preferredLocation"
                value={filters.preferredLocation}
                onChange={handleFilterChange}
                placeholder="e.g., Boston"
              />
            </div>
            <div className="form-group">
              <label htmlFor="fromDate">Submitted After</label>
              <input
                type="date"
                id="fromDate"
                name="fromDate"
                value={filters.fromDate}
                onChange={handleFilterChange}
              />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '8px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                name="interestedInUs"
                checked={filters.interestedInUs}
                onChange={handleFilterChange}
              />
              Only show candidates interested in our company
            </label>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </form>
      </div>

      {/* Results */}
      {loading ? (
        <p>Loading candidates...</p>
      ) : candidates.length === 0 ? (
        <div className="card" style={{ textAlign: 'center' }}>
          <p>No candidates found matching your criteria.</p>
        </div>
      ) : (
        <>
          <p style={{ marginBottom: '16px', color: '#6b7280' }}>
            Showing {candidates.length} of {pagination?.totalCount} candidates
          </p>
          <div className="candidates-list">
            {candidates.map((candidate) => (
              <div key={candidate.id} className="candidate-card" style={{ marginBottom: '32px' }}>
                {/* Candidate Info Banner */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px 20px',
                    background: '#202731',
                    color: 'white',
                    borderRadius: '8px 8px 0 0',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
                    <h3 style={{ margin: 0, fontSize: '1.25rem' }}>
                      {candidate.firstName} {candidate.lastName}
                    </h3>
                    <span style={{ opacity: 0.9 }}>
                      {candidate.positionType === 'FULLTIME' ? 'Full-Time' : 'Internship'}
                    </span>
                    <span style={{ opacity: 0.9 }}>
                      {candidate.workMode || 'Any'} | {candidate.preferredLocation || 'Location flexible'}
                    </span>
                    <span style={{ opacity: 0.7, fontSize: '0.9rem' }}>
                      Submitted: {new Date(candidate.resumeUploadedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {candidate.matchScore !== null && (
                      <span style={{ background: '#9acfdd', color: '#202731', padding: '4px 12px', borderRadius: '9999px', fontSize: '0.9rem', fontWeight: 600 }}>
                        Match: {candidate.matchScore}%
                      </span>
                    )}
                    {candidate.isInterestedInUs && (
                      <span style={{ background: '#d90b1c', padding: '4px 12px', borderRadius: '9999px', fontSize: '0.9rem', fontWeight: 600 }}>
                        Interested in us
                      </span>
                    )}
                    <button
                      className="btn"
                      style={{ background: 'white', color: '#202731', padding: '8px 20px', fontWeight: 600 }}
                      onClick={() =>
                        handleDownload(candidate.id, `${candidate.firstName}-${candidate.lastName}`)
                      }
                    >
                      Download
                    </button>
                  </div>
                </div>
                {/* Full-width PDF Preview */}
                <div
                  style={{
                    width: '100%',
                    height: '800px',
                    border: '1px solid #e5e7eb',
                    borderTop: 'none',
                    borderRadius: '0 0 8px 8px',
                    overflow: 'hidden',
                    background: '#f9fafb',
                  }}
                >
                  <iframe
                    src={`${resumeApi.getPreviewUrl(candidate.id)}?token=${localStorage.getItem('token')}`}
                    style={{
                      width: '100%',
                      height: '100%',
                      border: 'none',
                    }}
                    title={`Resume - ${candidate.firstName} ${candidate.lastName}`}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-secondary"
                disabled={!pagination.hasPrev}
                onClick={() => searchCandidates(pagination.currentPage - 1)}
              >
                Previous
              </button>
              <span style={{ padding: '8px 16px' }}>
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>
              <button
                className="btn btn-secondary"
                disabled={!pagination.hasNext}
                onClick={() => searchCandidates(pagination.currentPage + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

    </div>
  );
}
