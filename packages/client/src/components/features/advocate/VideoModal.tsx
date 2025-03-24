import React from 'react';
import { Modal } from '../../../components/shared';
import VideoTestimonial from './VideoTestimonial';

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  questions: string[];
  onComplete: (videoUrls: string[]) => void;
}

const VideoModal: React.FC<VideoModalProps> = ({
  isOpen,
  onClose,
  questions,
  onComplete
}) => {
  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose}
      title="Record Video Testimonial"
      maxWidth="max-w-4xl"
    >
      <VideoTestimonial
        questions={questions}
        onComplete={onComplete}
        onCancel={onClose}
      />
    </Modal>
  );
};

export default VideoModal; 