export interface Subscription {
  unsubscribe(): void;
}

export class Subscriber<T> {
  private destination: Array<(value: T) => void> = [];
  private isStopped: boolean = false;
  add(next: (value: T) => void) {
    if (this.isStopped) {
      return;
    }
    this.destination.push(next);
  }

  next(value: T) {
    if (this.isStopped) {
      return;
    }
    this.destination.forEach(next => next(value));
  }

  complete() {
    if (this.isStopped) {
      return;
    }
    this.isStopped = true;
    this.destination.length = 0;
  }
}

export class Observable<T> {

  private subscriber: Subscriber<T>

  private isStopped: boolean = false;

  constructor(subscriber: Subscriber<T>) {
    this.subscriber = subscriber;
  }

  public subscribe(next: (value: T) => void): Subscription {
    if (this.isStopped) {
      throw new Error("Observable is stopped.");
    }
    this.subscriber.add(next);
    return {
      unsubscribe: () => {
        if (this.isStopped) {
          return;
        }
        this.isStopped = true;
        this.subscriber.complete();
      }
    };
  }
}