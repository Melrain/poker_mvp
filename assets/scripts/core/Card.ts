// assets/scripts/core/Card.ts
import { _decorator, Component, Label, Sprite, Color } from 'cc';
const { ccclass, property } = _decorator;

export type Suit = 'S' | 'H' | 'D' | 'C';
export type Rank =
  | 'A'
  | 'K'
  | 'Q'
  | 'J'
  | 'T'
  | '9'
  | '8'
  | '7'
  | '6'
  | '5'
  | '4'
  | '3'
  | '2';
export interface CardModel {
  suit: Suit;
  rank: Rank;
}

@ccclass('Card')
export class Card extends Component {
  @property(Label) faceLabel: Label | null = null;

  private _model: CardModel | null = null;
  private _faceUp = true;

  setModel(m: CardModel, faceUp = true) {
    this._model = m;
    this.setFaceUp(faceUp);
  }

  setFaceUp(v: boolean) {
    this._faceUp = v;
    if (!this.faceLabel) return;
    if (!this._model) {
      this.faceLabel.string = '';
      return;
    }
    if (v) {
      const sym = this._suitSymbol(this._model.suit);
      this.faceLabel.string = `${this._model.rank}${sym}`;
      // 红黑颜色
      const isRed = this._model.suit === 'H' || this._model.suit === 'D';
      this.faceLabel.color = isRed
        ? new Color(220, 60, 60, 255)
        : new Color(30, 30, 30, 255);
    } else {
      this.faceLabel.string = '🂠'; // 背面占位
      this.faceLabel.color = new Color(30, 30, 30, 255);
    }
  }

  getModel() {
    return this._model;
  }
  isFaceUp() {
    return this._faceUp;
  }

  private _suitSymbol(s: Suit) {
    switch (s) {
      case 'S':
        return '♠';
      case 'H':
        return '♥';
      case 'D':
        return '♦';
      case 'C':
        return '♣';
    }
  }
}
