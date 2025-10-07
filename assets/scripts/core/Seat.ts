// assets/scripts/seat/Seat.ts
import { _decorator, Component, Label, Node, Color, Sprite } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Seat')
export class Seat extends Component {
  @property(Label) nameLabel: Label | null = null;
  @property(Label) chipsLabel: Label | null = null;
  @property(Label) actionBadge: Label | null = null;
  @property(Sprite) avatar: Sprite | null = null;
  @property(Node) handRoot: Node | null = null; // 手牌要挂到这里

  private _playerName = 'Player';
  private _chips = 1000;
  private _folded = false;

  onLoad() {
    this.render();
    this.showAction('', false);
  }

  /** 基础渲染 */
  private render() {
    if (this.nameLabel) this.nameLabel.string = this._playerName;
    if (this.chipsLabel) this.chipsLabel.string = `$${this._chips}`;
  }

  /** 设置玩家信息 */
  setPlayer(name: string, chips: number) {
    this._playerName = name;
    this._chips = chips;
    this._folded = false;
    this.render();
    this.setFolded(false);
    this.showAction('', false);
  }

  /** 修改筹码（正负都可） */
  addChips(delta: number) {
    this._chips += delta;
    if (this._chips < 0) this._chips = 0;
    this.render();
  }

  /** 设置是否轮到他行动（可改成高亮/描边等效果） */
  setActiveTurn(on: boolean) {
    // 简易：用动作徽标显示 "◉"
    this.showAction(on ? '◉' : '', on);
    if (this.actionBadge && on) {
      this.actionBadge.color = new Color(80, 180, 255, 255);
    }
  }

  /** 设置弃牌效果 */
  setFolded(on: boolean) {
    this._folded = on;
    // 简易处理：名称/筹码变灰
    const gray = new Color(150, 150, 150, 255);
    const normal = new Color(255, 255, 255, 255);
    if (this.nameLabel) this.nameLabel.color = on ? gray : normal;
    if (this.chipsLabel) this.chipsLabel.color = on ? gray : normal;
    if (on) this.showAction('FOLD', true);
  }

  /** 显示当前动作（CALL/RAISE/CHECK/FOLD…） */
  showAction(text: string, visible = true) {
    if (!this.actionBadge) return;
    this.actionBadge.string = text;
    this.actionBadge.node.active = visible && !!text;
  }

  /** 手牌应当添加到这里；找不到就退回 Seat 根节点 */
  getHandRoot(): Node {
    return this.handRoot ?? this.node;
  }
}
