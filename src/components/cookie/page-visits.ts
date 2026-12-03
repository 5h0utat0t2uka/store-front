// 同意中のタブで現在表示しているURLと、その閲覧中に発行したイベントだけを保持する。
export function createPageVisits() {
  let url: string | null = null;
  let visit = 0;
  const reported = new Set<string>();
  const listeners = new Set<() => void>();

  return {
    getSnapshot: () => (url === null ? null : visit),
    subscribe(notify: () => void) {
      listeners.add(notify);
      return () => {
        listeners.delete(notify);
      };
    },
    setUrl(nextUrl: string | null) {
      if (url === nextUrl) return false;
      url = nextUrl;
      visit++;
      reported.clear();
      for (const notify of listeners) notify();
      return true;
    },
    markViewed(renderedVisit: number | null, browserUrl: string, key: string) {
      // 履歴復元時、URLが先に切り替わっても前の閲覧に紐付けない。
      if (renderedVisit !== visit || browserUrl !== url || reported.has(key)) return false;
      reported.add(key);
      return true;
    },
  };
}
