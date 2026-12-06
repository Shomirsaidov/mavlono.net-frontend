// Telegram / WhatsApp share links, used by the poem page and the text-selection widget.
export function shareLinks({ text, url }) {
  return {
    telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`,
  }
}
