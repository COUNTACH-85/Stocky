'use client';

import { useState } from 'react';
import { 
  ArrowTrendingUpIcon, 
  ArrowTrendingDownIcon,
  EyeIcon,
  EyeSlashIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';

export interface StockData {
  symbol: string;
  companyName: string;
  currentPrice: number;
  previousClose: number;
  change: number;
  changePercent: number;
  volume?: number;
  marketCap?: number;
  peRatio?: number;
  riskLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
}

interface StockCardProps {
  stock: StockData;
  isInWatchlist?: boolean;
  onToggleWatchlist?: (symbol: string) => void;
  onViewDetails?: (symbol: string) => void;
  showRisk?: boolean;
}

export default function StockCard({
  stock,
  isInWatchlist = false,
  onToggleWatchlist,
  onViewDetails,
  showRisk = true
}: StockCardProps) {
  const [isLoading, setIsLoading] = useState(false);

  const isPositive = stock.change >= 0;
  const changeColor = isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
  const TrendIcon = isPositive ? ArrowTrendingUpIcon : ArrowTrendingDownIcon;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(price);
  };

  const formatNumber = (num: number) => {
    if (num >= 1e12) {
      return (num / 1e12).toFixed(2) + 'T';
    } else if (num >= 1e9) {
      return (num / 1e9).toFixed(2) + 'B';
    } else if (num >= 1e6) {
      return (num / 1e6).toFixed(2) + 'M';
    } else if (num >= 1e3) {
      return (num / 1e3).toFixed(2) + 'K';
    }
    return num.toString();
  };

  const getRiskBadgeColor = (risk: string) => {
    switch (risk) {
      case 'HIGH':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'LOW':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const handleToggleWatchlist = async () => {
    if (!onToggleWatchlist) return;
    
    setIsLoading(true);
    try {
      await onToggleWatchlist(stock.symbol);
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewDetails = () => {
    if (onViewDetails) {
      onViewDetails(stock.symbol);
    }
  };

  return (
<div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-shadow duration-200">
      {/* Header */}
<div className="flex items-start justify-between mb-4">
<div className="flex-1">
<h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {stock.symbol}
          </h3>
<p className="text-sm text-gray-600 dark:text-gray-400 truncate">
            {stock.companyName}
          </p>
        </div>
        
        {/* Risk Badge */}
        {showRisk && stock.riskLevel && (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRiskBadgeColor(stock.riskLevel)}`}>
            {stock.riskLevel}
          </span>
        )}
      </div>

      {/* Price Information */}
<div className="mb-4">
<div className="flex items-baseline space-x-2">
<span className="text-2xl font-bold text-gray-900 dark:text-white">
            {formatPrice(stock.currentPrice)}
          </span>
          <div className={`flex items-center space-x-1 ${changeColor}`}>
<TrendIcon className="w-4 h-4" />
<span className="text-sm font-medium">
              {formatPrice(Math.abs(stock.change))} ({Math.abs(stock.changePercent).toFixed(2)}%)
            </span>
          </div>
        </div>
<p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Previous close: {formatPrice(stock.previousClose)}
        </p>
      </div>

      {/* Additional Metrics */}
      {(stock.volume || stock.marketCap || stock.peRatio) && (
<div className="grid grid-cols-2 gap-4 mb-4 text-sm">
          {stock.volume && (
            <div>
<span className="text-gray-500 dark:text-gray-400">Volume</span>
<p className="font-medium text-gray-900 dark:text-white">
                {formatNumber(stock.volume)}
              </p>
            </div>
          )}
          {stock.marketCap && (
            <div>
<span className="text-gray-500 dark:text-gray-400">Market Cap</span>
<p className="font-medium text-gray-900 dark:text-white">
                {formatNumber(stock.marketCap)}
              </p>
            </div>
          )}
          {stock.peRatio && (
            <div>
<span className="text-gray-500 dark:text-gray-400">P/E Ratio</span>
<p className="font-medium text-gray-900 dark:text-white">
                {stock.peRatio.toFixed(2)}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
<div className="flex space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={handleViewDetails}
className="flex-1 inline-flex items-center justify-center px-4 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
<ChartBarIcon className="w-4 h-4 mr-2" />
          View Details
        </button>
        
        {onToggleWatchlist && (
          <button
            onClick={handleToggleWatchlist}
            disabled={isLoading}
            className={`inline-flex items-center justify-center px-4 py-2 shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors ${
              isInWatchlist
                ? 'text-red-700 dark:text-red-200 bg-red-100 dark:bg-red-900 hover:bg-red-200 dark:hover:bg-red-800 focus:ring-red-500 border border-red-300 dark:border-red-700'
                : 'text-blue-700 dark:text-blue-200 bg-blue-100 dark:bg-blue-900 hover:bg-blue-200 dark:hover:bg-blue-800 focus:ring-blue-500 border border-blue-300 dark:border-blue-700'
            } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isLoading ? (
<div className="w-4 h-4 mr-2 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : isInWatchlist ? (
<EyeSlashIcon className="w-4 h-4 mr-2" />
            ) : (
<EyeIcon className="w-4 h-4 mr-2" />
            )}
            {isInWatchlist ? 'Remove' : 'Watch'}
          </button>
        )}
      </div>
    </div>
  );
}
