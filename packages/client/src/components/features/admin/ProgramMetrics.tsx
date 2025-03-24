import React, { useState, useEffect } from 'react';
import Typography from '../../../components/base/Typography';
import Card from '../../../components/shared/Card';
import { LoadingContainer } from '../../../components/shared';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

// Mock data for metrics
const mockData = {
  programOverview: {
    totalAdvocates: 124,
    activeAdvocates: 87,
    totalSubmissions: 526,
    approvalRate: 0.82, // 82%
    totalRewards: 124350, // points
  },
  
  submissionsByType: {
    labels: ['Blog Posts', 'Conference Talks', 'Open Source', 'Social Media', 'Other'],
    data: [42, 13, 22, 15, 8],
  },
  
  submissionsOverTime: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    submissions: [18, 24, 32, 45, 39, 52, 63, 59, 71, 65, 58, 0], // Current year data
  },
  
  advocateActivity: {
    labels: ['Super Active', 'Active', 'Occasional', 'Inactive'],
    data: [22, 65, 28, 9],
  },
  
  topAdvocates: [
    { name: 'Sarah Johnson', submissions: 32, points: 4850 },
    { name: 'Michael Chen', submissions: 28, points: 4320 },
    { name: 'Alex Rodriguez', submissions: 27, points: 3960 },
    { name: 'Priya Patel', submissions: 24, points: 3640 },
    { name: 'James Wilson', submissions: 21, points: 3120 },
  ],
  
  rewardsClaimed: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    data: [5, 8, 12, 10, 14, 16, 15, 18, 20, 17, 22, 0], // Current year data
  }
};

export const ProgramMetrics: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [timeframe, setTimeframe] = useState('year');
  const [metrics, setMetrics] = useState(mockData);
  
  useEffect(() => {
    // Simulate API call to fetch metrics
    const fetchMetrics = async () => {
      setIsLoading(true);
      
      // Simulate delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real app, you would fetch actual metrics here
      setMetrics(mockData);
      setIsLoading(false);
    };
    
    fetchMetrics();
  }, [timeframe]);
  
  // Chart configurations
  const submissionsOverTimeConfig = {
    labels: metrics.submissionsOverTime.labels,
    datasets: [
      {
        label: 'Submissions',
        data: metrics.submissionsOverTime.submissions,
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.2,
      }
    ],
  };
  
  const submissionsByTypeConfig = {
    labels: metrics.submissionsByType.labels,
    datasets: [
      {
        label: 'Submissions by Type',
        data: metrics.submissionsByType.data,
        backgroundColor: [
          'rgba(255, 99, 132, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
        ],
        borderWidth: 1,
      }
    ],
  };
  
  const advocateActivityConfig = {
    labels: metrics.advocateActivity.labels,
    datasets: [
      {
        label: 'Advocate Activity',
        data: metrics.advocateActivity.data,
        backgroundColor: [
          'rgba(54, 162, 235, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(255, 99, 132, 0.6)',
        ],
        borderColor: [
          'rgba(54, 162, 235, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(255, 99, 132, 1)',
        ],
        borderWidth: 1,
      }
    ],
  };
  
  const rewardsClaimedConfig = {
    labels: metrics.rewardsClaimed.labels,
    datasets: [
      {
        label: 'Rewards Claimed',
        data: metrics.rewardsClaimed.data,
        backgroundColor: 'rgba(153, 102, 255, 0.5)',
      }
    ],
  };
  
  if (isLoading) {
    return (
      <LoadingContainer isLoading={true} overlay={false}>
        <div className="h-96"></div>
      </LoadingContainer>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* Time Period Selector */}
      <div className="flex justify-end mb-4">
        <div className="inline-flex border rounded-md overflow-hidden shadow-sm">
          <button 
            onClick={() => setTimeframe('month')} 
            className={`px-4 py-2 text-sm ${timeframe === 'month' ? 'bg-blue-50 text-blue-700' : 'bg-white text-gray-700'}`}
          >
            Month
          </button>
          <button 
            onClick={() => setTimeframe('quarter')} 
            className={`px-4 py-2 text-sm border-l ${timeframe === 'quarter' ? 'bg-blue-50 text-blue-700' : 'bg-white text-gray-700'}`}
          >
            Quarter
          </button>
          <button 
            onClick={() => setTimeframe('year')} 
            className={`px-4 py-2 text-sm border-l ${timeframe === 'year' ? 'bg-blue-50 text-blue-700' : 'bg-white text-gray-700'}`}
          >
            Year
          </button>
          <button 
            onClick={() => setTimeframe('all')} 
            className={`px-4 py-2 text-sm border-l ${timeframe === 'all' ? 'bg-blue-50 text-blue-700' : 'bg-white text-gray-700'}`}
          >
            All Time
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <Card className="p-4">
          <div className="text-center">
            <Typography variant="h2" className="text-blue-600">
              {metrics.programOverview.totalAdvocates}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Total Advocates
            </Typography>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <Typography variant="h2" className="text-green-600">
              {metrics.programOverview.activeAdvocates}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Active Advocates
            </Typography>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <Typography variant="h2" className="text-purple-600">
              {metrics.programOverview.totalSubmissions}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Total Submissions
            </Typography>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <Typography variant="h2" className="text-indigo-600">
              {(metrics.programOverview.approvalRate * 100).toFixed(0)}%
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Approval Rate
            </Typography>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <Typography variant="h2" className="text-yellow-600">
              {metrics.programOverview.totalRewards.toLocaleString()}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Total Points Awarded
            </Typography>
          </div>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card elevation="medium">
          <Card.Content>
            <Typography variant="h4" className="mb-4">Submissions Over Time</Typography>
            <div className="h-80">
              <Line 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'top',
                    },
                  },
                }} 
                data={submissionsOverTimeConfig} 
              />
            </div>
          </Card.Content>
        </Card>
        
        <Card elevation="medium">
          <Card.Content>
            <Typography variant="h4" className="mb-4">Submissions by Type</Typography>
            <div className="h-80">
              <Doughnut 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'top',
                    },
                  },
                }}
                data={submissionsByTypeConfig} 
              />
            </div>
          </Card.Content>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card elevation="medium">
          <Card.Content>
            <Typography variant="h4" className="mb-4">Advocate Activity</Typography>
            <div className="h-80">
              <Doughnut 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'top',
                    },
                  },
                }}
                data={advocateActivityConfig} 
              />
            </div>
          </Card.Content>
        </Card>
        
        <Card elevation="medium">
          <Card.Content>
            <Typography variant="h4" className="mb-4">Rewards Claimed</Typography>
            <div className="h-80">
              <Bar 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'top',
                    },
                  },
                }}
                data={rewardsClaimedConfig} 
              />
            </div>
          </Card.Content>
        </Card>
      </div>

      {/* Top Advocates */}
      <Card elevation="medium">
        <Card.Content>
          <Typography variant="h4" className="mb-4">Top Advocates</Typography>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rank
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Advocate
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Submissions
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Points
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {metrics.topAdvocates.map((advocate, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold">
                          {advocate.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">{advocate.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {advocate.submissions}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {advocate.points.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card.Content>
      </Card>
    </div>
  );
}; 