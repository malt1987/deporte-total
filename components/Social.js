export default function Social({ settings = {} }) {
  const links = [
    ['Instagram', settings.instagram],
    ['Facebook', settings.facebook],
    ['TikTok', settings.tiktok],
    ['WhatsApp', settings.whatsapp ? 'https://wa.me/' + settings.whatsapp : ''],
  ].filter(([, u]) => u && u.startsWith('https://'));
  if (!links.length) return null;
  return (
    <div className="social">
      {links.map(([n, u]) => (
        <a key={n} href={u} target="_blank" rel="noopener noreferrer">{n}</a>
      ))}
    </div>
  );
}
