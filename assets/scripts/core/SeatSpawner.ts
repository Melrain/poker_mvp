// assets/scripts/seat/SeatSpawner.ts
import { _decorator, Component, Node, Prefab, instantiate } from 'cc';
import { Seat } from './Seat';
const { ccclass, property } = _decorator;

@ccclass('SeatSpawner')
export class SeatSpawner extends Component {
  @property(Node) seatsRoot: Node | null = null;
  @property(Prefab) seatPrefab: Prefab | null = null;
  @property({ min: 2, max: 9 }) numSeats = 6;

  start() {
    if (!this.seatsRoot || !this.seatPrefab) {
      console.warn('[SeatSpawner] 请绑定 seatsRoot / seatPrefab');
      return;
    }
    // 遍历 Seat0..SeatN
    for (let i = 0; i < this.numSeats; i++) {
      const oldSeat = this.seatsRoot.getChildByName(`Seat${i}`);
      if (!oldSeat) continue;

      const pos = oldSeat.getPosition().clone();
      // 删除旧占位
      oldSeat.destroy();

      // 实例化 Seat 预制，命名不变
      const newSeat = instantiate(this.seatPrefab);
      newSeat.name = `Seat${i}`;
      this.seatsRoot.addChild(newSeat);
      newSeat.setPosition(pos);

      // 可选：初始化虚拟玩家信息
      const seatComp = newSeat.getComponent(Seat);
      seatComp?.setPlayer(`Player${i}`, 1000);
    }
    console.log('[SeatSpawner] Seat 预制已替换完毕');
  }
}
