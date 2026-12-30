import { Queue } from './Queue';
import AbstractQueue from './AbstractQueue';

class MemoryQueue<T> extends AbstractQueue<T> implements Queue<T> {
  private histories: T[] = [];

  push(...items: T[]) {
    this.histories.length = 0;
    return super.push(...items);
  }

  undo(currentItem: T) {
    if (this.isEmpty) {
      return null;
    }
    this.histories.push(currentItem);
    return this.pop();
  }

  redo(currentItem: T) {
    if (!this.histories.length) {
      return null;
    }
    // A redo is not a new edit: keep any later values available to redo.
    super.push(currentItem);
    return this.histories.pop();
  }
}

export { MemoryQueue };
export default MemoryQueue;
