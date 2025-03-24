import React from 'react';
import { Link } from 'react-router-dom';
import { Typography, Button } from '../components/base';
import { Card } from '../components/shared';

const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-100">
      <Card className="max-w-md" elevation="medium">
        <Card.Content className="text-center py-8">
          <Typography variant="h1" color="error" className="mb-4">
            404
          </Typography>
          
          <Typography variant="h3" gutterBottom>
            Page Not Found
          </Typography>
          
          <Typography variant="body1" color="subtle" className="mb-6">
            The page you are looking for doesn't exist or has been moved.
          </Typography>
          
          <Link to="/advocate">
            <Button variant="primary" size="medium">
              Return to Dashboard
            </Button>
          </Link>
        </Card.Content>
      </Card>
    </div>
  );
};

export default NotFoundPage; 