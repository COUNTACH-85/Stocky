'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StockCard, { type StockData } from '@/components/ui/StockCard';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  EyeIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';

export default function Watchlist() {
  const { data: session, status } = useSession();
  const [watchlist, setWatchlist] = useState<StockData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'HIGH' | 'MEDIUM' | 'LOW'>('ALL');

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
    fetchWatchlist();
  }, []);

  const fetchWatchlist = async () => {
    try {
      setIsLoading(true);
      // Mock watchlist - in real app, this would fetch user's actual watchlist
      const mockWatchlist = ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'AMZN', 'META'];
      
      const watchlistData = [];
      for (const symbol of mockWatchlist) {
        const response = await fetch(`/api/stocks?symbol=${symbol}`);
        if (response.ok) {
          const data = await response.json();
          const stock = data.stock;
          
          // Mock risk level
          const volatility = 0.1 + Math.random() * 0.4;
          const riskLevel = volatility < 0.15 ? 'LOW' : volatility < 0.30 ? 'MEDIUM' : 'HIGH';
          
          watchlistData.push({
            ...stock,
            riskLevel,
          });
        }
      }
      
      setWatchlist(watchlistData);
    } catch (error) {
      console.error('Error fetching watchlist:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    try {
      const response = await fetch(`/api/stocks?search=${encodeURIComponent(query)}`);
      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.results || []);
        setShowSearchResults(true);
      }
    } catch (error) {
      console.error('Error searching stocks:', error);
    }
  };

  const addToWatchlist = async (symbol: string) => {
    try {
      const response = await fetch(`/api/stocks?symbol=${symbol}`);
      if (response.ok) {
        const data = await response.json();
        const newStock = data.stock;
        
        // Check if stock is already in watchlist
        if (!watchlist.find(stock => stock.symbol === newStock.symbol)) {
          // Mock risk level
          const volatility = 0.1 + Math.random() * 0.4;
          const riskLevel = volatility < 0.15 ? 'LOW' : volatility < 0.30 ? 'MEDIUM' : 'HIGH';
          
          const updatedWatchlist = [...watchlist, { ...newStock, riskLevel }];
          setWatchlist(updatedWatchlist);
          setSearchQuery('');
          setShowSearchResults(false);
        }
      }
    } catch (error) {
      console.error('Error adding to watchlist:', error);
    }
  };

  const removeFromWatchlist = async (symbol: string) => {
    const updatedWatchlist = watchlist.filter(stock => stock.symbol !== symbol);
    setWatchlist(updatedWatchlist);
  };

  const handleToggleWatchlist = async (symbol: string) => {
    const isInWatchlist = watchlist.find(stock => stock.symbol === symbol);
    if (isInWatchlist) {
      await removeFromWatchlist(symbol);
    } else {
      await addToWatchlist(symbol);
    }
  };

  const filteredWatchlist = filter === 'ALL' 
    ? watchlist 
    : watchlist.filter(stock => stock.riskLevel === filter);

  const riskCounts = {
    HIGH: watchlist.filter(stock => stock.riskLevel === 'HIGH').length,
    MEDIUM: watchlist.filter(stock => stock.riskLevel === 'MEDIUM').length,
    LOW: watchlist.filter(stock => stock.riskLevel === 'LOW').length,
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                My Watchlist
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Track your favorite stocks and monitor their performance.
              </p>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-red-400 rounded-full mr-2"></div>
                High Risk: {riskCounts.HIGH}
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-yellow-400 rounded-full mr-2"></div>
                Medium Risk: {riskCounts.MEDIUM}
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-400 rounded-full mr-2"></div>
                Low Risk: {riskCounts.LOW}
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                handleSearch(e.target.value);
              }}
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-md leading-5 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Search stocks to add to your watchlist..."
            />

            {/* Search Results Dropdown */}
            {showSearchResults && searchResults.length > 0 && (
              <div className="absolute z-10 mt-1 w-full bg-white dark:bg-gray-800 shadow-lg max-h-60 rounded-md overflow-auto border border-gray-200 dark:border-gray-600">
                {searchResults.slice(0, 6).map((stock) => (
                  <button
                    key={stock.symbol}
                    onClick={() => addToWatchlist(stock.symbol)}
                    className="w-full flex items-center space-x-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                  >
                    <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                      <span className="text-white text-sm font-medium">
                        {stock.symbol.charAt(0)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {stock.symbol}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {stock.name}
                      </p>
                    </div>
                    <PlusIcon className="h-5 w-5 text-gray-400" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <div className="flex space-x-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-1 mb-6">
            {(['ALL', 'HIGH', 'MEDIUM', 'LOW'] as const).map((level) => (
              <button
                key={level}
                onClick={() => setFilter(level)}
                className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  filter === level
                    ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {level === 'ALL' ? 'All Stocks' : `${level} Risk`}
                {level !== 'ALL' && (
                  <span className="ml-2 text-xs">
                    ({level === 'HIGH' ? riskCounts.HIGH : level === 'MEDIUM' ? riskCounts.MEDIUM : riskCounts.LOW})
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Watchlist */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : filteredWatchlist.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredWatchlist.map((stock) => (
                <StockCard
                  key={stock.symbol}
                  stock={stock}
                  isInWatchlist={true}
                  onToggleWatchlist={handleToggleWatchlist}
                  onViewDetails={(symbol) => window.open(`/stock/${symbol}`, '_blank')}
                  showRisk={true}
                />
              ))}
            </div>
          ) : watchlist.length === 0 ? (
            <div className="text-center py-12">
              <EyeIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                No stocks in watchlist
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Start by searching for stocks to add to your watchlist above.
              </p>
            </div>
          ) : (
            <div className="text-center py-12">
              <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                No stocks match the selected filter
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Try selecting a different risk level or add more stocks to your watchlist.
              </p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link
              href="/risk"
              className="flex items-center p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <ExclamationTriangleIcon className="h-6 w-6 text-yellow-500 mr-3" />
              <div>
                <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                  Risk Analysis
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Analyze portfolio risk
                </p>
              </div>
            </Link>
            
            <Link
              href="/analytics"
              className="flex items-center p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <svg className="h-6 w-6 text-blue-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <div>
                <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                  Analytics
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  View detailed analytics
                </p>
              </div>
            </Link>
            
            <Link
              href="/dashboard"
              className="flex items-center p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <svg className="h-6 w-6 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h2a2 2 0 012 2v2H8V5z" />
              </svg>
              <div>
                <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                  Dashboard
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Portfolio overview
                </p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
