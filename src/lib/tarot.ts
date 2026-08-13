import { CATEGORY_LABELS, TAROT_CARDS } from '@/data/tarot';
import type { Category, Spread, Suit, TarotCard } from '@/types';

export function shuffleCards(cards: TarotCard[]): TarotCard[] {
  const shuffledCards = [...cards];
  for (let index = shuffledCards.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    const currentCard = shuffledCards[index];
    shuffledCards[index] = shuffledCards[swapIndex];
    shuffledCards[swapIndex] = currentCard;
  }
  return shuffledCards;
}

export function drawCards(count: number): TarotCard[] {
  return shuffleCards(TAROT_CARDS).slice(0, count);
}

export function buildDailySummary(cards: TarotCard[], category: Category): string {
  const brightCount = cards.filter((card) => card.tone === 'bright').length;
  const challengingCount = cards.filter((card) => card.tone === 'challenging').length;
  const cardNames = cards.map((card) => card.name).join('、');
  const categoryText = CATEGORY_LABELS[category];

  if (brightCount >= 2) {
    return `${categoryText}方向的整体能量偏明亮。${cardNames}连成一条向前的线，说明事情正在靠近更清楚、更积极的状态。诺诺建议你把握当下出现的善意信号，同时把下一步做具体。`;
  }

  if (challengingCount >= 2) {
    return `${categoryText}方向存在需要认真面对的压力。${cardNames}提醒你，问题不是为了阻拦你，而是在指出需要调整的结构。诺诺建议你先处理最明确的阻力，再谈更远的结果。`;
  }

  return `${categoryText}方向的能量平稳，${cardNames}更像一次温和的校准。事情不会突然给出全部答案，但你已经能看见可执行的下一步。诺诺建议你保持节奏，别急着给自己下定论。`;
}

export function buildSpreadSummary(cards: TarotCard[], spread: Spread, question: string): string {
  const majorCount = cards.filter((card) => card.type === 'major').length;
  const finalCard = cards[cards.length - 1];
  const suitCounts = countSuits(cards);
  const dominantSuit = getDominantSuit(suitCounts);
  const questionText = question.length > 0 ? question : '未写下的问题';

  const opening = majorCount >= cards.length / 2
    ? `这组牌中大阿卡那占比很高，说明“${questionText}”背后不只是日常细节，而是一个正在推动你改变视角的重要阶段。`
    : `这组牌更贴近日常层面的选择和调整，说明“${questionText}”可以通过具体行动逐步理清。`;

  const suitText = dominantSuit === null ? '' : `其中${getSuitLabel(dominantSuit)}能量更突出，代表你需要优先关注${getSuitFocus(dominantSuit)}。`;
  return `${opening}${suitText}${spread.name}以${finalCard.name}收束，诺诺把它理解为这次问题的落点：${finalCard.meaning}${finalCard.guidance}`;
}

export function buildConnection(previousCard: TarotCard, currentCard: TarotCard): string {
  if (previousCard.tone === 'bright' && currentCard.tone === 'bright') {
    return '这两张牌互相加强，像是同一个方向上的两次确认。';
  }

  if (previousCard.tone === 'challenging' && currentCard.tone === 'bright') {
    return '这里呈现出从压力到明朗的转向，困难之后有可见的出口。';
  }

  if (previousCard.tone === 'bright' && currentCard.tone === 'challenging') {
    return '这里提醒你在乐观推进时保留判断，提前看见阻力会让你更稳。';
  }

  if (previousCard.tone === 'mysterious' || currentCard.tone === 'mysterious') {
    return '这里有尚未完全显露的信息，适合多观察一阵再做判断。';
  }

  return '这两张牌形成温和的过渡，适合把它们放在同一个故事里理解。';
}

function countSuits(cards: TarotCard[]): Partial<Record<Suit, number>> {
  return cards.reduce<Partial<Record<Suit, number>>>((counts, card) => {
    if (card.suit === undefined) {
      return counts;
    }
    return { ...counts, [card.suit]: (counts[card.suit] ?? 0) + 1 };
  }, {});
}

function getDominantSuit(suitCounts: Partial<Record<Suit, number>>): Suit | null {
  const entries = Object.entries(suitCounts) as Array<[Suit, number]>;
  const sortedEntries = entries.sort((left, right) => right[1] - left[1]);
  const dominantEntry = sortedEntries[0];
  if (dominantEntry === undefined || dominantEntry[1] < 2) {
    return null;
  }
  return dominantEntry[0];
}

function getSuitLabel(suit: Suit): string {
  const labels: Record<Suit, string> = {
    wands: '权杖',
    cups: '圣杯',
    swords: '宝剑',
    pentacles: '星币'
  };
  return labels[suit];
}

function getSuitFocus(suit: Suit): string {
  const focus: Record<Suit, string> = {
    wands: '行动力、创造力和推进节奏',
    cups: '情绪、关系和真实感受',
    swords: '沟通、判断和思维压力',
    pentacles: '现实安排、资源和长期稳定'
  };
  return focus[suit];
}
