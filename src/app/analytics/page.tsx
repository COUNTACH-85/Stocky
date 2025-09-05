'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import {
  ChartBarIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
} from '@heroicons/react/24/outline';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface AnalyticsData {
  portfolioValue: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
  topPerformers: Array<{ symbol: string; gain: number }>;
  worstPerformers: Array<{ symbol: string; loss: number }>;
  sectorDistribution: Array<{ sector: string; value: number; percentage: number }>;
  performanceHistory: Array<{ date: string; value: number }>;
  riskMetrics: {
    volatility: number;
    sharpeRatio: number;
    maxDrawdown: number;
    beta: number;
  };
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function Analytics() {
  const { data: session, status } = useSession();
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'1W' | '1M' | '3M' | '1Y'>('1M');

  if (status === 'loading') {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (status === 'unauthenticated') {
    redirect('/auth/signin');
  }

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange]);

  const fetchAnalyticsData = async () => {
    try {
      setIsLoading(true);
      
      // Mock analytics data - in real app, this would fetch from API
      const mockData: AnalyticsData = {
        portfolioValue: 125847.50,
        totalGainLoss: 12384.75,
        totalGainLossPercent: 10.89,
        topPerformers: [
          { symbol: 'NVDA', gain: 23.5 },
          { symbol: 'AAPL', gain: 18.2 },
          { symbol: 'MSFT', gain: 15.7 },
        ],
        worstPerformers: [
          { symbol: 'META', loss: -8.3 },
          { symbol: 'TSLA', loss: -12.1 },
          { symbol: 'AMZN', loss: -5.4 },
        ],
        sectorDistribution: [
          { sector: 'Technology', value: 45000, percentage: 35.8 },
          { sector: 'Healthcare', value: 28000, percentage: 22.3 },
          { sector: 'Finance', value: 22000, percentage: 17.5 },
          { sector: 'Consumer', value: 18000, percentage: 14.3 },
          { sector: 'Energy', value: 12847.50, percentage: 10.2 },
        ],
        performanceHistory: generateMockPerformanceData(),
        riskMetrics: {
          volatility: 0.18,
          sharpeRatio: 1.23,
          maxDrawdown: -8.7,
          beta: 1.05,
        }
      };
      
      setAnalyticsData(mockData);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  function generateMockPerformanceData() {
    const data = [];
    const startValue = 113462.75;
    let currentValue = startValue;
    
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() - (29 - i));
      
      const change = (Math.random() - 0.5) * 0.03; // ±1.5% daily change
      currentValue *= (1 + change);
      
      data.push({
        date: date.toISOString().split('T')[0],
        value: Math.round(currentValue * 100) / 100,
      });
    }
    
    return data;
  }

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (isLoading || !analyticsData) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  const isPositive = analyticsData.totalGainLoss >= 0;
  const TrendIcon = isPositive ? ArrowTrendingUpIcon : ArrowTrendingDownIcon;
  const trendColor = isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Portfolio Analytics
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Comprehensive analysis of your investment portfolio performance.
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 dark:text-blue-400 text-sm font-medium">$</span>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                      Portfolio Value
                    </dt>
                    <dd className="text-lg font-medium text-gray-900 dark:text-white">
                      {formatPrice(analyticsData.portfolioValue)}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <TrendIcon className={`h-8 w-8 ${trendColor}`} />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                      Total Gain/Loss
                    </dt>
                    <dd className={`text-lg font-medium ${trendColor}`}>
                      {formatPrice(Math.abs(analyticsData.totalGainLoss))} ({Math.abs(analyticsData.totalGainLossPercent).toFixed(2)}%)
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ChartBarIcon className="h-8 w-8 text-purple-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                      Sharpe Ratio
                    </dt>
                    <dd className="text-lg font-medium text-gray-900 dark:text-white">
                      {analyticsData.riskMetrics.sharpeRatio.toFixed(2)}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-yellow-100 dark:bg-yellow-900 rounded-full flex items-center justify-center">
                    <span className="text-yellow-600 dark:text-yellow-400 text-sm font-medium">β</span>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                      Beta
                    </dt>
                    <dd className="text-lg font-medium text-gray-900 dark:text-white">
                      {analyticsData.riskMetrics.beta.toFixed(2)}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Chart */}
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">
              Portfolio Performance
            </h2>
            <div className="flex space-x-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
              {(['1W', '1M', '3M', '1Y'] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                    timeRange === range
                      ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer>
              <LineChart data={analyticsData.performanceHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={formatDate}
                  stroke="#6b7280"
                  fontSize={12}
                />
                <YAxis 
                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
                  stroke="#6b7280"
                  fontSize={12}
                />
                <Tooltip 
                  formatter={(value: number) => [formatPrice(value), 'Portfolio Value']}
                  labelFormatter={(label) => `Date: ${formatDate(label)}`}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#2563eb"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: '#2563eb' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top/Bottom Performers */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-6">
              Performance Leaders
            </h2>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-green-600 dark:text-green-400 mb-3 flex items-center">
                  <TrendingUpIcon className="w-4 h-4 mr-1" />
                  Top Performers
                </h3>
                <div className="space-y-2">
                  {analyticsData.topPerformers.map((stock, index) => (
                    <div key={stock.symbol} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded flex items-center justify-center mr-3">
                          <span className="text-white text-xs font-medium">
                            {stock.symbol.charAt(0)}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {stock.symbol}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-green-600 dark:text-green-400">
                        +{stock.gain.toFixed(1)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-red-600 dark:text-red-400 mb-3 flex items-center">
                  <TrendingDownIcon className="w-4 h-4 mr-1" />
                  Underperformers
                </h3>
                <div className="space-y-2">
                  {analyticsData.worstPerformers.map((stock, index) => (
                    <div key={stock.symbol} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-6 h-6 bg-gradient-to-br from-red-500 to-orange-600 rounded flex items-center justify-center mr-3">
                          <span className="text-white text-xs font-medium">
                            {stock.symbol.charAt(0)}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {stock.symbol}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-red-600 dark:text-red-400">
                        {stock.loss.toFixed(1)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Sector Distribution */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-6">
              Sector Distribution
            </h2>
            
            <div style={{ width: '100%', height: '250px' }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={analyticsData.sectorDistribution}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ sector, percentage }) => `${sector} (${percentage.toFixed(1)}%)`}
                  >
                    {analyticsData.sectorDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatPrice(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Risk Metrics */}
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-6">
            Risk Metrics
          </h2>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Volatility
              </dt>
              <dd className="text-2xl font-bold text-gray-900 dark:text-white">
                {(analyticsData.riskMetrics.volatility * 100).toFixed(1)}%
              </dd>
            </div>
            <div className="text-center">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Sharpe Ratio
              </dt>
              <dd className="text-2xl font-bold text-gray-900 dark:text-white">
                {analyticsData.riskMetrics.sharpeRatio.toFixed(2)}
              </dd>
            </div>
            <div className="text-center">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Max Drawdown
              </dt>
              <dd className="text-2xl font-bold text-red-600 dark:text-red-400">
                {analyticsData.riskMetrics.maxDrawdown.toFixed(1)}%
              </dd>
            </div>
            <div className="text-center">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Beta
              </dt>
              <dd className="text-2xl font-bold text-gray-900 dark:text-white">
                {analyticsData.riskMetrics.beta.toFixed(2)}
              </dd>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
