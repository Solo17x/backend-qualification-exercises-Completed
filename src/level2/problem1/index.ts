export class ExecutionCache<TInputs extends Array<unknown>, TOutput> {
  private cache = new Map<string, Promise<TOutput>>();

  constructor(private readonly handler: (...args: TInputs) => Promise<TOutput>) {}

  async fire(key: string, ...args: TInputs): Promise<TOutput> {
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
    }

    const promise = this.handler(...args)
      .then(result => {
        this.cache.set(key, Promise.resolve(result));
        return result;
      })
      .catch(err => {
        this.cache.delete(key);
        throw err;
      });

    this.cache.set(key, promise);
    return promise;
  }
}
