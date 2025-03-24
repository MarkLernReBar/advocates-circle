import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { getChallenge, submitChallenge, Challenge } from '../../services/challenges';
import { getCurrentUserId } from '../../services/auth';
import { VideoModal } from '../../components/features/advocate';
import { Typography, Button } from '../../components/base';
import { LoadingContainer, Card } from '../../components/shared';
import { linkifyText } from '../../utils/text-utils';

const ChallengeDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [proofLink, setProofLink] = useState('');
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showVideoRecorder, setShowVideoRecorder] = useState(false);
  const [videoUrls, setVideoUrls] = useState<string[]>([]);

  useEffect(() => {
    const loadChallenge = async () => {
      if (!id) return;
      
      try {
        const data = await getChallenge(id);
        setChallenge(data);
        setLoading(false);
      } catch (err) {
        console.error('Error loading challenge:', err);
        setError('Failed to load challenge. Please try again later.');
        setLoading(false);
      }
    };

    loadChallenge();
  }, [id]);

  const goBack = () => {
    navigate(-1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!id) return;
    
    // For video testimonials, use the video URLs as the proof link
    if (challenge?.completionType === 'video' && videoUrls.length > 0) {
      const videoProof = JSON.stringify(videoUrls);
      submitVideoTestimonial(videoProof);
      return;
    }
    
    if (!proofLink.trim()) {
      setSubmitError('Please provide a proof link.');
      return;
    }
    
    setSubmitting(true);
    setSubmitError(null);
    
    try {
      await submitChallenge(id, {
        proofLink,
        userFeedback: feedback
      });
      
      setSubmitSuccess(true);
      setProofLink('');
      setFeedback('');
    } catch (err) {
      console.error('Error submitting challenge:', err);
      setSubmitError('Failed to submit challenge. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };
  
  const startVideoRecording = () => {
    setShowVideoRecorder(true);
  };
  
  const cancelVideoRecording = () => {
    setShowVideoRecorder(false);
  };
  
  const handleVideosComplete = (videos: string[]) => {
    setVideoUrls(videos);
    setShowVideoRecorder(false);
    
    // Auto-submit with the recorded videos
    if (videos.length > 0 && id) {
      const videoProof = JSON.stringify(videos);
      submitVideoTestimonial(videoProof);
    }
  };
  
  const submitVideoTestimonial = async (videoProof: string) => {
    if (!id) return;
    
    setSubmitting(true);
    setSubmitError(null);
    
    try {
      await submitChallenge(id, {
        proofLink: videoProof,
        userFeedback: feedback
      });
      
      setSubmitSuccess(true);
      setVideoUrls([]);
    } catch (err) {
      console.error('Error submitting video testimonial:', err);
      setSubmitError('Failed to submit video testimonial. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };
  
  // Get video questions from challenge extra params
  const getVideoQuestions = (): string[] => {
    if (!challenge) return [];
    
    const questionsFromChallenge = challenge.extraParams?.videoQuestions as string[] || [];
    
    // If there are no questions defined, use a default one
    if (questionsFromChallenge.length === 0) {
      return ['Please share your thoughts about this challenge.'];
    }
    
    return questionsFromChallenge;
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-6">
        {/* Navigation */}
        <div className="mb-4 flex flex-wrap items-center text-sm gap-2">
          <Link to="/advocate" className="text-navy-700 hover:text-navy-900">Dashboard</Link>
          <span className="text-gray-400">/</span>
          <Link to="/advocate/challenges" className="text-navy-700 hover:text-navy-900">Challenges</Link>
          <span className="text-gray-400">/</span>
          <span className="text-gray-500">{challenge?.title || 'Challenge Details'}</span>
        </div>
        
        {/* Back button */}
        <Button 
          variant="text" 
          size="small" 
          onClick={goBack} 
          className="mb-6 flex items-center"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
          }
        >
          Back
        </Button>

        <LoadingContainer isLoading={loading}>
          {error ? (
            <div className="bg-red-50 p-6 rounded-md">
              <Typography variant="h4" className="text-red-700 mb-2">Error</Typography>
              <Typography variant="body1" className="text-red-700">{error}</Typography>
              <Button 
                variant="secondary" 
                className="mt-4" 
                onClick={goBack}
              >
                Go Back
              </Button>
            </div>
          ) : !challenge ? (
            <div className="bg-red-50 p-6 rounded-md">
              <Typography variant="h4" className="text-red-700 mb-2">Challenge Not Found</Typography>
              <Typography variant="body1" className="text-red-700">The challenge you're looking for doesn't exist.</Typography>
              <Button 
                variant="secondary" 
                className="mt-4" 
                onClick={goBack}
              >
                Go Back
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Challenge Details */}
              <div className="lg:col-span-2">
                <Card variant="default" className="overflow-hidden">
                  {challenge.imageUrl && (
                    <div className="h-56 overflow-hidden">
                      <img 
                        src={challenge.imageUrl} 
                        alt={challenge.title} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  
                  <Card.Content>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="inline-flex items-center bg-primary-main bg-opacity-10 text-primary-main px-3 py-1 rounded-full text-sm font-medium">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        {challenge.pointsValue} Points
                      </span>
                      <span className="inline-flex items-center bg-navy-100 text-navy-800 px-3 py-1 rounded-full text-sm font-medium">
                        {challenge.category || 'Community'}
                      </span>
                    </div>
                    
                    <Typography variant="h2" className="mb-4">{challenge.title}</Typography>
                    
                    <Typography variant="body1" className="mb-6 whitespace-pre-line">{linkifyText(challenge.description)}</Typography>
                    
                    <div className="grid grid-cols-2 gap-4 border-t border-gray-200 pt-6">
                      <div>
                        <Typography variant="subtitle2" color="#6B7280">Start Date</Typography>
                        <Typography variant="body1">{formatDate(challenge.startDate)}</Typography>
                      </div>
                      <div>
                        <Typography variant="subtitle2" color="#6B7280">End Date</Typography>
                        <Typography variant="body1">{formatDate(challenge.endDate)}</Typography>
                      </div>
                      <div>
                        <Typography variant="subtitle2" color="#6B7280">Required Tier</Typography>
                        <Typography variant="body1">Tier {challenge.requiredTier}</Typography>
                      </div>
                      <div>
                        <Typography variant="subtitle2" color="#6B7280">Completion Type</Typography>
                        <Typography variant="body1" className="capitalize">{challenge.completionType}</Typography>
                      </div>
                    </div>
                  </Card.Content>
                </Card>
              </div>
              
              {/* Submission Section */}
              <div className="lg:col-span-1">
                <Card variant="default">
                  <Card.Content>
                    <Typography variant="h3" className="mb-4">
                      {submitSuccess ? 'Submission Received' : 'Submit Your Work'}
                    </Typography>
                    
                    {submitSuccess ? (
                      <div className="text-center">
                        <div className="mb-4 mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <Typography variant="h4" className="mb-2 text-green-700">Success!</Typography>
                        <Typography variant="body1" className="mb-6 text-gray-600">
                          Your challenge submission has been received and will be reviewed by our team.
                        </Typography>
                        <div className="flex flex-col gap-2">
                          <Button
                            variant="primary"
                            onClick={() => navigate('/advocate/submissions')}
                            fullWidth
                          >
                            View My Submissions
                          </Button>
                          <Button
                            variant="secondary"
                            onClick={() => navigate('/advocate/challenges')}
                            fullWidth
                          >
                            Explore More Challenges
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmit}>
                        {/* Completion Steps */}
                        <div className="mb-6">
                          <div className="flex items-center mb-4">
                            <div className="flex-shrink-0 h-8 w-8 rounded-full bg-teal-500 text-white flex items-center justify-center">
                              1
                            </div>
                            <div className="ml-4">
                              <Typography variant="subtitle1">Complete the Challenge</Typography>
                            </div>
                          </div>
                          <div className="flex items-center mb-4">
                            <div className="flex-shrink-0 h-8 w-8 rounded-full bg-navy-100 text-navy-700 flex items-center justify-center">
                              2
                            </div>
                            <div className="ml-4">
                              <Typography variant="subtitle1">Submit Your Proof</Typography>
                            </div>
                          </div>
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-8 w-8 rounded-full bg-navy-100 text-navy-700 flex items-center justify-center">
                              3
                            </div>
                            <div className="ml-4">
                              <Typography variant="subtitle1">Get Verified & Earn Points</Typography>
                            </div>
                          </div>
                        </div>

                        {challenge?.completionType === 'video' ? (
                          <div className="mb-6">
                            <Typography variant="body2" className="mb-4 text-gray-600">
                              This challenge requires you to record a video testimonial. Please click the button below to start recording.
                            </Typography>
                            <Button
                              variant="primary"
                              onClick={startVideoRecording}
                              fullWidth
                              icon={
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                              }
                            >
                              Start Recording Video
                            </Button>
                          </div>
                        ) : (
                          <div className="mb-4">
                            <label htmlFor="proofLink" className="block text-sm font-medium text-gray-700 mb-1">
                              {challenge?.completionType === 'url' ? 'Submission URL' : 'Proof of Completion'}
                            </label>
                            <input
                              type="text"
                              id="proofLink"
                              value={proofLink}
                              onChange={(e) => setProofLink(e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-main focus:border-primary-main"
                              placeholder={
                                challenge?.completionType === 'url' 
                                ? 'https://example.com/your-submission' 
                                : 'Link to your proof of completion'
                              }
                            />
                          </div>
                        )}
                        
                        <div className="mb-6">
                          <label htmlFor="feedback" className="block text-sm font-medium text-gray-700 mb-1">
                            Feedback (Optional)
                          </label>
                          <textarea
                            id="feedback"
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-main focus:border-primary-main"
                            placeholder="Share your thoughts about this challenge"
                          ></textarea>
                        </div>
                        
                        {submitError && (
                          <div className="mb-4 bg-red-50 p-4 rounded-md">
                            <Typography variant="body2" className="text-red-700">{submitError}</Typography>
                          </div>
                        )}
                        
                        {challenge?.completionType !== 'video' && (
                          <Button
                            type="submit"
                            variant="primary"
                            fullWidth
                            loading={submitting}
                            disabled={submitting}
                          >
                            Submit Challenge
                          </Button>
                        )}
                      </form>
                    )}
                  </Card.Content>
                </Card>
                
                <div className="mt-4">
                  <Card variant="default">
                    <Card.Content>
                      <div className="flex items-start">
                        <div className="flex-shrink-0 mt-1">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary-main" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <Typography variant="subtitle1" className="text-navy-800">Need Help?</Typography>
                          <Typography variant="body2" className="text-gray-600 mt-1">
                            If you have any questions about this challenge, please contact our support team.
                          </Typography>
                          <a 
                            href="mailto:support@example.com" 
                            className="mt-2 inline-block text-primary-main hover:text-primary-dark font-medium text-sm"
                          >
                            support@example.com
                          </a>
                        </div>
                      </div>
                    </Card.Content>
                  </Card>
                </div>
              </div>
            </div>
          )}
        </LoadingContainer>
      </div>

      {/* Video Modal */}
      <VideoModal 
        isOpen={showVideoRecorder}
        onClose={cancelVideoRecording}
        questions={getVideoQuestions()}
        onComplete={handleVideosComplete}
      />
    </div>
  );
};

export default ChallengeDetailPage; 