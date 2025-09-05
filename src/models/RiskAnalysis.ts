import mongoose, { Document, Model, Schema } from 'mongoose';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface IMovingAverage {
  period: number; // 7, 14, 30, etc.
  value: number;
  date: Date;
}

export interface IRiskAnalysis extends Document {
  _id: mongoose.Types.ObjectId;
  symbol: string;
  volatility: number; // Historical volatility (standard deviation)
  riskLevel: RiskLevel;
  beta?: number; // Market sensitivity
  sharpeRatio?: number; // Risk-adjusted return
  maxDrawdown?: number; // Maximum loss from peak
  var95?: number; // Value at Risk (95% confidence)
  movingAverages: IMovingAverage[];
  analysisDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const MovingAverageSchema = new Schema<IMovingAverage>({
  period: {
    type: Number,
    required: true,
    min: 1
  },
  value: {
    type: Number,
    required: true
  },
  date: {
    type: Date,
    required: true
  }
});

const RiskAnalysisSchema = new Schema<IRiskAnalysis>({
  symbol: {
    type: String,
    required: [true, 'Stock symbol is required'],
    uppercase: true,
    trim: true,
    maxlength: [10, 'Symbol cannot be more than 10 characters']
  },
  volatility: {
    type: Number,
    required: [true, 'Volatility is required'],
    min: 0
  },
  riskLevel: {
    type: String,
    required: true,
    enum: {
      values: ['LOW', 'MEDIUM', 'HIGH'],
      message: 'Risk level must be LOW, MEDIUM, or HIGH'
    }
  },
  beta: {
    type: Number
  },
  sharpeRatio: {
    type: Number
  },
  maxDrawdown: {
    type: Number,
    min: 0,
    max: 100
  },
  var95: {
    type: Number
  },
  movingAverages: [MovingAverageSchema],
  analysisDate: {
    type: Date,
    required: true,
    default: Date.now
  }
}, {
  timestamps: true
});

// Create compound index for efficient symbol and date lookups
RiskAnalysisSchema.index({ symbol: 1, analysisDate: -1 });

// Static method to calculate risk level based on volatility
RiskAnalysisSchema.statics.calculateRiskLevel = function(volatility: number): RiskLevel {
  if (volatility < 0.15) return 'LOW';
  if (volatility < 0.30) return 'MEDIUM';
  return 'HIGH';
};

// Static method to calculate moving average
RiskAnalysisSchema.statics.calculateMovingAverage = function(prices: number[], period: number): number {
  if (prices.length < period) return 0;
  
  const recentPrices = prices.slice(-period);
  const sum = recentPrices.reduce((acc, price) => acc + price, 0);
  return sum / period;
};

// Static method to calculate volatility (standard deviation of returns)
RiskAnalysisSchema.statics.calculateVolatility = function(prices: number[]): number {
  if (prices.length < 2) return 0;
  
  // Calculate daily returns
  const returns = [];
  for (let i = 1; i < prices.length; i++) {
    returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
  }
  
  // Calculate mean return
  const meanReturn = returns.reduce((acc, ret) => acc + ret, 0) / returns.length;
  
  // Calculate variance
  const variance = returns.reduce((acc, ret) => acc + Math.pow(ret - meanReturn, 2), 0) / returns.length;
  
  // Return standard deviation (volatility)
  return Math.sqrt(variance);
};

const RiskAnalysis: Model<IRiskAnalysis> = mongoose.models.RiskAnalysis || mongoose.model('RiskAnalysis', RiskAnalysisSchema);

export default RiskAnalysis;
