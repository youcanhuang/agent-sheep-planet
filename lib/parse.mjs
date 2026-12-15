import { parse } from 'node-html-parser';
export function visible(html) {
  const tree=parse(html);
  for (const e of tree.querySelectorAll('script,style,svg,noscript,template,head')) e.remove();
  return tree.structuredText.replace(/\s+/gu,' ').trim();
}
