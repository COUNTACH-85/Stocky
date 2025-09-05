import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import YahooFinanceService from '@/lib/yahooFinance';
import dbConnect from '@/lib/mongodb';
import Stock from '@/models/Stock';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol');
    const search = searchParams.get('search');
    const trending = searchParams.get('trending');

    // Handle trending stocks request
    if (trending === 'true') {
      const trendingSymbols = await YahooFinanceService.getTrendingStocks();
      const trendingData = [];

      for (const sym of trendingSymbols.slice(0, 5)) {
        const quote = await YahooFinanceService.getQuote(sym);
        if (quote) {
          trendingData.push(quote);
        }
      }

      return NextResponse.json({
        trending: trendingData
      });
    }

    // Handle stock search
    if (search) {
      const searchResults = await YahooFinanceService.searchStocks(search);
      return NextResponse.json({
        results: searchResults
      });
    }

    // Handle single stock quote
    if (symbol) {
      await dbConnect();
      
      const quote = await YahooFinanceService.getQuote(symbol.toUpperCase());
      
      if (!quote) {
        return NextResponse.json(
          { error: 'Stock not found' },
          { status: 404 }
        );
      }

      // Store/update stock data in database
      await Stock.findOneAndUpdate(
        { symbol: quote.symbol },
        {
          symbol: quote.symbol,
          companyName: quote.companyName,
          currentPrice: quote.currentPrice,
          previousClose: quote.previousClose,
          marketCap: quote.marketCap,
          peRatio: quote.peRatio,
          dividendYield: quote.dividendYield,
          sector: quote.sector,
          industry: quote.industry,
          lastUpdated: new Date(),
        },
        { 
          upsert: true, 
          new: true,
          setDefaultsOnInsert: true
        }
      );

      return NextResponse.json({
        stock: quote
      });
    }

    return NextResponse.json(
      { error: 'Missing required parameters' },
      { status: 400 }
    );

  } catch (error: any) {
    console.error('Stock API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
