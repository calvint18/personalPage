// Loads the C++ matching engine (github.com/calvint18/orderbook), compiled to WebAssembly.
type Module = { ccall: (name: string, result: string | null, types: string[], args: number[]) => unknown }
declare global {
  interface Window { createEngine?: () => Promise<Module> }
}

let loading: Promise<Module> | undefined

function load() {
  loading ??= new Promise<void>((done, fail) => {
    const s = document.createElement('script')
    s.src = '/orderbook/engine.js'
    s.onload = () => done()
    s.onerror = () => fail(new Error('engine.js did not load'))
    document.head.append(s)
  }).then(() => window.createEngine!())
  loading.catch(() => { loading = undefined })
  return loading
}

// [price in cents, total shares, [trader, shares, trader, shares, ...] in queue order]
export type Level = [number, number, number[]]
export type Market = {
  mid: number
  value: number
  bids: Level[]
  asks: Level[]
  mine: [id: number, side: number, price: number, shares: number, ahead: number][]
}

export async function openMarket(seed: number) {
  const c = await load()
  const call = (name: string, result: string | null, ...args: number[]) =>
    c.ccall(name, result, args.map(() => 'number'), args)
  const sim = call('sim_new', 'number', seed) as number
  return {
    step: (n: number) => void call('sim_step', null, sim, n),
    news: (cents: number) => void call('sim_news', null, sim, cents),
    read: () => JSON.parse(call('sim_json', 'string', sim) as string) as Market,
    place: (sell: boolean, price: number, shares: number) =>
      JSON.parse(call('sim_place', 'string', sim, sell ? 1 : 0, 0, price, shares) as string) as [number, number, number],
    cancel: (id: number) => void call('sim_cancel', 'number', sim, id),
    close: () => void call('sim_free', null, sim),
  }
}
export type OpenMarket = Awaited<ReturnType<typeof openMarket>>
