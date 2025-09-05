import yahooFinance from 'yahoo-finance2';

export interface StockQuote {
  symbol: string;
  companyName: string;
  currentPrice: number;
  previousClose: number;
  change: number;
  changePercent: number;
  marketCap?: number;
  peRatio?: number;
  dividendYield?: number;
  sector?: string;
  industry?: string;
  volume?: number;
  averageVolume?: number;
  high?: number;
  low?: number;
  open?: number;
}

export interface HistoricalPrice {
  date: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  adjClose?: number;
}

export class YahooFinanceService {
  /**
   * Get current stock quote data
   */
  static async getQuote(symbol: string): Promise<StockQuote | null> {
    try {
      // Use basic quote method which has all the data we need
      const quote = await yahooFinance.quote(symbol);

      if (!quote) {
        console.error(`No quote data returned for ${symbol}`);
        return null;
      }

      // Extract data directly from the quote object
      const currentPrice = quote.regularMarketPrice || 0;
      const previousClose = quote.regularMarketPreviousClose || 0;
      const change = quote.regularMarketChange || 0;
      const changePercent = quote.regularMarketChangePercent || 0;

      const result = {
        symbol: quote.symbol,
        companyName: quote.longName || quote.shortName || quote.symbol,
        currentPrice,
        previousClose,
        change,
        changePercent,
        marketCap: quote.marketCap,
        peRatio: quote.trailingPE,
        dividendYield: quote.dividendYield ? quote.dividendYield * 100 : undefined,
        sector: quote.sector, // May not be available in basic quote
        industry: quote.industry, // May not be available in basic quote
        volume: quote.regularMarketVolume,
        averageVolume: quote.averageDailyVolume3Month,
        high: quote.regularMarketDayHigh,
        low: quote.regularMarketDayLow,
        open: quote.regularMarketOpen,
      };

      // Successfully processed quote
      
      return result;
    } catch (error) {
      console.error(`Error fetching quote for ${symbol}:`, error);
      return null;
    }
  }

  /**
   * Get historical price data
   */
  static async getHistoricalData(
    symbol: string,
    period: '1d' | '5d' | '1mo' | '3mo' | '6mo' | '1y' | '2y' | '5y' | '10y' | 'ytd' | 'max' = '1y',
    interval: '1m' | '2m' | '5m' | '15m' | '30m' | '60m' | '90m' | '1h' | '1d' | '5d' | '1wk' | '1mo' | '3mo' = '1d'
  ): Promise<HistoricalPrice[]> {
    try {
      // Use chart instead of historical as it's deprecated
      const result = await yahooFinance.chart(symbol, {
        period1: this.getPeriodStartDate(period),
        interval: interval as any
      });

      // Chart returns data in a different format
      if (!result || !result.quotes || result.quotes.length === 0) {
        console.log(`No historical data found for ${symbol}`);
        return [];
      }

      return result.quotes.map((item: any) => ({
        date: item.date,
        open: item.open || 0,
        high: item.high || 0,
        low: item.low || 0,
        close: item.close || 0,
        volume: item.volume || 0,
        adjClose: item.adjclose || item.close
      }));
    } catch (error) {
      console.error(`Error fetching historical data for ${symbol}:`, error);
      return [];
    }
  }

  /**
   * Search for stocks by query
   */
  static async searchStocks(query: string): Promise<Array<{symbol: string, name: string, type: string}>> {
    try {
      const result = await yahooFinance.search(query, {
        quotesCount: 10,
        newsCount: 0
      });

      return result.quotes
        .filter(quote => quote.isYahooFinance && quote.typeDisp === 'Equity')
        .map(quote => ({
          symbol: quote.symbol,
          name: quote.longname || quote.shortname || quote.symbol,
          type: quote.typeDisp || 'Equity'
        }));
    } catch (error) {
      console.error(`Error searching stocks for query "${query}":`, error);
      return [];
    }
  }

  /**
   * Get trending stocks
   */
  static async getTrendingStocks(): Promise<string[]> {
    try {
      // Return some popular stock symbols as trending
      // In a real application, you might want to fetch this from Yahoo Finance trending API
      return ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX', 'AMD', 'INTC'];
    } catch (error) {
      console.error('Error fetching trending stocks:', error);
      return [];
    }
  }

  /**
   * Calculate period start date
   */
  private static getPeriodStartDate(period: string): Date {
    const now = new Date();
    const startDate = new Date(now);

    switch (period) {
      case '1d':
        startDate.setDate(now.getDate() - 1);
        break;
      case '5d':
        startDate.setDate(now.getDate() - 5);
        break;
      case '1mo':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case '3mo':
        startDate.setMonth(now.getMonth() - 3);
        break;
      case '6mo':
        startDate.setMonth(now.getMonth() - 6);
        break;
      case '1y':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      case '2y':
        startDate.setFullYear(now.getFullYear() - 2);
        break;
      case '5y':
        startDate.setFullYear(now.getFullYear() - 5);
        break;
      case '10y':
        startDate.setFullYear(now.getFullYear() - 10);
        break;
      case 'ytd':
        startDate.setMonth(0, 1); // January 1st of current year
        break;
      case 'max':
        startDate.setFullYear(now.getFullYear() - 20); // 20 years ago as "max"
        break;
      default:
        startDate.setFullYear(now.getFullYear() - 1);
    }

    return startDate;
  }
}

export default YahooFinanceService;
