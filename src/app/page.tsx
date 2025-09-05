'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { MagnifyingGlassIcon, ChartBarIcon, ArrowTrendingUpIcon } from '@heroicons/react/24/outline';
import Navbar from '@/components/navigation/Navbar';
import StockCard, { type StockData } from '@/components/ui/StockCard';

export default function Home() {
  const { data: session } = useSession();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [trendingStocks, setTrendingStocks] = useState<StockData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Fetch trending stocks on mount
  useEffect(() => {
    fetchTrendingStocks();
  }, []);

  const fetchTrendingStocks = async () => {
    try {
      const response = await fetch('/api/stocks?trending=true');
      if (response.ok) {
        const data = await response.json();
        setTrendingStocks(data.trending || []);
      }
    } catch (error) {
      console.error('Error fetching trending stocks:', error);
    }
  };

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      setShowSuggestions(false);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/stocks?search=${encodeURIComponent(query)}`);
      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.results || []);
        setShowSuggestions(true);
      }
    } catch (error) {
      console.error('Error searching stocks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStockSelect = (symbol: string) => {
    router.push(`/stock/${symbol}`);
    setShowSuggestions(false);
    setSearchQuery('');
  };

  const handleViewStock = (symbol: string) => {
    router.push(`/stock/${symbol}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Navbar />
      
      <main>
        {/* Hero Section */}
        <div className="relative px-6 lg:px-8">
          <div className="mx-auto max-w-4xl py-16 sm:py-24">
            <div className="text-center">
              <div className="mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-6">
                  <ChartBarIcon className="w-8 h-8 text-white" />
                </div>
              </div>
              
              <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-6xl">
                Smart Stock
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                  {' '}Analysis
                </span>
              </h1>
              
              <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                Get real-time stock data, risk analysis, and predictive insights to make informed investment decisions. 
                Track your portfolio and discover trending opportunities.
              </p>
              
              {/* Search Bar */}
              <div className="mt-10 relative max-w-xl mx-auto">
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
                    className="block w-full pl-10 pr-3 py-4 border border-gray-300 dark:border-gray-600 rounded-xl leading-5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg shadow-lg"
                    placeholder="Search for stocks (e.g., AAPL, Tesla, Microsoft)..."
                  />
                </div>
                
                {/* Search Suggestions */}
                {showSuggestions && searchResults.length > 0 && (
                  <div className="absolute z-10 mt-1 w-full bg-white dark:bg-gray-800 shadow-lg max-h-60 rounded-xl overflow-auto border border-gray-200 dark:border-gray-600">
                    {searchResults.map((stock) => (
                      <button
                        key={stock.symbol}
                        onClick={() => handleStockSelect(stock.symbol)}
                        className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center space-x-3 border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                      >
                        <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                          <span className="text-white text-sm font-medium">
                            {stock.symbol.charAt(0)}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {stock.symbol}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                            {stock.name}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Call-to-action buttons */}
              <div className="mt-10 flex items-center justify-center gap-x-6">
                {session ? (
                  <Link
                    href="/dashboard"
                    className="rounded-xl bg-blue-600 px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors"
                  >
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/auth/signup"
                      className="rounded-xl bg-blue-600 px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors"
                    >
                      Get Started
                    </Link>
                    <Link
                      href="/auth/signin"
                      className="text-base font-semibold leading-6 text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      Sign in <span aria-hidden="true">→</span>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
        
        {/* Trending Stocks Section */}
        {trendingStocks.length > 0 && (
          <div className="py-16 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
              <div className="mx-auto max-w-2xl text-center mb-12">
                <div className="flex items-center justify-center mb-4">
                  <ArrowTrendingUpIcon className="w-6 h-6 text-green-500 mr-2" />
                  <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                    Trending Stocks
                  </h2>
                </div>
                <p className="text-lg leading-8 text-gray-600 dark:text-gray-300">
                  Discover what's moving in the market today
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {trendingStocks.map((stock) => (
                  <StockCard
                    key={stock.symbol}
                    stock={stock}
                    onViewDetails={handleViewStock}
                    showRisk={false}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        
        {/* Features Section */}
        <div className="py-16">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                Everything you need to analyze stocks
              </h2>
              <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300">
                Comprehensive tools and insights for smart investment decisions
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="text-center p-6">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <ChartBarIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Real-time Data
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Get live stock prices, historical data, and market insights powered by Yahoo Finance.
                </p>
              </div>
              
              <div className="text-center p-6">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <ArrowTrendingUpIcon className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Risk Analysis
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Advanced volatility calculations and risk assessments to help you make informed decisions.
                </p>
              </div>
              
              <div className="text-center p-6">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <MagnifyingGlassIcon className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Portfolio Tracking
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Build and monitor your watchlist with comprehensive analytics and performance metrics.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
