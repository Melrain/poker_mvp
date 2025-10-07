// assets/scripts/game/DealSeat0Two.ts
import {
  _decorator,
  Component,
  Node,
  Prefab,
  instantiate,
  Vec3,
  UIOpacity,
  tween,
} from 'cc';
import { CardModel, Card } from '../scripts/core/Card';

const { ccclass, property } = _decorator;

@ccclass('DealSeat0Two')
export class DealSeat0Two extends Component {
  @property(Node) tableNode: Node | null = null; // Table
  @property(Node) seatsRoot: Node | null = null; // SeatsRoot
  @property(Prefab) cardPrefab: Prefab | null = null; // Card.prefab
  @property({ tooltip: '两张手牌在座位内的水平间距' }) gap = 24;
  @property({ tooltip: '牌的缩放' }) scale = 1;

  async start() {
    if (!this.tableNode || !this.seatsRoot || !this.cardPrefab) {
      console.warn(
        '[DealSeat0Two] 请在检查器里绑定 tableNode / seatsRoot / cardPrefab'
      );
      return;
    }

    const seat0 = this.seatsRoot.getChildByName('Seat0');
    if (!seat0) {
      console.warn('[DealSeat0Two] 未找到 Seat0，请先运行 SetupTable');
      return;
    }

    // 先清空 Seat0 下旧牌（防止多次运行叠加）
    seat0.removeAllChildren();

    // 两张测试牌
    const cards: CardModel[] = [
      { rank: 'A', suit: 'S' }, // A♠
      { rank: 'K', suit: 'H' }, // K♥
    ];

    // 在座位内的最终偏移：左/右各一张
    const localOffsets = [
      new Vec3(-this.gap * 0.5, 0, 0),
      new Vec3(this.gap * 0.5, 0, 0),
    ];

    // 逐张发
    for (let i = 0; i < cards.length; i++) {
      await this.dealOneToSeat(seat0, cards[i], localOffsets[i]);
    }
  }

  private async dealOneToSeat(
    seatNode: Node,
    model: CardModel,
    localOffset: Vec3
  ) {
    // 1) 在 Table 中心创建一张牌（先背面、缩放、透明）
    const node = instantiate(this.cardPrefab!);
    this.tableNode!.addChild(node);
    node.setScale(this.scale, this.scale, 1);
    node.setPosition(new Vec3(0, 0, 0));
    const uiOpacity = node.addComponent(UIOpacity);
    uiOpacity.opacity = 0;

    const card = node.getComponent(Card)!;
    card.setModel(model, false); // 先背面

    // 2) 计算目标位置（Seat 的局部坐标已是以 Table 为参考）
    const dest = seatNode.getPosition().clone().add(localOffset);

    // 3) 轻量飞行动画 + 淡入
    await new Promise<void>((resolve) => {
      tween(node)
        .parallel(
          tween().to(0.2, { position: dest }),
          tween(uiOpacity).to(0.2, { opacity: 255 })
        )
        .call(() => resolve())
        .start();
    });

    // 4) 归位到 Seat 下面（以后 Seat 移动时，牌能跟着走）
    seatNode.addChild(node);
    node.setPosition(localOffset);

    // 5) 小延时后翻开
    await this.sleep(120);
    card.setFaceUp(true);
  }

  private sleep(ms: number) {
    return new Promise((r) => setTimeout(r, ms));
  }
}
