'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties, type TouchEvent } from 'react';
import { CARD_BACK_PATH, CATEGORY_LABELS, SPREADS, TAROT_CARDS } from '@/data/tarot';
import { buildConnection, buildDailySummary, buildSpreadSummary, drawCards, shuffleCards } from '@/lib/tarot';
import type { Category, DrawnCard, PageView, SpreadKey, TarotCard } from '@/types';

const categoryKeys: Category[] = ['love', 'career', 'health', 'study'];
const spreadKeys: SpreadKey[] = ['choice', 'three', 'triangle', 'hexagram', 'celtic'];
const dailyLabels: string[] = ['过去', '现在', '未来'];
const dailyDrawDelayMs: number = 720;
const spreadDrawCycles: number = 10;
const spreadDrawIntervalMs: number = 78;
const viewerSwipeThreshold: number = 44;

type DailyState = {
  category: Category | null;
  deck: TarotCard[];
  selectedCards: TarotCard[];
  revealedIds: number[];
};

type CardGallery = {
  cards: TarotCard[];
  index: number;
};

type FanCardStyle = CSSProperties & {
  '--fan-left': string;
  '--fan-top': string;
  '--fan-rotation': string;
};

export default function HomePage() {
  const [page, setPage] = useState<PageView>('landing');
  const [dailyState, setDailyState] = useState<DailyState>({ category: null, deck: [], selectedCards: [], revealedIds: [] });
  const [dailyDeckAnimating, setDailyDeckAnimating] = useState<boolean>(false);
  const [spreadKey, setSpreadKey] = useState<SpreadKey>('three');
  const [spreadQuestion, setSpreadQuestion] = useState<string>('');
  const [spreadCards, setSpreadCards] = useState<DrawnCard[]>([]);
  const [spreadDrawing, setSpreadDrawing] = useState<boolean>(false);
  const [cardGallery, setCardGallery] = useState<CardGallery | null>(null);
  const [viewerTouchStartX, setViewerTouchStartX] = useState<number | null>(null);
  const fanStageRef = useRef<HTMLDivElement>(null);
  const dailyCardsRef = useRef<HTMLDivElement>(null);
  const dailyResultRef = useRef<HTMLDivElement>(null);
  const spreadCardsRef = useRef<HTMLDivElement>(null);
  const spreadResultRef = useRef<HTMLDivElement>(null);

  const spread = SPREADS[spreadKey];
  const dailySummary = dailyState.category === null || dailyState.selectedCards.length !== 3 ? '' : buildDailySummary(dailyState.selectedCards, dailyState.category);
  const allDailyCardsRevealed = dailyState.selectedCards.length === 3 && dailyState.revealedIds.length === 3;
  const allSpreadCardsRevealed = spreadCards.length > 0 && spreadCards.every((drawnCard) => drawnCard.revealed);
  const canShowSpreadReading = !spreadDrawing && allSpreadCardsRevealed;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [page]);

  useEffect(() => {
    if (dailyState.selectedCards.length === 3 && !allDailyCardsRevealed) {
      dailyCardsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [allDailyCardsRevealed, dailyState.selectedCards.length]);

  useEffect(() => {
    if (allDailyCardsRevealed) {
      dailyResultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [allDailyCardsRevealed]);

  useEffect(() => {
    if (spreadCards.length > 0 && !canShowSpreadReading) {
      spreadCardsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [canShowSpreadReading, spreadCards.length]);

  useEffect(() => {
    if (canShowSpreadReading) {
      spreadResultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [canShowSpreadReading]);

  useEffect(() => {
    if (cardGallery === null) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [cardGallery]);

  function openDailyPage(): void {
    setDailyDeckAnimating(false);
    setDailyState({ category: null, deck: shuffleCards(TAROT_CARDS), selectedCards: [], revealedIds: [] });
    setPage('daily');
  }

  function openHubPage(): void {
    setPage('hub');
  }

  function resetDailyCards(category: Category | null): void {
    setDailyDeckAnimating(false);
    setDailyState({ category, deck: shuffleCards(TAROT_CARDS), selectedCards: [], revealedIds: [] });
  }

  function selectDailyCard(card: TarotCard): void {
    if (dailyDeckAnimating || dailyState.category === null || dailyState.selectedCards.length >= 3) {
      return;
    }
    if (dailyState.selectedCards.some((selectedCard) => selectedCard.id === card.id)) {
      return;
    }
    setDailyState({ ...dailyState, selectedCards: [...dailyState.selectedCards, card] });
  }

  async function selectNextDailyCard(): Promise<void> {
    if (dailyDeckAnimating || dailyState.category === null || dailyState.selectedCards.length >= 3) {
      return;
    }
    const nextCard = dailyState.deck.find((card) => !dailyState.selectedCards.some((selectedCard) => selectedCard.id === card.id));
    if (nextCard === undefined) {
      throw new Error('Daily deck does not contain an available card.');
    }
    setDailyDeckAnimating(true);
    fanStageRef.current?.scrollTo({ left: fanStageRef.current.scrollWidth, behavior: 'smooth' });
    await wait(dailyDrawDelayMs);
    setDailyState({ ...dailyState, selectedCards: [...dailyState.selectedCards, nextCard] });
    setDailyDeckAnimating(false);
    fanStageRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
  }

  function revealDailyCard(card: TarotCard): void {
    if (dailyState.revealedIds.includes(card.id)) {
      return;
    }
    setDailyState({ ...dailyState, revealedIds: [...dailyState.revealedIds, card.id] });
  }

  function revealDailyCards(): void {
    setDailyState({ ...dailyState, revealedIds: dailyState.selectedCards.map((card) => card.id) });
  }

  function handleDailyCardClick(card: TarotCard, index: number): void {
    if (!dailyState.revealedIds.includes(card.id)) {
      revealDailyCard(card);
      return;
    }
    openCardGallery(dailyState.selectedCards, index);
  }

  async function drawSpreadCards(): Promise<void> {
    if (spreadDrawing) {
      return;
    }
    setSpreadDrawing(true);
    for (let cycle = 0; cycle < spreadDrawCycles; cycle += 1) {
      setSpreadCards(drawCards(spread.count).map((card) => ({ card, revealed: true })));
      await wait(spreadDrawIntervalMs);
    }
    setSpreadCards(drawCards(spread.count).map((card) => ({ card, revealed: false })));
    setSpreadDrawing(false);
  }

  function revealSpreadCard(cardId: number): void {
    setSpreadCards(spreadCards.map((drawnCard) => drawnCard.card.id === cardId ? { ...drawnCard, revealed: true } : drawnCard));
  }

  function revealSpreadCards(): void {
    setSpreadCards(spreadCards.map((drawnCard) => ({ ...drawnCard, revealed: true })));
  }

  function handleSpreadCardClick(cardId: number, index: number): void {
    const drawnCard = spreadCards[index];
    if (drawnCard === undefined) {
      throw new Error(`Spread card index ${index} does not exist.`);
    }
    if (!drawnCard.revealed) {
      revealSpreadCard(cardId);
      return;
    }
    openCardGallery(spreadCards.map((spreadCard) => spreadCard.card), index);
  }

  function changeSpread(nextSpreadKey: SpreadKey): void {
    setSpreadKey(nextSpreadKey);
    setSpreadCards([]);
  }

  function openCardGallery(cards: TarotCard[], index: number): void {
    if (cards[index] === undefined) {
      throw new Error(`Card gallery index ${index} is outside ${cards.length} cards.`);
    }
    setCardGallery({ cards, index });
    setViewerTouchStartX(null);
  }

  function closeCardGallery(): void {
    setCardGallery(null);
    setViewerTouchStartX(null);
  }

  function showPreviousCard(): void {
    if (cardGallery === null) {
      return;
    }
    if (cardGallery.cards.length === 0) {
      throw new Error('Card gallery has no cards.');
    }
    setCardGallery({ cards: cardGallery.cards, index: (cardGallery.index - 1 + cardGallery.cards.length) % cardGallery.cards.length });
  }

  function showNextCard(): void {
    if (cardGallery === null) {
      return;
    }
    if (cardGallery.cards.length === 0) {
      throw new Error('Card gallery has no cards.');
    }
    setCardGallery({ cards: cardGallery.cards, index: (cardGallery.index + 1) % cardGallery.cards.length });
  }

  function handleViewerTouchStart(event: TouchEvent<HTMLDivElement>): void {
    const touch = event.touches[0];
    if (touch === undefined) {
      throw new Error('Card viewer touch start event has no touch point.');
    }
    setViewerTouchStartX(touch.clientX);
  }

  function handleViewerTouchEnd(event: TouchEvent<HTMLDivElement>): void {
    if (viewerTouchStartX === null) {
      return;
    }
    const touch = event.changedTouches[0];
    if (touch === undefined) {
      throw new Error('Card viewer touch end event has no touch point.');
    }
    const distanceX = touch.clientX - viewerTouchStartX;
    if (distanceX > viewerSwipeThreshold) {
      showPreviousCard();
    }
    if (distanceX < -viewerSwipeThreshold) {
      showNextCard();
    }
    setViewerTouchStartX(null);
  }

  return (
    <main className={`app-shell app-shell-${page}`}>
      <div className="wallpaper" />
      <div className="noise-layer" />
      <section className={`page landing-page ${page === 'landing' ? 'page-active' : ''}`} aria-hidden={page !== 'landing'}>
        <div className="hero-copy">
          <p className="eyebrow">NuoNuo Tarot</p>
          <h1>诺诺塔罗</h1>
          <p className="hero-text">在星光下抽一张牌，让诺诺帮你把心里的问题慢慢摊开。</p>
        </div>
        <button className="hero-card-preview" type="button" aria-label="进入占卜" onClick={openHubPage}>
          <Image src={CARD_BACK_PATH} alt="诺诺塔罗牌背" fill priority sizes="260px" />
        </button>
      </section>

      <section className={`page hub-page ${page === 'hub' ? 'page-active' : ''}`} aria-hidden={page !== 'hub'}>
        <button className="ghost-button page-back" type="button" onClick={() => setPage('landing')}>返回首页</button>
        <div className="section-heading">
          <p className="eyebrow">Choose A Reading</p>
          <h2>选择占卜方式</h2>
        </div>
        <div className="mode-grid">
          <button className="mode-card" type="button" onClick={openDailyPage}>
            <span className="mode-mark">I</span>
            <span className="mode-title">每日运势</span>
            <span className="mode-desc">选择情感、事业、身体或学业方向，抽取过去、现在、未来三张牌。</span>
          </button>
          <button className="mode-card" type="button" onClick={() => setPage('spread')}>
            <span className="mode-mark">II</span>
            <span className="mode-title">牌阵解读</span>
            <span className="mode-desc">写下你的问题，选择经典牌阵，逐张翻开后获得完整分析。</span>
          </button>
        </div>
      </section>

      <section className={`page reading-page ${page === 'daily' ? 'page-active' : ''}`} aria-hidden={page !== 'daily'}>
        <button className="ghost-button page-back" type="button" onClick={() => setPage('hub')}>返回</button>
        <div className="section-heading compact-heading">
          <p className="eyebrow">Daily Reading</p>
          <h2>每日运势</h2>
        </div>
        <div className="segmented-control" aria-label="选择占卜方向">
          {categoryKeys.map((category) => (
            <button className={dailyState.category === category ? 'is-active' : ''} key={category} type="button" onClick={() => resetDailyCards(category)}>{CATEGORY_LABELS[category]}</button>
          ))}
        </div>
        <p className="helper-text" aria-live="polite">{dailyState.category === null ? '先选择一个方向。' : dailyState.selectedCards.length < 3 ? `准备第 ${dailyState.selectedCards.length + 1} 张牌。` : '三张牌已就位。'}</p>
        {dailyState.category !== null && dailyState.selectedCards.length < 3 ? <button className="primary-button draw-next-button" type="button" disabled={dailyDeckAnimating} onClick={selectNextDailyCard}>{dailyDeckAnimating ? '抽牌中' : `抽第 ${dailyState.selectedCards.length + 1} 张牌`}</button> : null}
        <div className={`fan-stage ${dailyDeckAnimating ? 'is-drawing' : ''}`} aria-label="塔罗牌扇形牌阵" ref={fanStageRef}>
          {dailyState.deck.map((card, index) => <FanCard card={card} disabled={dailyDeckAnimating || dailyState.category === null || dailyState.selectedCards.length >= 3 || dailyState.selectedCards.some((selectedCard) => selectedCard.id === card.id)} index={index} selected={dailyState.selectedCards.some((selectedCard) => selectedCard.id === card.id)} key={card.id} onSelect={selectDailyCard} />)}
        </div>
        <div className="selected-row" ref={dailyCardsRef}>
          {dailyState.selectedCards.map((card, index) => (
            <div className="selected-card-wrap" key={card.id}>
              <span>{dailyLabels[index]}</span>
              <button className={`tarot-card selected-card ${dailyState.revealedIds.includes(card.id) ? 'is-revealed' : ''}`} type="button" onClick={() => handleDailyCardClick(card, index)}>
                <CardFace card={card} revealed={dailyState.revealedIds.includes(card.id)} priority={false} />
              </button>
            </div>
          ))}
        </div>
        {dailyState.selectedCards.length === 3 && !allDailyCardsRevealed ? <button className="primary-button small-button" type="button" onClick={revealDailyCards}>翻开三张牌</button> : null}
        {allDailyCardsRevealed ? (
          <div className="reading-anchor" ref={dailyResultRef}><ReadingPanel title={`${CATEGORY_LABELS[dailyState.category as Category]}运势解读`} cards={dailyState.selectedCards} summary={dailySummary} labels={dailyLabels} /></div>
        ) : null}
        {dailyState.category !== null ? <button className="ghost-button reset-button" type="button" onClick={() => resetDailyCards(dailyState.category)}>重新抽牌</button> : null}
      </section>

      <section className={`page reading-page ${page === 'spread' ? 'page-active' : ''}`} aria-hidden={page !== 'spread'}>
        <button className="ghost-button page-back" type="button" onClick={() => setPage('hub')}>返回</button>
        <div className="section-heading compact-heading">
          <p className="eyebrow">Spread Reading</p>
          <h2>牌阵解读</h2>
        </div>
        <label className="question-label" htmlFor="spreadQuestion">你的问题</label>
        <textarea id="spreadQuestion" className="question-input" rows={3} value={spreadQuestion} onChange={(event) => setSpreadQuestion(event.target.value)} placeholder="比如：我最近的桃花运怎么样？" />
        <div className="spread-tabs" aria-label="选择牌阵">
          {spreadKeys.map((key) => <button className={spreadKey === key ? 'is-active' : ''} disabled={spreadDrawing} key={key} type="button" onClick={() => changeSpread(key)}>{SPREADS[key].name}</button>)}
        </div>
        <p className="helper-text">{spread.description}</p>
        <button className="primary-button small-button draw-spread-button" type="button" disabled={spreadDrawing} onClick={drawSpreadCards}>{spreadDrawing ? '牌阵流转中' : '抽取塔罗牌'}</button>
        <div className={`spread-grid spread-grid-${spreadKey} ${spreadDrawing ? 'is-drawing' : ''}`} ref={spreadCardsRef}>
          {spreadCards.map((drawnCard, index) => (
            <div className="selected-card-wrap" key={drawnCard.card.id}>
              <span>{spread.labels[index]}</span>
              <button className={`tarot-card selected-card ${drawnCard.revealed || spreadDrawing ? 'is-revealed' : ''}`} type="button" disabled={spreadDrawing} onClick={() => handleSpreadCardClick(drawnCard.card.id, index)}>
                <CardFace card={drawnCard.card} revealed={drawnCard.revealed || spreadDrawing} priority={false} />
              </button>
            </div>
          ))}
        </div>
        {spreadCards.length > 0 && !allSpreadCardsRevealed && !spreadDrawing ? <button className="primary-button small-button" type="button" onClick={revealSpreadCards}>翻开全部</button> : null}
        {canShowSpreadReading ? (
          <div className="reading-anchor" ref={spreadResultRef}><ReadingPanel title={`${spread.name}解读`} cards={spreadCards.map((drawnCard) => drawnCard.card)} summary={buildSpreadSummary(spreadCards.map((drawnCard) => drawnCard.card), spread, spreadQuestion)} labels={spread.labels} /></div>
        ) : null}
        {spreadCards.length > 0 && !spreadDrawing ? <button className="ghost-button reset-button" type="button" onClick={() => setSpreadCards([])}>重新解读</button> : null}
      </section>

      {cardGallery !== null ? <CardViewer gallery={cardGallery} onClose={closeCardGallery} onNext={showNextCard} onPrevious={showPreviousCard} onTouchEnd={handleViewerTouchEnd} onTouchStart={handleViewerTouchStart} /> : null}
    </main>
  );
}

function wait(delayMs: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, delayMs);
  });
}

function FanCard({ card, disabled, index, selected, onSelect }: { card: TarotCard; disabled: boolean; index: number; selected: boolean; onSelect: (card: TarotCard) => void }) {
  const totalCards = TAROT_CARDS.length;
  const angle = 200 - index * (220 / (totalCards - 1));
  const radius = 42;
  const x = 50 + Math.cos(angle * Math.PI / 180) * radius;
  const y = 72 - Math.sin(angle * Math.PI / 180) * radius;
  const rotation = -(angle + 90);

  return (
    <button
      aria-label={`选择${card.name}`}
      className={`fan-card ${selected ? 'is-selected' : ''}`}
      disabled={disabled}
      style={{ '--fan-left': `${x}%`, '--fan-top': `${y}%`, '--fan-rotation': `${rotation}deg`, zIndex: index } as FanCardStyle}
      type="button"
      onClick={() => onSelect(card)}
    />
  );
}

function CardFace({ card, revealed, priority }: { card: TarotCard; revealed: boolean; priority: boolean }) {
  return (
    <span className="card-inner">
      <span className="card-side card-back"><Image src={CARD_BACK_PATH} alt="塔罗牌背" fill priority={priority} sizes="180px" /></span>
      <span className="card-side card-front"><Image src={card.imagePath} alt={card.name} fill loading="lazy" sizes="180px" /></span>
      <span className="sr-only">{revealed ? card.name : '未翻开的塔罗牌'}</span>
    </span>
  );
}

function CardViewer({ gallery, onClose, onNext, onPrevious, onTouchEnd, onTouchStart }: { gallery: CardGallery; onClose: () => void; onNext: () => void; onPrevious: () => void; onTouchEnd: (event: TouchEvent<HTMLDivElement>) => void; onTouchStart: (event: TouchEvent<HTMLDivElement>) => void }) {
  const card = gallery.cards[gallery.index];
  if (card === undefined) {
    throw new Error(`Card gallery index ${gallery.index} is outside ${gallery.cards.length} cards.`);
  }

  return (
    <div className="card-viewer" role="dialog" aria-modal="true" aria-label={card.name}>
      <button className="viewer-close" type="button" aria-label="关闭牌面" onClick={onClose}>×</button>
      <button className="viewer-nav viewer-prev" type="button" aria-label="上一张牌" onClick={onPrevious}>‹</button>
      <div className="viewer-card-stage" onTouchEnd={onTouchEnd} onTouchStart={onTouchStart}>
        <div className="viewer-card-image">
          <Image src={card.imagePath} alt={card.name} fill priority sizes="min(86vw, 430px)" />
        </div>
        <div className="viewer-card-copy">
          <span>{gallery.index + 1} / {gallery.cards.length}</span>
          <h3>{card.name}</h3>
          <p>{card.englishName}</p>
        </div>
      </div>
      <button className="viewer-nav viewer-next" type="button" aria-label="下一张牌" onClick={onNext}>›</button>
    </div>
  );
}

function ReadingPanel({ title, cards, summary, labels }: { title: string; cards: TarotCard[]; summary: string; labels: string[] }) {
  return (
    <article className="reading-panel" aria-live="polite">
      <h3>{title}</h3>
      {cards.map((card, index) => (
        <section className="reading-item" key={card.id}>
          <div>
            <span className="reading-label">{labels[index]}</span>
            <h4>{card.name}</h4>
          </div>
          <p>{card.meaning}</p>
          <p className="guidance">{card.guidance}</p>
          {index > 0 ? <p className="connection">{buildConnection(cards[index - 1], card)}</p> : null}
        </section>
      ))}
      <section className="summary-block">
        <h4>综合分析</h4>
        <p>{summary}</p>
      </section>
    </article>
  );
}
