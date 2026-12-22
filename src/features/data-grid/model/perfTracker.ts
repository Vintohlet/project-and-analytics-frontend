export const perfTracker = {
  renderStartMs: 0,
  commitRowRenders: 0,
  markRenderStart() {
    this.renderStartMs = performance.now();
    this.commitRowRenders = 0;
  },
  recordRowRender() {
    this.commitRowRenders += 1;
  },
  finishCommit(): { durationMs: number; rowRenders: number } {
    const durationMs =
      this.renderStartMs > 0 ? performance.now() - this.renderStartMs : 0;
    const rowRenders = this.commitRowRenders;
    this.commitRowRenders = 0;
    return { durationMs, rowRenders };
  },
};
