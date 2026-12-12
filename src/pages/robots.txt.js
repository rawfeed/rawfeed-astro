import fs from 'node:fs';
import matter from 'gray-matter';
import { liquid } from '../site.mjs';

export async function GET() {
  const source = matter(fs.readFileSync('robots.txt', 'utf8')).content;
  return new Response(await liquid(source, {}), { headers: { 'Content-Type': 'text/plain' } });
}
