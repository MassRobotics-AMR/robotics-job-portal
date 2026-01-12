import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { candidateApi, companyApi } from '../services/api';
import { settings } from '../config/settings';

export default function CandidateDashboard() {
  const { user, refreshUser } = useAuth();
  const [step, setStep] = useState(1);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [resumeFile, setResumeFile] = useState(null);
  const [profile, setProfile] = useState({
    positionType: '',
    preferredLocation: '',
    workMode: '',
  });
  const [selectedCompanies, setSelectedCompanies] = useState([]);

  useEffect(() => {
    // Load companies for selection
    companyApi.getAllCompanies().then((res) => {
      setCompanies(res.data);
    });

    // Load existing profile data
    if (user?.profile) {
      const p = user.profile;
      setProfile({
        positionType: p.positionType || '',
        preferredLocation: p.preferredLocation || '',
        workMode: p.workMode || '',
      });
      if (p.preferredCompanies) {
        setSelectedCompanies(p.preferredCompanies.map((pc) => pc.company.id));
      }
      // Determine starting step based on profile completeness
      if (p.resumeFilePath && p.positionType && p.preferredCompanies?.length > 0) {
        setStep(4); // All done
      } else if (p.resumeFilePath && p.positionType) {
        setStep(3); // Need company selection
      } else if (p.resumeFilePath) {
        setStep(2); // Need preferences
      }
    }
  }, [user]);

  const handleResumeUpload = async (e) => {
    e.preventDefault();
    if (!resumeFile) {
      setError('Please select a resume file');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await candidateApi.uploadResume(resumeFile);
      setSuccess('Resume uploaded successfully!');
      await refreshUser();
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload resume');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await candidateApi.updateProfile(profile);
      setSuccess('Preferences saved!');
      await refreshUser();
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save preferences');
    } finally {
      setLoading(false);
    }
  };

  const handleCompanySelection = async (e) => {
    e.preventDefault();
    if (selectedCompanies.length === 0) {
      setError('Please select at least one company');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await candidateApi.updateProfile({ preferredCompanyIds: selectedCompanies });
      setSuccess('Company preferences saved! Your profile is complete.');
      await refreshUser();
      setStep(4);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save company preferences');
    } finally {
      setLoading(false);
    }
  };

  const toggleCompany = (companyId) => {
    if (selectedCompanies.includes(companyId)) {
      setSelectedCompanies(selectedCompanies.filter((id) => id !== companyId));
    } else if (selectedCompanies.length < settings.MAX_PREFERRED_COMPANIES) {
      setSelectedCompanies([...selectedCompanies, companyId]);
    }
  };

  return (
    <div className="container">
      <h1 className="page-title">Candidate Dashboard</h1>

      {/* Progress Steps */}
      <div className="steps">
        <div className={`step ${step >= 1 ? (step > 1 ? 'completed' : 'active') : ''}`}>
          <span className="step-number">1</span>
          <span>Resume</span>
        </div>
        <div className={`step ${step >= 2 ? (step > 2 ? 'completed' : 'active') : ''}`}>
          <span className="step-number">2</span>
          <span>Preferences</span>
        </div>
        <div className={`step ${step >= 3 ? (step > 3 ? 'completed' : 'active') : ''}`}>
          <span className="step-number">3</span>
          <span>Companies</span>
        </div>
        <div className={`step ${step >= 4 ? 'completed' : ''}`}>
          <span className="step-number">4</span>
          <span>Done</span>
        </div>
      </div>

      {error && <p className="error-message" style={{ marginBottom: '16px' }}>{error}</p>}
      {success && <p className="success-message" style={{ marginBottom: '16px' }}>{success}</p>}

      {/* Step 1: Resume Upload */}
      {step === 1 && (
        <div className="card">
          <h2 style={{ marginBottom: '16px' }}>Upload Your Resume</h2>
          <p style={{ color: '#6b7280', marginBottom: '24px' }}>
            Upload your resume in PDF format. We'll extract key information to help match you with relevant positions.
          </p>
          <form onSubmit={handleResumeUpload}>
            <div className="form-group">
              <label htmlFor="resume">Resume (PDF only)</label>
              <input
                type="file"
                id="resume"
                accept=".pdf"
                onChange={(e) => setResumeFile(e.target.files[0])}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Uploading...' : 'Upload Resume'}
            </button>
          </form>
        </div>
      )}

      {/* Step 2: Job Preferences */}
      {step === 2 && (
        <div className="card">
          <h2 style={{ marginBottom: '16px' }}>Job Preferences</h2>
          <p style={{ color: '#6b7280', marginBottom: '24px' }}>
            Tell us about your job preferences to help companies find you.
          </p>
          <form onSubmit={handleProfileUpdate}>
            <div className="grid grid-2">
              <div className="form-group">
                <label htmlFor="positionType">Position Type</label>
                <select
                  id="positionType"
                  value={profile.positionType}
                  onChange={(e) => setProfile({ ...profile, positionType: e.target.value })}
                  required
                >
                  <option value="">Select...</option>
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
                  value={profile.workMode}
                  onChange={(e) => setProfile({ ...profile, workMode: e.target.value })}
                  required
                >
                  <option value="">Select...</option>
                  {settings.WORK_MODES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="preferredLocation">Preferred Location</label>
                <input
                  type="text"
                  id="preferredLocation"
                  value={profile.preferredLocation}
                  onChange={(e) => setProfile({ ...profile, preferredLocation: e.target.value })}
                  placeholder="e.g., Boston, MA"
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Preferences'}
            </button>
          </form>
        </div>
      )}

      {/* Step 3: Company Selection */}
      {step === 3 && (
        <div className="card">
          <h2 style={{ marginBottom: '16px' }}>Select Companies of Interest</h2>
          <p style={{ color: '#6b7280', marginBottom: '24px' }}>
            Select up to {settings.MAX_PREFERRED_COMPANIES} companies you're interested in working for.
            Selected: {selectedCompanies.length}/{settings.MAX_PREFERRED_COMPANIES}
          </p>
          <form onSubmit={handleCompanySelection}>
            <div className="company-selector">
              {companies.map((company) => (
                <label
                  key={company.id}
                  className={selectedCompanies.includes(company.id) ? 'selected' : ''}
                >
                  <input
                    type="checkbox"
                    checked={selectedCompanies.includes(company.id)}
                    onChange={() => toggleCompany(company.id)}
                    disabled={
                      !selectedCompanies.includes(company.id) &&
                      selectedCompanies.length >= settings.MAX_PREFERRED_COMPANIES
                    }
                  />
                  {company.name}
                </label>
              ))}
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ marginTop: '16px' }}
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Company Preferences'}
            </button>
          </form>
        </div>
      )}

      {/* Step 4: Completion */}
      {step === 4 && (
        <div className="card" style={{ textAlign: 'center' }}>
          <h2 style={{ marginBottom: '16px', color: '#16a34a' }}>Profile Complete!</h2>
          <p style={{ color: '#6b7280', marginBottom: '24px' }}>
            Your profile is now visible to companies. We'll notify you when there's interest.
          </p>
          <div style={{ textAlign: 'left', maxWidth: '400px', margin: '0 auto' }}>
            <h3 style={{ marginBottom: '12px' }}>Your Profile Summary</h3>
            <p><strong>Name:</strong> {user?.profile?.firstName} {user?.profile?.lastName}</p>
            <p><strong>Position Type:</strong> {user?.profile?.positionType}</p>
            <p><strong>Preferred Work Mode:</strong> {user?.profile?.workMode}</p>
            <p><strong>Location:</strong> {user?.profile?.preferredLocation || 'Not specified'}</p>
            <p><strong>Resume:</strong> {user?.profile?.resumeOriginalName}</p>
            <p>
              <strong>Interested in:</strong>{' '}
              {user?.profile?.preferredCompanies?.map((pc) => pc.company.name).join(', ')}
            </p>
          </div>
          <button
            className="btn btn-secondary"
            style={{ marginTop: '24px' }}
            onClick={() => setStep(1)}
          >
            Update Profile
          </button>
        </div>
      )}
    </div>
  );
}
