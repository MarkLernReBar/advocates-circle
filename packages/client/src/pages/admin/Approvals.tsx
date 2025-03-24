import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { logout } from '../../services/auth';
import { getPendingSubmissions, reviewSubmission, ChallengeSubmission } from '../../services/challenges';
import { LoadingContainer } from '../../components/shared';

const AdminApprovalsPage: React.FC = () => {
  const [submissions, setSubmissions] = useState<ChallengeSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        setLoading(true);
        console.log('Fetching pending submissions for approval...');
        const pendingSubmissions = await getPendingSubmissions();
        console.log('Submissions loaded:', pendingSubmissions);
        setSubmissions(pendingSubmissions);
        setLoading(false);
      } catch (err) {
        console.error('Error loading submissions:', err);
        setError('Failed to load submissions. Please try again later.');
        setLoading(false);
      }
    };
    
    fetchSubmissions();
  }, []);

  const handleApprove = async (submissionId: string) => {
    try {
      console.log(`Approving submission: ${submissionId}`);
      await reviewSubmission(submissionId, { 
        status: 'approved',
        adminNotes: 'Approved by admin',
        pointsAwarded: getPointsFromSubmission(submissionId)
      });
      
      // Update local state to reflect the change
      setSubmissions(submissions.map(sub => 
        sub.completionId === submissionId ? {...sub, verificationStatus: 'approved'} : sub
      ));
    } catch (err) {
      console.error('Error approving submission:', err);
      alert('Failed to approve the submission. Please try again.');
    }
  };

  const handleReject = async (submissionId: string) => {
    try {
      console.log(`Rejecting submission: ${submissionId}`);
      await reviewSubmission(submissionId, { 
        status: 'rejected',
        adminNotes: 'Rejected by admin'
      });
      
      // Update local state to reflect the change
      setSubmissions(submissions.map(sub => 
        sub.completionId === submissionId ? {...sub, verificationStatus: 'rejected'} : sub
      ));
    } catch (err) {
      console.error('Error rejecting submission:', err);
      alert('Failed to reject the submission. Please try again.');
    }
  };

  const getPointsFromSubmission = (submissionId: string): number => {
    const submission = submissions.find(s => s.completionId === submissionId);
    return submission?.challenge?.pointsValue || 0;
  };

  const handleLogout = () => {
    logout();
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const pendingSubmissions = submissions.filter(sub => sub.verificationStatus === 'pending');

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Approval Management</h1>
        <p className="text-gray-600 mt-1">Review and approve challenge submissions from users</p>
      </div>
      
      {loading ? (
        <LoadingContainer isLoading={true} overlay={false}>
          <div className="h-32"></div>
        </LoadingContainer>
      ) : error ? (
        <div className="bg-red-50 p-6 rounded-lg shadow text-center">
          <p className="text-red-700">{error}</p>
        </div>
      ) : pendingSubmissions.length === 0 ? (
        <div className="bg-white p-6 rounded-lg shadow text-center">
          <p className="text-gray-600">No pending submissions to review.</p>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Challenge
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Submitted
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Proof
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {pendingSubmissions.map((submission) => (
                <tr key={submission.completionId}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <img 
                          className="h-10 w-10 rounded-full" 
                          src={`https://ui-avatars.com/api/?name=${submission.user?.name?.replace(/ /g, '+') || 'User'}`} 
                          alt="" 
                        />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{submission.user?.name || 'Unknown User'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{submission.challenge?.title || 'Unknown Challenge'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{formatDate(submission.submissionDate)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <a 
                      href={submission.proofLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-900"
                    >
                      View Proof
                    </a>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <button 
                      onClick={() => handleApprove(submission.completionId)}
                      className="inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none"
                    >
                      Approve
                    </button>
                    <button 
                      onClick={() => handleReject(submission.completionId)}
                      className="inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none"
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {/* Show recently approved/rejected submissions */}
      {submissions.some(sub => sub.verificationStatus !== 'pending') && (
        <div className="mt-8">
          <h3 className="text-lg font-medium mb-4">Recently Processed</h3>
          <div className="bg-white shadow overflow-hidden rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Challenge
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Submitted
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {submissions.filter(sub => sub.verificationStatus !== 'pending').map((submission) => (
                  <tr key={submission.completionId}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{submission.user?.name || 'Unknown User'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{submission.challenge?.title || 'Unknown Challenge'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{formatDate(submission.submissionDate)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        submission.verificationStatus === 'approved' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {submission.verificationStatus === 'approved' ? 'Approved' : 'Rejected'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminApprovalsPage; 