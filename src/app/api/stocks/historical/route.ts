import { NextRequest, NextResponse } from 'next/server';
import YahooFinanceService from '@/lib/yahooFinance';
import dbConnect from '@/lib/mongodb';
import Stock from '@/models/Stock';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol');
    const period = searchParams.get('period') as any || '1y';
    const interval = searchParams.get('interval') as any || '1d';

    if (!symbol) {
      return NextResponse.json(
        { error: 'Symbol parameter is required' },
        { status: 400 }
      );
    }

    // Validate period and interval
    const validPeriods = ['1d', '5d', '1mo', '3mo', '6mo', '1y', '2y', '5y', '10y', 'ytd', 'max'];
    const validIntervals = ['1m', '2m', '5m', '15m', '30m', '60m', '90m', '1h', '1d', '5d', '1wk', '1mo', '3mo'];

    if (!validPeriods.includes(period)) {
      return NextResponse.json(
        { error: 'Invalid period. Valid periods: ' + validPeriods.join(', ') },
        { status: 400 }
      );
    }

    if (!validIntervals.includes(interval)) {
      return NextResponse.json(
        { error: 'Invalid interval. Valid intervals: ' + validIntervals.join(', ') },
        { status: 400 }
      );
    }

    const historicalData = await YahooFinanceService.getHistoricalData(
      symbol.toUpperCase(),
      period,
      interval
    );

    if (historicalData.length === 0) {
      return NextResponse.json(
        { error: 'No historical data found for the specified symbol' },
        { status: 404 }
      );
    }

    // Store historical data in database if it's daily data
    if (interval === '1d') {
      await dbConnect();
      
      const stockPrices = historicalData.map(item => ({
        date: item.date,
        open: item.open,
        high: item.high,
        low: item.low,
        close: item.close,
        volume: item.volume,
        adjClose: item.adjClose
      }));

      await Stock.findOneAndUpdate(
        { symbol: symbol.toUpperCase() },
        {
          $set: {
            prices: stockPrices,
            lastUpdated: new Date()
          }
        },
        { 
          upsert: true,
          new: true
        }
      );
    }

    // Format data for charts and optionally calculate risk metrics
    const formattedData = historicalData.map(item => ({
      date: item.date.toISOString().split('T')[0],
      close: item.close,
      open: item.open,
      high: item.high,
      low: item.low,
      volume: item.volume
    }));

    // Mock risk metrics for demonstration
    const mockRiskMetrics = {
      volatility: 0.1 + Math.random() * 0.4,
      riskLevel: Math.random() > 0.6 ? 'HIGH' : Math.random() > 0.3 ? 'MEDIUM' : 'LOW',
      maxDrawdown: Math.random() * 30 + 5,
      var95: Math.random() * 8 + 1,
      sharpeRatio: (Math.random() * 2 - 0.5),
      beta: 0.5 + Math.random() * 1.5
    };

    return NextResponse.json({
      symbol: symbol.toUpperCase(),
      period,
      interval,
      historical: formattedData,
      riskMetrics: mockRiskMetrics,
      count: historicalData.length
    });

  } catch (error: any) {
    console.error('Historical data API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
