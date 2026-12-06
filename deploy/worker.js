/**
 * Freebuff Sites worker for the Cosmic House site.
 *
 * The app is a client-rendered Vite SPA, so every request is answered from the
 * built static assets. With `spa: true` in the deploy manifest the platform
 * falls back to index.html for unknown paths, which is what the React Router
 * routes (/ , /book , /gemstore) need.
 */
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
