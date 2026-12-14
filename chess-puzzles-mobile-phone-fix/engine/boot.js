// Starts Stockfish and reports startup errors back to the page.
self.addEventListener('unhandledrejection',e=>postMessage('fail '+(e.reason?.message||e.reason)));
self.addEventListener('error',e=>postMessage('fail '+e.message));
// The engine guesses its .wasm name from this file's name, so point it at the real one.
const get=self.fetch.bind(self);
self.fetch=(u,o)=>get(String(u).replace(/boot\.wasm$/,'stockfish-19-lite-single.wasm'),o);
importScripts('stockfish-19-lite-single.js');
