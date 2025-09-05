import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IStockPrice {
  date: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  adjClose?: number;
}

export interface IStock extends Document {
  _id: mongoose.Types.ObjectId;
  symbol: string;
  companyName: string;
  sector?: string;
  industry?: string;
  currentPrice: number;
  previousClose: number;
  marketCap?: number;
  peRatio?: number;
  dividendYield?: number;
  prices: IStockPrice[];
  lastUpdated: Date;
  createdAt: Date;
  updatedAt: Date;
}

const StockPriceSchema = new Schema<IStockPrice>({
  date: {
    type: Date,
    required: true
  },
  open: {
    type: Number,
    required: true,
    min: 0
  },
  high: {
    type: Number,
    required: true,
    min: 0
  },
  low: {
    type: Number,
    required: true,
    min: 0
  },
  close: {
    type: Number,
    required: true,
    min: 0
  },
  volume: {
    type: Number,
    required: true,
    min: 0
  },
  adjClose: {
    type: Number,
    min: 0
  }
});

const StockSchema = new Schema<IStock>({
  symbol: {
    type: String,
    required: [true, 'Stock symbol is required'],
    unique: true,
    uppercase: true,
    trim: true,
    maxlength: [10, 'Symbol cannot be more than 10 characters']
  },
  companyName: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
    maxlength: [200, 'Company name cannot be more than 200 characters']
  },
  sector: {
    type: String,
    trim: true
  },
  industry: {
    type: String,
    trim: true
  },
  currentPrice: {
    type: Number,
    required: true,
    min: 0
  },
  previousClose: {
    type: Number,
    required: true,
    min: 0
  },
  marketCap: {
    type: Number,
    min: 0
  },
  peRatio: {
    type: Number
  },
  dividendYield: {
    type: Number,
    min: 0,
    max: 100
  },
  prices: [StockPriceSchema],
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Create index for efficient symbol lookups
StockSchema.index({ symbol: 1 });
StockSchema.index({ lastUpdated: 1 });

const Stock: Model<IStock> = mongoose.models.Stock || mongoose.model('Stock', StockSchema);

export default Stock;
