export type CardTone = 'bright' | 'gentle' | 'mysterious' | 'challenging';

export type CardType = 'major' | 'minor';

export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles';

export type Category = 'love' | 'career' | 'health' | 'study';

export type PageView = 'landing' | 'hub' | 'daily' | 'spread';

export type SpreadKey = 'choice' | 'three' | 'triangle' | 'hexagram' | 'celtic';

export type TarotCard = {
  id: number;
  type: CardType;
  name: string;
  englishName: string;
  keywords: string[];
  tone: CardTone;
  meaning: string;
  guidance: string;
  imagePath: string;
  suit?: Suit;
  number?: number;
};

export type Spread = {
  key: SpreadKey;
  name: string;
  count: number;
  labels: string[];
  description: string;
};

export type DrawnCard = {
  card: TarotCard;
  revealed: boolean;
};

export type DailyReading = {
  category: Category;
  cards: TarotCard[];
};
