'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { CARD_BACK_PATH, CATEGORY_LABELS, SPREADS, TAROT_CARDS } from '@/data/tarot';
import { buildConnection, buildDailySummary, buildSpreadSummary, drawCards, shuffleCards } from '@/lib/tarot';
import type { Category, DrawnCard, PageView, SpreadKey, TarotCard } from '@/types';

const categoryKeys: Category[] = ['love', 'career', 'health', 'study'];
const spreadKeys: SpreadKey[] = ['choice', 'three', 'triangle', 'hexagram', 'celtic'];
const dailyLabels: string[] = ['过去', '现在', '未来'];

type DailyState = {
  category: Category | null;
  deck: TarotCard[];
  selectedCards: TarotCard[];
  revealedIds: number[];
};

type FanCardStyle = CSSProperties & {
  '--fan-left': string;
  '--fan-top': string;
  '--fan-rotation': string;
};

export default function HomePage() {
  const [page, setPage] = useState<PageView>('landing');
  const [dailyState, setDailyState] = useState<DailyState>({ category: null, deck: [], selectedCards: [], revealedIds: [] });
  const [spreadKey, setSpreadKey] = useState<SpreadKey>('three');
  const [spreadQuestion, setSpreadQuestion] = useState<string>('');
  const [spreadCards, setSpreadCards] = useState<DrawnCard[]>([]);
  const dailyCardsRef = useRef<HTMLDivElement>(null);
  const dailyResultRef = useRef<HTMLDivElement>(null);
  const spreadCardsRef = useRef<HTMLDivElement>(null);
  const spreadResultRef = useRef<HTMLDivElement>(null);

  const spread = SPREADS[spreadKey];
  const dailySummary = dailyState.category === null || dailyState.selectedCards.length !== 3 ? '' : buildDailySummary(dailyState.selectedCards, dailyState.category);
  const allDailyCardsRevealed = dailyState.selectedCards.length === 3 && dailyState.revealedIds.length === 3;
  const allSpreadCardsRevealed = spreadCards.length > 0 && spreadCards.every((drawnCard) => drawnCard.revealed);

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
    if (spreadCards.length > 0 && !allSpreadCardsRevealed) {
      spreadCardsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [allSpreadCardsRevealed, spreadCards.length]);

  useEffect(() => {
    if (allSpreadCardsRevealed) {
      spreadResultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [allSpreadCardsRevealed]);

  function openDailyPage() {
    setDailyState({ category: null, deck: shuffleCards(TAROT_CARDS), selectedCards: [], revealedIds: [] });
    setPage('daily');
  }

  function resetDailyCards(category: Category | null) {
    setDailyState({ category, deck: shuffleCards(TAROT_CARDS), selectedCards: [], revealedIds: [] });
  }

  function selectDailyCard(card: TarotCard) {
    if (dailyState.category === null || dailyState.selectedCards.length >= 3) {
      return;
    }
    if (dailyState.selectedCards.some((selectedCard) => selectedCard.id === card.id)) {
      return;
    }
    setDailyState({ ...dailyState, selectedCards: [...dailyState.selectedCards, card] });
  }

  function selectNextDailyCard() {
    if (dailyState.category === null || dailyState.selectedCards.length >= 3) {
      return;
    }
    const nextCard = dailyState.deck.find((card) => !dailyState.selectedCards.some((selectedCard) => selectedCard.id === card.id));
    if (nextCard === undefined) {
      throw new Error('Daily deck does not contain an available card.');
    }
    setDailyState({ ...dailyState, selectedCards: [...dailyState.selectedCards, nextCard] });
  }

  function revealDailyCard(card: TarotCard) {
    if (dailyState.revealedIds.includes(card.id)) {
      return;
    }
    setDailyState({ ...dailyState, revealedIds: [...dailyState.revealedIds, card.id] });
  }

  function revealDailyCards() {
    setDailyState({ ...dailyState, revealedIds: dailyState.selectedCards.map((card) => card.id) });
  }

  function drawSpreadCards() {
    setSpreadCards(drawCards(spread.count).map((card) => ({ card, revealed: false })));
  }

  function revealSpreadCard(cardId: number) {
    setSpreadCards(spreadCards.map((drawnCard) => drawnCard.card.id === cardId ? { ...drawnCard, revealed: true } : drawnCard));
  }

  function revealSpreadCards() {
    setSpreadCards(spreadCards.map((drawnCard) => ({ ...drawnCard, revealed: true })));
  }

  function changeSpread(nextSpreadKey: SpreadKey) {
    setSpreadKey(nextSpreadKey);
    setSpreadCards([]);
  }

  return (
    <main className={`app-shell app-shell-${page}`}>
      <div className="wallpaper" />
      <div className="noise-layer" />
      <section className={`page landing-page ${page === 'landing' ? 'page-active' : ''}`} aria-hidden={page !== 'landing'}>
        <div className="hero-copy">
          <p className="eyebrow">Starry Nono Tarot</p>
          <h1>诺诺塔罗</h1>
          <p className="hero-text">在星光下抽一张牌，让诺诺帮你把心里的问题慢慢摊开。</p>
          <button className="primary-button" type="button" onClick={() => setPage('hub')}>进入占卜</button>
        </div>
        <div className="hero-card-preview" aria-hidden="true">
          <Image src={CARD_BACK_PATH} alt="诺诺塔罗牌背" fill priority sizes="220px" />
        </div>
      </section>

      <section className={`page hub-page ${page === 'hub' ? 'page-active' : ''}`} aria-hidden={page !== 'hub'}>
        <button className="ghost-button page-back" type="button" onClick={() => setPage('landing')}>返回首页</button>
        <div className="section-heading">
          <p className="eyebrow">Choose A Reading</p>
          <h2>选择占卜方式</h2>
        </div>
        <div className="mode-grid">
          <button className="mode-card" type="button" onClick={openDailyPage}>
            <span className="mode-mark">01</span>
            <span className="mode-title">每日运势</span>
            <span className="mode-desc">选择情感、事业、身体或学业方向，抽取过去、现在、未来三张牌。</span>
          </button>
          <button className="mode-card" type="button" onClick={() => setPage('spread')}>
            <span className="mode-mark">02</span>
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
        {dailyState.category !== null && dailyState.selectedCards.length < 3 ? <button className="primary-button draw-next-button" type="button" onClick={selectNextDailyCard}>抽第 {dailyState.selectedCards.length + 1} 张牌</button> : null}
        <div className="fan-stage" aria-label="塔罗牌扇形牌阵">
          {dailyState.deck.map((card, index) => <FanCard card={card} disabled={dailyState.category === null || dailyState.selectedCards.length >= 3 || dailyState.selectedCards.some((selectedCard) => selectedCard.id === card.id)} index={index} selected={dailyState.selectedCards.some((selectedCard) => selectedCard.id === card.id)} key={card.id} onSelect={selectDailyCard} />)}
        </div>
        <div className="selected-row" ref={dailyCardsRef}>
          {dailyState.selectedCards.map((card, index) => (
            <div className="selected-card-wrap" key={card.id}>
              <span>{dailyLabels[index]}</span>
              <button className={`tarot-card selected-card ${dailyState.revealedIds.includes(card.id) ? 'is-revealed' : ''}`} type="button" onClick={() => revealDailyCard(card)}>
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
          {spreadKeys.map((key) => <button className={spreadKey === key ? 'is-active' : ''} key={key} type="button" onClick={() => changeSpread(key)}>{SPREADS[key].name}</button>)}
        </div>
        <p className="helper-text">{spread.description}</p>
        <button className="primary-button small-button" type="button" onClick={drawSpreadCards}>抽取塔罗牌</button>
        <div className={`spread-grid spread-grid-${spreadKey}`} ref={spreadCardsRef}>
          {spreadCards.map((drawnCard, index) => (
            <div className="selected-card-wrap" key={drawnCard.card.id}>
              <span>{spread.labels[index]}</span>
              <button className={`tarot-card selected-card ${drawnCard.revealed ? 'is-revealed' : ''}`} type="button" onClick={() => revealSpreadCard(drawnCard.card.id)}>
                <CardFace card={drawnCard.card} revealed={drawnCard.revealed} priority={false} />
              </button>
            </div>
          ))}
        </div>
        {spreadCards.length > 0 && !allSpreadCardsRevealed ? <button className="primary-button small-button" type="button" onClick={revealSpreadCards}>翻开全部</button> : null}
        {allSpreadCardsRevealed ? (
          <div className="reading-anchor" ref={spreadResultRef}><ReadingPanel title={`${spread.name}解读`} cards={spreadCards.map((drawnCard) => drawnCard.card)} summary={buildSpreadSummary(spreadCards.map((drawnCard) => drawnCard.card), spread, spreadQuestion)} labels={spread.labels} /></div>
        ) : null}
        {spreadCards.length > 0 ? <button className="ghost-button reset-button" type="button" onClick={() => setSpreadCards([])}>重新解读</button> : null}
      </section>
    </main>
  );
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
      <span className="card-side card-back"><Image src={CARD_BACK_PATH} alt="塔罗牌背" fill priority={priority} sizes="120px" /></span>
      <span className="card-side card-front"><Image src={card.imagePath} alt={card.name} fill loading="lazy" sizes="120px" /></span>
      <span className="sr-only">{revealed ? card.name : '未翻开的塔罗牌'}</span>
    </span>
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
