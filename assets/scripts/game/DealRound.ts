// assets/scripts/game/DealRound.ts
import {
  _decorator,
  Component,
  Node,
  Prefab,
  instantiate,
  Vec3,
  UIOpacity,
  tween,
  UITransform,
} from 'cc';
import { Card, CardModel } from '../core/Card';
import { Deck } from '../core/Deck';
import { Seat } from '../core/Seat';

const { ccclass, property } = _decorator;

@ccclass('DealRound')
export class DealRound extends Component {
  @property(Node) tableNode: Node | null = null;
  @property(Node) seatsRoot: Node | null = null;
  @property(Prefab) cardPrefab: Prefab | null = null;

  @property({ tooltip: '手牌在座位内的左右间距' }) gap = 24;
  @property({ tooltip: '卡牌缩放' }) scale = 0.6;
  @property({ tooltip: '每张牌间隔(毫秒)' }) perCardDelayMs = 120;

  /** 由 GameManager 调用：发手牌（Seat0 明牌，其余背面） */
  async run(deck: Deck, numSeats: number) {
    // ✅ 清空旧牌（只清 HandRoot，不动 Seat 节点）
    for (let i = 0; i < numSeats; i++) {
      const seatNode = this.seatsRoot?.getChildByName(`Seat${i}`);
      if (!seatNode) continue;
      const seatComp = seatNode.getComponent(Seat);
      const handRoot = seatComp?.getHandRoot() ?? seatNode;
      handRoot.removeAllChildren();
    }

    // 两轮：每人两张
    for (let round = 0; round < 2; round++) {
      for (let s = 0; s < numSeats; s++) {
        const seatNode = this.seatsRoot?.getChildByName(`Seat${s}`);
        if (!seatNode) continue;

        const seatComp = seatNode.getComponent(Seat);
        const handRoot = seatComp?.getHandRoot() ?? seatNode;

        // 左/右偏移
        const localOffset =
          round === 0
            ? new Vec3(-this.gap * 0.5, 0, 0)
            : new Vec3(this.gap * 0.5, 0, 0);

        const model = this._drawSafe(deck);
        const faceUpAtEnd = s === 0; // Seat0 明牌

        await this._dealOneToSeat(handRoot, model, localOffset, faceUpAtEnd);
        await this._sleep(this.perCardDelayMs);
      }
    }
  }

  private _drawSafe(deck: Deck): CardModel {
    const m = deck.draw();
    if (!m) throw new Error('牌不够用了（Deck 为空）');
    return m;
  }

  /** 发一张牌到指定 HandRoot */
  private async _dealOneToSeat(
    handRoot: Node,
    model: CardModel,
    localOffset: Vec3,
    faceUpAtEnd: boolean
  ) {
    // 1. 在桌子中心创建牌
    const node = instantiate(this.cardPrefab!);
    this.tableNode!.addChild(node);
    node.setScale(this.scale, this.scale, 1);
    node.setPosition(new Vec3(0, 0, 0));
    const uiOpacity = node.addComponent(UIOpacity);
    uiOpacity.opacity = 0;

    const card = node.getComponent(Card)!;
    card.setModel(model, false); // 背面飞行

    // 2. 计算目标点（HandRoot 世界坐标 + 偏移 → 转换到 Table 本地）
    const worldDest = handRoot.getWorldPosition().add(localOffset);
    const dest =
      this.tableNode!.getComponent(UITransform)!.convertToNodeSpaceAR(
        worldDest
      );

    // 3. 动画飞过去
    await new Promise<void>((resolve) => {
      tween(node)
        .parallel(
          tween().to(0.2, { position: dest }),
          tween(uiOpacity).to(0.2, { opacity: 255 })
        )
        .call(() => resolve())
        .start();
    });

    // 4. 归位到 HandRoot 下（保证后续跟随 Seat 移动）
    handRoot.addChild(node);
    node.setPosition(localOffset);

    // 5. Seat0 翻开
    if (faceUpAtEnd) {
      await this._sleep(80);
      card.setFaceUp(true);
    }
  }

  private _sleep(ms: number) {
    return new Promise((r) => setTimeout(r, ms));
  }
}
