import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Loader2, AlertCircle } from 'lucide-react';

const UrlRedirect: React.FC = () => {
  const { shortCode } = useParams<{ shortCode: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const redirectToOriginal = async () => {
      if (!shortCode) {
        setError('Invalid short code');
        setIsLoading(false);
        return;
      }

      try {
        console.log(`Fetching URL for shortCode: ${shortCode}`);
        
        // Fetch the URL from the backend
        const response = await axios.get(`/urls/${shortCode}`);
        const urlData = response.data;
        
        console.log(`Found URL: ${urlData.originalUrl}, redirecting...`);
        
        // Increment click count (this is now handled by the backend)
        // The backend will automatically increment clicks when fetching
        
        // Redirect to the original URL
        window.location.href = urlData.originalUrl;
        
      } catch (error: any) {
        console.error('Error fetching URL:', error);
        
        if (error.response?.status === 404) {
          setError('URL not found');
        } else {
          setError('Error loading URL');
        }
        
        setIsLoading(false);
      }
    };

    redirectToOriginal();
  }, [shortCode, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin mx-auto mb-4" size={48} />
          <h2 className="text-xl font-semibold text-gray-700">
            Redirecting to your destination...
          </h2>
          <p className="text-gray-500 mt-2">
            Please wait while we redirect you to the original URL.
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <AlertCircle className="mx-auto mb-4 text-red-500" size={48} />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">
            {error}
          </h2>
          <p className="text-gray-500 mb-6">
            The shortened URL you're looking for could not be found or has expired.
          </p>
          <button
            onClick={() => navigate('/')}
            className="btn btn-primary"
          >
            Go to Homepage
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default UrlRedirect;
