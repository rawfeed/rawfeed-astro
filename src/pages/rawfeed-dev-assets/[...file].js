import { GET, getStaticPaths as assetPaths } from '../assets/[...file].js';

export { GET };
export function getStaticPaths() {
  return import.meta.env.DEV ? assetPaths() : [];
}
