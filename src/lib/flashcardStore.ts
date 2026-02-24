import { v4Fallback } from "./idUtils";

// ─── Types ───────────────────────────────────────────────────────
export interface Flashcard {
  id: string;
  deckId: string;
  front: string;
  back: string;
  tags: string[];
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  dueDate: string; // ISO
  lastReviewedAt: string | null;
  createdAt: string;
}

export interface ReviewRecord {
  cardId: string;
  deckId: string;
  rating: "easy" | "medium" | "hard";
  reviewedAt: string;
}

export interface Deck {
  id: string;
  name: string;
  emoji: string;
  createdAt: string;
}

// ─── Storage helpers ─────────────────────────────────────────────
const DECKS_KEY = "studi_decks";
const CARDS_KEY = "studi_cards";
const REVIEWS_KEY = "studi_reviews";

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, data: T) {
  localStorage.setItem(key, JSON.stringify(data));
}

// ─── Deck CRUD ───────────────────────────────────────────────────
export function getDecks(): Deck[] {
  return load<Deck[]>(DECKS_KEY, []);
}

export function createDeck(name: string, emoji = "📚"): Deck {
  const decks = getDecks();
  const deck: Deck = { id: v4Fallback(), name, emoji, createdAt: new Date().toISOString() };
  save(DECKS_KEY, [...decks, deck]);
  return deck;
}

export function deleteDeck(id: string) {
  save(DECKS_KEY, getDecks().filter((d) => d.id !== id));
  save(CARDS_KEY, getCards().filter((c) => c.deckId !== id));
  save(REVIEWS_KEY, getReviews().filter((r) => r.deckId !== id));
}

// ─── Card CRUD ───────────────────────────────────────────────────
export function getCards(): Flashcard[] {
  return load<Flashcard[]>(CARDS_KEY, []);
}

export function getCardsByDeck(deckId: string): Flashcard[] {
  return getCards().filter((c) => c.deckId === deckId);
}

export function getDueCards(deckId: string): Flashcard[] {
  const now = new Date().toISOString();
  return getCardsByDeck(deckId).filter((c) => c.dueDate <= now);
}

export function createCard(deckId: string, front: string, back: string, tags: string[] = []): Flashcard {
  const cards = getCards();
  const card: Flashcard = {
    id: v4Fallback(),
    deckId,
    front,
    back,
    tags,
    intervalDays: 0,
    easeFactor: 2.5,
    repetitions: 0,
    dueDate: new Date().toISOString(),
    lastReviewedAt: null,
    createdAt: new Date().toISOString(),
  };
  save(CARDS_KEY, [...cards, card]);
  return card;
}

export function updateCard(id: string, updates: Partial<Pick<Flashcard, "front" | "back" | "tags">>) {
  const cards = getCards().map((c) => (c.id === id ? { ...c, ...updates } : c));
  save(CARDS_KEY, cards);
}

export function deleteCard(id: string) {
  save(CARDS_KEY, getCards().filter((c) => c.id !== id));
}

// ─── Bulk import ─────────────────────────────────────────────────
export function importCards(deckId: string, text: string): number {
  const lines = text.split("\n").filter((l) => l.trim());
  let count = 0;
  for (const line of lines) {
    const sep = line.includes("\t") ? "\t" : line.includes(" | ") ? " | " : null;
    if (!sep) continue;
    const [front, back] = line.split(sep).map((s) => s.trim());
    if (front && back) {
      createCard(deckId, front, back);
      count++;
    }
  }
  return count;
}

// ─── Spaced repetition (SM-2 variant) ────────────────────────────
export function reviewCard(cardId: string, rating: "easy" | "medium" | "hard"): Flashcard {
  const cards = getCards();
  const idx = cards.findIndex((c) => c.id === cardId);
  if (idx === -1) throw new Error("Card not found");

  const card = { ...cards[idx] };
  const q = rating === "easy" ? 5 : rating === "medium" ? 3 : 1;

  if (q < 2) {
    card.repetitions = 0;
    card.intervalDays = 0;
  } else {
    if (card.repetitions === 0) card.intervalDays = 1;
    else if (card.repetitions === 1) card.intervalDays = 3;
    else card.intervalDays = Math.round(card.intervalDays * card.easeFactor);

    card.easeFactor = Math.max(1.3, card.easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    card.repetitions += 1;
  }

  const due = new Date();
  due.setDate(due.getDate() + card.intervalDays);
  card.dueDate = due.toISOString();
  card.lastReviewedAt = new Date().toISOString();

  cards[idx] = card;
  save(CARDS_KEY, cards);

  // Save review record
  const reviews = getReviews();
  reviews.push({ cardId, deckId: card.deckId, rating, reviewedAt: new Date().toISOString() });
  save(REVIEWS_KEY, reviews);

  return card;
}

// ─── Review history & stats ──────────────────────────────────────
export function getReviews(): ReviewRecord[] {
  return load<ReviewRecord[]>(REVIEWS_KEY, []);
}

export function getDeckStats(deckId: string) {
  const cards = getCardsByDeck(deckId);
  const dueNow = getDueCards(deckId).length;
  const reviews = getReviews().filter((r) => r.deckId === deckId);

  // Average retention: easy=1, medium=0.6, hard=0.2
  const retentionMap = { easy: 1, medium: 0.6, hard: 0.2 };
  const avgRetention = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + retentionMap[r.rating], 0) / reviews.length
    : 0;

  // Review streak (consecutive days with reviews)
  const uniqueDays = [...new Set(reviews.map((r) => r.reviewedAt.slice(0, 10)))].sort().reverse();
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < uniqueDays.length; i++) {
    const expected = new Date(today);
    expected.setDate(expected.getDate() - i);
    if (uniqueDays[i] === expected.toISOString().slice(0, 10)) {
      streak++;
    } else break;
  }

  // Last 7 days review count
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return {
      day: dayLabels[d.getDay()],
      count: reviews.filter((r) => r.reviewedAt.slice(0, 10) === key).length,
    };
  });

  return { totalCards: cards.length, dueToday: dueNow, avgRetention, streak, last7 };
}
