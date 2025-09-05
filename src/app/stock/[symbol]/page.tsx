'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StockChart from '@/components/charts/StockChart';
import {
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  EyeIcon,
  EyeSlashIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';

interface StockData {
  symbol: string;
  companyName: string;
  currentPrice: number;
  previousClose: number;
  change: number;
  changePercent: number;
  volume?: number;
  marketCap?: number;
  peRatio?: number;
  dividendYield?: number;
  sector?: string;
  industry?: string;
  high?: number;
  low?: number;
  open?: number;
}

interface RiskMetrics {
  volatility: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  maxDrawdown: number;
  var95: number;
  sharpeRatio?: number;
  beta?: number;
}

export default function StockDetail() {
  const params = useParams();
  const { data: session } = useSession();
  const symbol = params.symbol as string;
  
  const [stock, setStock] = useState<StockData | null>(null);
  const [riskMetrics, setRiskMetrics] = useState<RiskMetrics | null>(null);
  const [historicalData, setHistoricalData] = useState<any[]>([]);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (symbol) {
      fetchStockData();
      fetchHistoricalData();
    }
  }, [symbol]);

  const fetchStockData = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/stocks?symbol=${symbol.toUpperCase()}`);
      
      if (!response.ok) {
        throw new Error('Stock not found');
      }
      
      const data = await response.json();
      setStock(data.stock);
      
      // Check if in watchlist (mock for now)
      setIsInWatchlist(Math.random() > 0.5);
      
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchHistoricalData = async () => {
    try {
      const response = await fetch(`/api/stocks/historical?symbol=${symbol.toUpperCase()}&period=1y`);
      if (response.ok) {
        const data = await response.json();
        setHistoricalData(data.historical || []);
        setRiskMetrics(data.riskMetrics || null);
      }
    } catch (error) {
      console.error('Error fetching historical data:', error);
    }
  };

  const toggleWatchlist = async () => {
    // Mock implementation - in real app, this would call an API
    setIsInWatchlist(!isInWatchlist);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(price);
  };

  const formatNumber = (num: number) => {
    if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T';
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
    return num.toString();
  };

  const getRiskBadgeColor = (risk: string) => {
    switch (risk) {
      case 'HIGH': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'LOW': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !stock) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-red-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
            Stock Not Found
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {error || 'The requested stock symbol could not be found.'}
          </p>
        </div>
      </DashboardLayout>
    );
  }

  const isPositive = stock.change >= 0;
  const TrendIcon = isPositive ? ArrowTrendingUpIcon : ArrowTrendingDownIcon;
  const changeColor = isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-3">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stock.symbol}
                </h1>
                {riskMetrics && (
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRiskBadgeColor(riskMetrics.riskLevel)}`}>
                    {riskMetrics.riskLevel} RISK
                  </span>
                )}
              </div>
              <p className="text-lg text-gray-600 dark:text-gray-400 mt-1">
                {stock.companyName}
              </p>
              <div className="flex items-center space-x-2 mt-2">
                <span className="text-3xl font-bold text-gray-900 dark:text-white">
                  {formatPrice(stock.currentPrice)}
                </span>
                <div className={`flex items-center space-x-1 ${changeColor}`}>
                  <TrendIcon className="w-5 h-5" />
                  <span className="text-lg font-medium">
                    {formatPrice(Math.abs(stock.change))} ({Math.abs(stock.changePercent).toFixed(2)}%)
                  </span>
                </div>
              </div>
            </div>
            
            {session && (
              <button
                onClick={toggleWatchlist}
                className={`inline-flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  isInWatchlist
                    ? 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900 dark:text-red-200'
                    : 'bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900 dark:text-blue-200'
                }`}
              >
                {isInWatchlist ? (
                  <>
                    <EyeSlashIcon className="w-4 h-4 mr-2" />
                    Remove from Watchlist
                  </>
                ) : (
                  <>
                    <EyeIcon className="w-4 h-4 mr-2" />
                    Add to Watchlist
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                Previous Close
              </dt>
              <dd className="text-lg font-medium text-gray-900 dark:text-white">
                {formatPrice(stock.previousClose)}
              </dd>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                Day Range
              </dt>
              <dd className="text-lg font-medium text-gray-900 dark:text-white">
                {stock.low && stock.high 
                  ? `${formatPrice(stock.low)} - ${formatPrice(stock.high)}`
                  : 'N/A'}
              </dd>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                Volume
              </dt>
              <dd className="text-lg font-medium text-gray-900 dark:text-white">
                {stock.volume ? formatNumber(stock.volume) : 'N/A'}
              </dd>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                Market Cap
              </dt>
              <dd className="text-lg font-medium text-gray-900 dark:text-white">
                {stock.marketCap ? formatNumber(stock.marketCap) : 'N/A'}
              </dd>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Price Chart (1 Year)
          </h2>
          <StockChart data={historicalData} />
        </div>

        {/* Risk Analysis */}
        {riskMetrics && (
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Risk Analysis
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Volatility
                </dt>
                <dd className="text-lg font-medium text-gray-900 dark:text-white">
                  {(riskMetrics.volatility * 100).toFixed(1)}%
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Max Drawdown
                </dt>
                <dd className="text-lg font-medium text-gray-900 dark:text-white">
                  {riskMetrics.maxDrawdown.toFixed(1)}%
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  VaR (95%)
                </dt>
                <dd className="text-lg font-medium text-gray-900 dark:text-white">
                  {riskMetrics.var95.toFixed(1)}%
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Sharpe Ratio
                </dt>
                <dd className="text-lg font-medium text-gray-900 dark:text-white">
                  {riskMetrics.sharpeRatio?.toFixed(2) || 'N/A'}
                </dd>
              </div>
            </div>
          </div>
        )}

        {/* Company Info */}
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Company Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Sector
              </dt>
              <dd className="text-lg font-medium text-gray-900 dark:text-white">
                {stock.sector || 'N/A'}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Industry
              </dt>
              <dd className="text-lg font-medium text-gray-900 dark:text-white">
                {stock.industry || 'N/A'}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                P/E Ratio
              </dt>
              <dd className="text-lg font-medium text-gray-900 dark:text-white">
                {stock.peRatio?.toFixed(2) || 'N/A'}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Dividend Yield
              </dt>
              <dd className="text-lg font-medium text-gray-900 dark:text-white">
                {stock.dividendYield ? `${stock.dividendYield.toFixed(2)}%` : 'N/A'}
              </dd>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
