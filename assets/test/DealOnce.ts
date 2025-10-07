import { _decorator, Component, instantiate, Node, Prefab } from 'cc';
import { Card, CardModel } from '../scripts/core/Card';

const { ccclass, property } = _decorator;

@ccclass('DealOnce')
export class DealOnce extends Component {
  @property(Node) seatsRoot: Node | null = null; // 座位节点的父节点
  @property(Prefab) cardPrefab: Prefab | null = null; // 卡牌预制体

  start() {
    if (!this.seatsRoot || !this.cardPrefab) {
      console.warn('[DealOnce] seatsRoot / cardPrefab 没有在检查器里绑定！');
      return;
    }
    // 1) 找到Seat0
    const seat0 = this.seatsRoot.getChildByName('Seat0');
    if (!seat0) {
      console.error('[DealOnce] 找不到 Seat0 节点！');
      return;
    }

    // 2) 实例化一张卡牌
    const cardNode = instantiate(this.cardPrefab);

    // 3) 把卡牌放到 Seat0 下面
    seat0.addChild(cardNode);
    cardNode.setPosition(0, 0, 0); // 相对于 Seat0 的位置

    // 4) 设置为A♠
    const model: CardModel = { suit: 'S', rank: 'A' };
    const card = cardNode.getComponent(Card)!;
    card.setModel(model, true);

    console.log('[DealOnce] 已发牌 A♠ 给 Seat0');
  }
}
