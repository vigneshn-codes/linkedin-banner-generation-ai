
export type BannerStyle = 'minimalist' | 'futuristic' | 'nature' | 'abstract' | 'office' | 'corporate';

export interface BannerConfig {
  domain: string;
  style: BannerStyle;
  keywords: string;
  usePhoto: boolean;
  base64Image?: string;
  model: 'gemini-2.5-flash-image' | 'gemini-3-pro-image-preview';
  aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
}

export interface GeneratedBanner {
  id: string;
  url: string;
  config: BannerConfig;
  timestamp: number;
}
