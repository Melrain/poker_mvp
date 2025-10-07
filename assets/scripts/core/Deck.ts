// assets/scripts/core/Deck.ts
import type { CardModel, Suit, Rank } from './Card';

export class Deck {
  private cards: CardModel[] = [];
  constructor() {
    this.reset();
  }

  reset() {
    const suits: Suit[] = ['S', 'H', 'D', 'C'];
    const ranks: Rank[] = [
      'A',
      'K',
      'Q',
      'J',
      'T',
      '9',
      '8',
      '7',
      '6',
      '5',
      '4',
      '3',
      '2',
    ];
    this.cards = [];
    for (const s of suits)
      for (const r of ranks) this.cards.push({ suit: s, rank: r });
  }

  shuffle() {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  draw(): CardModel | null {
    return this.cards.pop() || null;
  }
  size() {
    return this.cards.length;
  }
}
