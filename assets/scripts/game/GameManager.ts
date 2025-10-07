// assets/scripts/game/GameManager.ts
import {
  _decorator,
  Component,
  Node,
  Prefab,
  instantiate,
  Vec3,
  UIOpacity,
  tween,
  input,
  Input,
  EventKeyboard,
  KeyCode,
  UITransform,
} from 'cc';
import { Deck } from '../core/Deck';
import { Card, CardModel } from '../core/Card';
import { Seat } from '../core/Seat';

const { ccclass, property } = _decorator;

enum GamePhase {
  None,
  Preflop,
  Flop,
  Turn,
  River,
  Showdown,
}

@ccclass('GameManager')
export class GameManager extends Component {
  @property(Node) tableNode: Node | null = null; // Table（有 UITransform）
  @property(Node) seatsRoot: Node | null = null; // SeatsRoot（Seat0..SeatN）
  @property(Node) communityRoot: Node | null = null; // CommunityRoot（Comm0..Comm4）
  @property(Prefab) cardPrefab: Prefab | null = null; // Card.prefab
  @property({ min: 2, max: 9 }) numSeats = 6;

  // 公共牌表现参数
  @property({ tooltip: '公共牌缩放' }) commScale = 0.6;
  @property({ tooltip: '飞行动画时长(秒)' }) flySeconds = 0.2;
  @property({ tooltip: '翻开前延时(毫秒)' }) flipDelayMs = 120;

  private deck!: Deck;
  private phase: GamePhase = GamePhase.None;

  onLoad() {
    input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
  }
  onDestroy() {
    input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
  }

  async start() {
    await this.startNewRound();
  }

  // 键盘：空格 下一阶段；R 重开一局
  private onKeyDown(e: EventKeyboard) {
    if (e.keyCode === KeyCode.SPACE) this.nextPhase();
    if (e.keyCode === KeyCode.KEY_R) this.startNewRound();
  }

  /** 开始新一局：洗牌 → 清手牌/公共牌 → 回到 Preflop */
  async startNewRound() {
    console.log('[GM] 开新局');
    this.deck = new Deck();
    this.deck.shuffle();

    this.clearAllHands(); // ✅ 只清手牌，不动 Seat 本身
    this.clearCommunity(); // ✅ 清公共牌
    this.phase = GamePhase.Preflop;

    console.log('[GM] 当前阶段：Preflop（按 空格 发手牌）');
  }

  /** 进入下一阶段（空格触发） */
  async nextPhase() {
    try {
      switch (this.phase) {
        case GamePhase.Preflop:
          await this.dealPreflop();
          this.phase = GamePhase.Flop;
          console.log('[GM] → Flop（按 空格 发 Flop）');
          break;

        case GamePhase.Flop:
          await this.dealFlop();
          this.phase = GamePhase.Turn;
          console.log('[GM] → Turn（按 空格 发 Turn）');
          break;

        case GamePhase.Turn:
          await this.dealTurn();
          this.phase = GamePhase.River;
          console.log('[GM] → River（按 空格 发 River）');
          break;

        case GamePhase.River:
          await this.dealRiver();
          this.phase = GamePhase.Showdown;
          console.log('[GM] → Showdown（本局结束，按 R 开新局）');
          break;

        case GamePhase.Showdown:
          console.log('[GM] 本局已结束，按 R 开新局');
          break;

        default:
          console.log('[GM] 未就绪，按 R 开新局');
      }
    } catch (err) {
      console.error(err);
    }
  }

  /** Preflop：发手牌（Seat0 明牌，其余背面） */
  private async dealPreflop() {
    console.log('[GM] 发手牌（Preflop）');
    const dealRound = this.getComponent('DealRound') as any; // 或 import { DealRound } 使用强类型
    if (!dealRound) {
      console.warn('[GM] 未挂 DealRound 组件');
      return;
    }
    await dealRound.run(this.deck, this.numSeats);
  }

  /** Flop：烧一张 → 发3张公共牌 */
  private async dealFlop() {
    console.log('[GM] 发 Flop');
    this.deck.draw(); // burn
    const models = [this._drawSafe(), this._drawSafe(), this._drawSafe()];
    await this.dealCommunityModels([0, 1, 2], models, true);
  }

  /** Turn：烧一张 → 发1张 */
  private async dealTurn() {
    console.log('[GM] 发 Turn');
    this.deck.draw(); // burn
    await this.dealCommunityModels([3], [this._drawSafe()], true);
  }

  /** River：烧一张 → 发1张 */
  private async dealRiver() {
    console.log('[GM] 发 River');
    this.deck.draw(); // burn
    await this.dealCommunityModels([4], [this._drawSafe()], true);
  }

  /** 将指定牌模型发到 Comm 槽位（先背面飞到位 → 归位到 Comm 节点 → 可选翻开） */
  private async dealCommunityModels(
    indexes: number[],
    models: CardModel[],
    flipAfter = true
  ) {
    if (!this.tableNode || !this.communityRoot || !this.cardPrefab) return;
    const tableTf = this.tableNode.getComponent(UITransform)!;

    for (let k = 0; k < indexes.length; k++) {
      const idx = indexes[k];
      const model = models[k];
      const slot = this.communityRoot.getChildByName(`Comm${idx}`);
      if (!slot) continue;

      // 1) 桌心创建
      const node = instantiate(this.cardPrefab);
      this.tableNode.addChild(node);
      node.setScale(this.commScale, this.commScale, 1);
      node.setPosition(new Vec3(0, 0, 0));
      const uiOpacity = node.addComponent(UIOpacity);
      uiOpacity.opacity = 0;

      const card = node.getComponent(Card)!;
      card.setModel(model, false); // 先背面

      // 2) 计算目标点（槽位的世界坐标 → 转 Table 本地）
      const worldDest = slot.getWorldPosition();
      const dest = tableTf.convertToNodeSpaceAR(worldDest);

      // 3) 飞行动画
      await new Promise<void>((resolve) => {
        tween(node)
          .parallel(
            tween().to(this.flySeconds, { position: dest }),
            tween(uiOpacity).to(this.flySeconds, { opacity: 255 })
          )
          .call(() => resolve())
          .start();
      });

      // 4) 归位到槽位下（以后若移动槽位，牌会一起动）
      slot.addChild(node);
      node.setPosition(new Vec3(0, 0, 0));

      // 5) 翻开
      if (flipAfter) {
        await this.sleep(this.flipDelayMs);
        card.setFaceUp(true);
      }
    }
  }

  /** 只清每个 Seat 的手牌（不动 Seat 节点本身） */
  private clearAllHands() {
    if (!this.seatsRoot) return;
    for (let i = 0; i < this.numSeats; i++) {
      const seatNode = this.seatsRoot.getChildByName(`Seat${i}`);
      if (!seatNode) continue;
      const seatComp = seatNode.getComponent(Seat);
      const handRoot = seatComp?.getHandRoot();
      if (handRoot) handRoot.removeAllChildren();
    }
  }

  /** 清公共牌节点下的卡牌 */
  private clearCommunity() {
    if (!this.communityRoot) return;
    for (let i = 0; i < 5; i++) {
      this.communityRoot.getChildByName(`Comm${i}`)?.removeAllChildren();
    }
  }

  private _drawSafe(): CardModel {
    const m = this.deck.draw();
    if (!m) throw new Error('牌不够用了（Deck 为空）');
    return m;
  }

  private sleep(ms: number) {
    return new Promise((r) => setTimeout(r, ms));
  }
}
