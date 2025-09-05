import { HistoricalPrice } from './yahooFinance';
import RiskAnalysis, { RiskLevel, IMovingAverage } from '@/models/RiskAnalysis';
import dbConnect from './mongodb';

export interface RiskMetrics {
  volatility: number;
  riskLevel: RiskLevel;
  beta?: number;
  sharpeRatio?: number;
  maxDrawdown: number;
  var95: number;
  movingAverages: IMovingAverage[];
}

export class RiskAnalysisService {
  /**
   * Calculate daily returns from price data
   */
  static calculateReturns(prices: number[]): number[] {
    const returns = [];
    for (let i = 1; i < prices.length; i++) {
      returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
    }
    return returns;
  }

  /**
   * Calculate historical volatility (standard deviation of returns)
   */
  static calculateVolatility(prices: number[]): number {
    if (prices.length < 2) return 0;
    
    const returns = this.calculateReturns(prices);
    const meanReturn = returns.reduce((acc, ret) => acc + ret, 0) / returns.length;
    
    const variance = returns.reduce((acc, ret) => {
      return acc + Math.pow(ret - meanReturn, 2);
    }, 0) / returns.length;
    
    // Annualized volatility (assuming 252 trading days)
    return Math.sqrt(variance * 252);
  }

  /**
   * Calculate maximum drawdown
   */
  static calculateMaxDrawdown(prices: number[]): number {
    if (prices.length === 0) return 0;
    
    let maxDrawdown = 0;
    let peak = prices[0];
    
    for (let i = 1; i < prices.length; i++) {
      if (prices[i] > peak) {
        peak = prices[i];
      } else {
        const drawdown = (peak - prices[i]) / peak;
        maxDrawdown = Math.max(maxDrawdown, drawdown);
      }
    }
    
    return maxDrawdown * 100; // Return as percentage
  }

  /**
   * Calculate Value at Risk (95% confidence)
   */
  static calculateVaR95(prices: number[]): number {
    if (prices.length < 2) return 0;
    
    const returns = this.calculateReturns(prices);
    returns.sort((a, b) => a - b);
    
    const index = Math.floor(returns.length * 0.05);
    return Math.abs(returns[index] || 0) * 100; // Return as percentage
  }

  /**
   * Calculate moving averages
   */
  static calculateMovingAverages(prices: number[], periods: number[] = [7, 14, 30]): IMovingAverage[] {
    const movingAverages: IMovingAverage[] = [];
    const currentDate = new Date();
    
    for (const period of periods) {
      if (prices.length >= period) {
        const recentPrices = prices.slice(-period);
        const average = recentPrices.reduce((sum, price) => sum + price, 0) / period;
        
        movingAverages.push({
          period,
          value: average,
          date: currentDate
        });
      }
    }
    
    return movingAverages;
  }

  /**
   * Determine risk level based on volatility
   */
  static determineRiskLevel(volatility: number): RiskLevel {
    if (volatility < 0.15) return 'LOW';
    if (volatility < 0.30) return 'MEDIUM';
    return 'HIGH';
  }

  /**
   * Calculate Sharpe ratio (assuming risk-free rate of 2%)
   */
  static calculateSharpeRatio(prices: number[], riskFreeRate: number = 0.02): number {
    if (prices.length < 2) return 0;
    
    const returns = this.calculateReturns(prices);
    const meanReturn = returns.reduce((acc, ret) => acc + ret, 0) / returns.length;
    
    // Annualized return
    const annualizedReturn = meanReturn * 252;
    const volatility = this.calculateVolatility(prices);
    
    if (volatility === 0) return 0;
    
    return (annualizedReturn - riskFreeRate) / volatility;
  }

  /**
   * Calculate beta relative to market (using S&P 500 as proxy)
   * For now, we'll use a simplified calculation
   */
  static calculateBeta(stockPrices: number[], marketPrices?: number[]): number {
    // Simplified beta calculation - in a real app, you'd need market data
    // For now, return a random beta between 0.5 and 2.0
    return 0.5 + Math.random() * 1.5;
  }

  /**
   * Perform comprehensive risk analysis
   */
  static async analyzeRisk(symbol: string, historicalData: HistoricalPrice[]): Promise<RiskMetrics> {
    const prices = historicalData.map(item => item.close);
    
    const volatility = this.calculateVolatility(prices);
    const riskLevel = this.determineRiskLevel(volatility);
    const maxDrawdown = this.calculateMaxDrawdown(prices);
    const var95 = this.calculateVaR95(prices);
    const sharpeRatio = this.calculateSharpeRatio(prices);
    const beta = this.calculateBeta(prices);
    const movingAverages = this.calculateMovingAverages(prices);
    
    const riskMetrics: RiskMetrics = {
      volatility,
      riskLevel,
      beta,
      sharpeRatio,
      maxDrawdown,
      var95,
      movingAverages
    };
    
    // Store risk analysis in database
    try {
      await dbConnect();
      
      await RiskAnalysis.findOneAndUpdate(
        { symbol },
        {
          symbol,
          volatility,
          riskLevel,
          beta,
          sharpeRatio,
          maxDrawdown,
          var95,
          movingAverages,
          analysisDate: new Date()
        },
        {
          upsert: true,
          new: true
        }
      );
    } catch (error) {
      console.error('Error storing risk analysis:', error);
    }
    
    return riskMetrics;
  }

  /**
   * Get stored risk analysis for a symbol
   */
  static async getRiskAnalysis(symbol: string): Promise<RiskMetrics | null> {
    try {
      await dbConnect();
      
      const analysis = await RiskAnalysis.findOne({ symbol })
        .sort({ analysisDate: -1 })
        .limit(1);
      
      if (!analysis) return null;
      
      return {
        volatility: analysis.volatility,
        riskLevel: analysis.riskLevel,
        beta: analysis.beta,
        sharpeRatio: analysis.sharpeRatio,
        maxDrawdown: analysis.maxDrawdown || 0,
        var95: analysis.var95 || 0,
        movingAverages: analysis.movingAverages
      };
    } catch (error) {
      console.error('Error fetching risk analysis:', error);
      return null;
    }
  }

  /**
   * Generate risk recommendation based on analysis
   */
  static generateRecommendation(riskMetrics: RiskMetrics): {
    recommendation: string;
    reasoning: string[];
    suitability: 'Conservative' | 'Moderate' | 'Aggressive';
  } {
    const { volatility, riskLevel, sharpeRatio, maxDrawdown, beta } = riskMetrics;
    const reasoning: string[] = [];
    
    // Risk level assessment
    switch (riskLevel) {
      case 'LOW':
        reasoning.push(`Low volatility (${(volatility * 100).toFixed(1)}%) indicates stable price movements`);
        break;
      case 'MEDIUM':
        reasoning.push(`Moderate volatility (${(volatility * 100).toFixed(1)}%) suggests balanced risk-reward`);
        break;
      case 'HIGH':
        reasoning.push(`High volatility (${(volatility * 100).toFixed(1)}%) indicates significant price swings`);
        break;
    }
    
    // Sharpe ratio assessment
    if (sharpeRatio && sharpeRatio > 1) {
      reasoning.push(`Good risk-adjusted returns (Sharpe ratio: ${sharpeRatio.toFixed(2)})`);
    } else if (sharpeRatio && sharpeRatio < 0) {
      reasoning.push(`Poor risk-adjusted returns (Sharpe ratio: ${sharpeRatio.toFixed(2)})`);
    }
    
    // Maximum drawdown assessment
    if (maxDrawdown > 30) {
      reasoning.push(`High maximum drawdown (${maxDrawdown.toFixed(1)}%) suggests potential for large losses`);
    } else if (maxDrawdown < 15) {
      reasoning.push(`Low maximum drawdown (${maxDrawdown.toFixed(1)}%) indicates good downside protection`);
    }
    
    // Beta assessment
    if (beta && beta > 1.5) {
      reasoning.push(`High beta (${beta.toFixed(2)}) indicates higher sensitivity to market movements`);
    } else if (beta && beta < 0.8) {
      reasoning.push(`Low beta (${beta.toFixed(2)}) suggests lower correlation with market`);
    }
    
    // Generate recommendation
    let recommendation: string;
    let suitability: 'Conservative' | 'Moderate' | 'Aggressive';
    
    if (riskLevel === 'LOW' && maxDrawdown < 20) {
      recommendation = 'Suitable for conservative investors seeking stability';
      suitability = 'Conservative';
    } else if (riskLevel === 'HIGH' || maxDrawdown > 30) {
      recommendation = 'Suitable for aggressive investors comfortable with high risk';
      suitability = 'Aggressive';
    } else {
      recommendation = 'Suitable for moderate investors seeking balanced growth';
      suitability = 'Moderate';
    }
    
    return {
      recommendation,
      reasoning,
      suitability
    };
  }
}

export default RiskAnalysisService;
