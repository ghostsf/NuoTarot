import type { Category, Spread, SpreadKey, Suit, TarotCard } from '@/types';

const majorCards: Array<{ name: string; englishName: string; keywords: string[]; tone: TarotCard['tone']; meaning: string; guidance: string }> = [
  { name: '愚者', englishName: 'The Fool', keywords: ['新开始', '冒险', '天真'], tone: 'bright', meaning: '新的旅程正在打开。你不需要等到完全准备好才出发，清澈的好奇心会帮你看见第一步。', guidance: '诺诺提醒你：先迈出小而真实的一步。' },
  { name: '魔术师', englishName: 'The Magician', keywords: ['创造', '技能', '专注'], tone: 'bright', meaning: '资源、能力和意志正在对齐。你已经拥有行动所需的关键工具，现在要把它们集中到一个目标上。', guidance: '诺诺提醒你：整理手边资源，马上开始。' },
  { name: '女祭司', englishName: 'The High Priestess', keywords: ['直觉', '智慧', '内省'], tone: 'mysterious', meaning: '答案藏在安静处。外界信息越多，越需要回到内心，听见那个最先浮现的判断。', guidance: '诺诺提醒你：暂停追问，先相信直觉。' },
  { name: '皇后', englishName: 'The Empress', keywords: ['丰盛', '滋养', '美好'], tone: 'gentle', meaning: '一段自然生长的能量正在靠近。照顾身体、情绪和关系，会让结果更顺畅地展开。', guidance: '诺诺提醒你：允许自己接收照顾。' },
  { name: '皇帝', englishName: 'The Emperor', keywords: ['秩序', '边界', '稳定'], tone: 'bright', meaning: '清晰的边界和结构会带来安全感。你需要把模糊的想法整理成可执行的规则。', guidance: '诺诺提醒你：把规则写清楚，把边界立稳。' },
  { name: '教皇', englishName: 'The Hierophant', keywords: ['传统', '指引', '学习'], tone: 'gentle', meaning: '经验和方法正在发挥作用。向可靠的人或成熟路径学习，会减少不必要的试错。', guidance: '诺诺提醒你：先参考被验证过的方法。' },
  { name: '恋人', englishName: 'The Lovers', keywords: ['选择', '连接', '真诚'], tone: 'bright', meaning: '关键选择与真实价值观有关。不要只看便利，问问自己真正愿意靠近什么。', guidance: '诺诺提醒你：选择之后，就真诚投入。' },
  { name: '战车', englishName: 'The Chariot', keywords: ['前进', '决心', '掌控'], tone: 'bright', meaning: '推进力正在增强。内在拉扯仍在，但你已经能够掌控方向。', guidance: '诺诺提醒你：握紧方向，不要分散速度。' },
  { name: '力量', englishName: 'Strength', keywords: ['勇气', '耐心', '柔韧'], tone: 'gentle', meaning: '真正的力量不是压制，而是沉静地影响局面。耐心会比强推更有效。', guidance: '诺诺提醒你：温柔也是力量。' },
  { name: '隐士', englishName: 'The Hermit', keywords: ['独处', '内省', '智慧'], tone: 'mysterious', meaning: '你需要从噪声里退后一步。独处不是逃避，而是找回判断力。', guidance: '诺诺提醒你：留一段只属于自己的安静时间。' },
  { name: '命运之轮', englishName: 'Wheel of Fortune', keywords: ['转变', '循环', '时机'], tone: 'mysterious', meaning: '变化正在发生，节奏不完全由你控制。顺应时机比强行固定结果更重要。', guidance: '诺诺提醒你：保持灵活，机会会转到面前。' },
  { name: '正义', englishName: 'Justice', keywords: ['公平', '真相', '平衡'], tone: 'gentle', meaning: '事实需要被诚实看见。越客观，越容易做出干净的判断。', guidance: '诺诺提醒你：用证据校准情绪。' },
  { name: '倒吊人', englishName: 'The Hanged Man', keywords: ['暂停', '新视角', '等待'], tone: 'mysterious', meaning: '当前不适合硬推。换一个角度，可能会看见更聪明的路径。', guidance: '诺诺提醒你：暂停不是失败，是重新取景。' },
  { name: '死神', englishName: 'Death', keywords: ['结束', '蜕变', '重生'], tone: 'gentle', meaning: '旧阶段正在结束。放手会疼，但它也为新的生长腾出位置。', guidance: '诺诺提醒你：让该结束的自然完成。' },
  { name: '节制', englishName: 'Temperance', keywords: ['调和', '中庸', '耐心'], tone: 'gentle', meaning: '彼此矛盾的力量可以被调和。慢下来，找到最适合你的比例。', guidance: '诺诺提醒你：不要走极端。' },
  { name: '恶魔', englishName: 'The Devil', keywords: ['束缚', '执念', '觉察'], tone: 'challenging', meaning: '你可能被某种执念或依赖牵住。看清束缚的来源，是恢复自由的第一步。', guidance: '诺诺提醒你：问清楚自己到底害怕失去什么。' },
  { name: '塔', englishName: 'The Tower', keywords: ['巨变', '崩塌', '重建'], tone: 'challenging', meaning: '不稳固的结构正在被拆开。冲击明显，但它暴露的问题值得正面处理。', guidance: '诺诺提醒你：先稳住，再重建。' },
  { name: '星星', englishName: 'The Star', keywords: ['希望', '疗愈', '灵感'], tone: 'bright', meaning: '希望正在恢复。即使前面有过混乱，你也正在重新获得清澈的方向。', guidance: '诺诺提醒你：保留信念，也保留行动。' },
  { name: '月亮', englishName: 'The Moon', keywords: ['潜意识', '迷雾', '直觉'], tone: 'mysterious', meaning: '事情暂时没有完全显露。不要急着下结论，先辨认真实情绪和想象之间的差别。', guidance: '诺诺提醒你：迷雾会散，先别仓促决定。' },
  { name: '太阳', englishName: 'The Sun', keywords: ['快乐', '成功', '活力'], tone: 'bright', meaning: '明亮的能量正在展开。信心、成果和生命力会相互加强。', guidance: '诺诺提醒你：坦然享受好消息。' },
  { name: '审判', englishName: 'Judgement', keywords: ['觉醒', '召唤', '新生'], tone: 'bright', meaning: '内心的召唤变得清楚。你可以重新定义过去，并给自己一次新的回应。', guidance: '诺诺提醒你：回应那个一直在喊你的方向。' },
  { name: '世界', englishName: 'The World', keywords: ['完成', '圆满', '旅程'], tone: 'bright', meaning: '一个阶段正在完整收束。你已经积累了足够经验，可以走向下一段旅程。', guidance: '诺诺提醒你：承认自己的完成与成长。' }
];

const suitNames: Record<Suit, string> = {
  wands: '权杖',
  cups: '圣杯',
  swords: '宝剑',
  pentacles: '星币'
};

const suitEnglishNames: Record<Suit, string> = {
  wands: 'Wands',
  cups: 'Cups',
  swords: 'Swords',
  pentacles: 'Pentacles'
};

const suitThemes: Record<Suit, { keywords: string[]; tone: TarotCard['tone']; meaning: string; guidance: string }> = {
  wands: { keywords: ['行动', '创造', '热情'], tone: 'bright', meaning: '权杖带来行动和创造力。它关心你愿意把热情投入到哪里，也提醒你给冲动配上方向。', guidance: '诺诺提醒你：让热情落到具体行动里。' },
  cups: { keywords: ['情感', '关系', '直觉'], tone: 'gentle', meaning: '圣杯指向情绪、关系和内在感受。它让你看见心真正流向的地方。', guidance: '诺诺提醒你：诚实承认自己的感受。' },
  swords: { keywords: ['思考', '沟通', '判断'], tone: 'challenging', meaning: '宝剑带来清晰，也可能带来压力。它要求你用理性切开混乱，但别让锋利伤到自己。', guidance: '诺诺提醒你：清楚表达，也保留温度。' },
  pentacles: { keywords: ['现实', '稳定', '积累'], tone: 'gentle', meaning: '星币关心现实、身体、金钱和长期积累。它提醒你把答案落实到生活细节。', guidance: '诺诺提醒你：慢慢做，稳定会长出来。' }
};

const numberNames: Record<number, string> = {
  1: 'A',
  2: '2',
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
  8: '8',
  9: '9',
  10: '10',
  11: '侍从',
  12: '骑士',
  13: '皇后',
  14: '国王'
};

const minorNumberGuidance: Record<number, string> = {
  1: '新的种子出现了，先保护它。',
  2: '选择和平衡是当前重点。',
  3: '协作、扩张或表达正在形成。',
  4: '稳定结构已经出现，也要避免僵化。',
  5: '摩擦暴露了真实议题。',
  6: '调整之后会出现更顺畅的流动。',
  7: '你需要策略，也需要坚持。',
  8: '事情进入加速或重复打磨阶段。',
  9: '成果接近完成，但仍需照看边界。',
  10: '一个周期抵达峰值，接下来需要卸载或整合。',
  11: '新的讯息或学习机会正在靠近。',
  12: '行动能量增强，但需要方向感。',
  13: '成熟、照料和影响力正在显现。',
  14: '经验和掌控力让局面更稳定。'
};

const categories: Record<Category, string> = {
  love: '情感',
  career: '事业',
  health: '身体',
  study: '学业'
};

export const CATEGORY_LABELS: Record<Category, string> = categories;

export const SPREADS: Record<SpreadKey, Spread> = {
  choice: { key: 'choice', name: '二选一牌阵', count: 5, labels: ['现状', 'A路径', 'B路径', 'A结果', 'B结果'], description: '面临抉择时使用，比较两条路径的能量。' },
  three: { key: 'three', name: '三张牌阵', count: 3, labels: ['过去', '现在', '未来'], description: '用过去、现在、未来梳理一件事的走向。' },
  triangle: { key: 'triangle', name: '圣三角牌阵', count: 3, labels: ['根源', '过程', '结果'], description: '从根源、过程、结果看清问题结构。' },
  hexagram: { key: 'hexagram', name: '六芒星牌阵', count: 7, labels: ['过去', '现在', '未来', '内在', '外在', '希望', '结果'], description: '适合需要多角度观察的问题。' },
  celtic: { key: 'celtic', name: '凯尔特十字', count: 10, labels: ['现状', '挑战', '过去', '未来', '目标', '潜意识', '建议', '环境', '希望与恐惧', '结果'], description: '经典深层牌阵，适合复杂问题。' }
};

const suitOrder: Suit[] = ['wands', 'cups', 'swords', 'pentacles'];

function buildMajorCards(): TarotCard[] {
  return majorCards.map((card, index) => ({
    id: index,
    type: 'major',
    name: card.name,
    englishName: card.englishName,
    keywords: card.keywords,
    tone: card.tone,
    meaning: card.meaning,
    guidance: card.guidance,
    imagePath: `/design/cards/${String(index).padStart(2, '0')}.jpg`
  }));
}

function buildMinorCard(suit: Suit, number: number, id: number): TarotCard {
  const theme = suitThemes[suit];
  const numberName = numberNames[number];
  const isCourtCard = number >= 11;
  const cardName = `${suitNames[suit]}${numberName}`;
  const englishName = isCourtCard ? `${numberName} of ${suitEnglishNames[suit]}` : `${numberName} of ${suitEnglishNames[suit]}`;
  return {
    id,
    type: 'minor',
    suit,
    number,
    name: cardName,
    englishName,
    keywords: theme.keywords,
    tone: theme.tone,
    meaning: `${theme.meaning}${minorNumberGuidance[number]}`,
    guidance: theme.guidance,
    imagePath: `/design/cards/${String(id).padStart(2, '0')}.jpg`
  };
}

function buildMinorCards(): TarotCard[] {
  return suitOrder.flatMap((suit, suitIndex) => Array.from({ length: 14 }, (_, numberIndex) => buildMinorCard(suit, numberIndex + 1, 22 + suitIndex * 14 + numberIndex)));
}

export const TAROT_CARDS: TarotCard[] = [...buildMajorCards(), ...buildMinorCards()];

export const CARD_BACK_PATH = '/design/card-back.png';
