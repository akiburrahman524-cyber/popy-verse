// Video classroom feed: reads the channel's uploads playlist RSS (no API key),
// so a new upload shows up without a rebuild.
const CHANNEL_ID = 'UCN5rrfjGO9IV0f79g14XjVg';
const CHANNEL = 'https://www.youtube.com/@A1IELTSLifeSkills';
const FEED = 'https://www.youtube.com/feeds/videos.xml?channel_id=' + CHANNEL_ID;

const decode = (s) => String(s || '')
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

function pick(xml, tag) {
  const m = xml.match(new RegExp('<' + tag + '[^>]*>([\\s\\S]*?)</' + tag + '>'));
  return m ? decode(m[1]).trim() : '';
}

export async function onRequestGet() {
  const out = (videos, extra) => new Response(JSON.stringify({ channel: CHANNEL, videos, ...extra }), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=300' }
  });
  try {
    const res = await fetch(FEED, { headers: { 'user-agent': 'a1ieltslifeskills-site' }, cf: { cacheTtl: 300, cacheEverything: true } });
    if (!res.ok) return out([], { error: 'feed_status_' + res.status });
    const xml = await res.text();
    const entries = xml.split('<entry>').slice(1);
    const videos = entries.map((e) => {
      const id = pick(e, 'yt:videoId');
      const thumb = (e.match(/<media:thumbnail[^>]*url="([^"]+)"/) || [])[1] || (id ? 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg' : '');
      return {
        id,
        title: pick(e, 'title'),
        published: pick(e, 'published'),
        thumb,
        url: id ? 'https://www.youtube.com/watch?v=' + id : ''
      };
    }).filter(v => v.id);
    return out(videos);
  } catch (e) {
    return out([], { error: 'feed_unreachable' });
  }
}
