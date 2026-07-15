export type VideoType = "ratgeber" | "reaktion" | "community";
export type Platform = "youtube" | "instagram" | "tiktok";

export interface Video {
  id: string;
  platform: Platform;
  title: string;
  /** YouTube/TikTok: Views. Instagram anonym nicht abrufbar → 0, Likes als Reichweiten-Signal. */
  views: number;
  likes?: number;
  /** Kommentare insgesamt laut Plattform (nicht nur analysierte). */
  commentTotal?: number;
  url: string;
  thumb: string;
  uploaded: string;
  type: VideoType;
  analyzed: number;
  fragen: number;
  erfolge: number;
  wuensche: number;
}

export interface Evidence {
  v: string;
  likes: number;
  text: string;
}

export interface Idea {
  id: string;
  title: string;
  pitch: string;
  format: string;
  score: number;
  tags: string[];
  evidence: Evidence[];
}

export interface QuestionCluster {
  id: string;
  question: string;
  note: string;
  count: number;
  topLikes: number;
  evidence: Evidence[];
}

export interface Myth {
  id: string;
  claim: string;
  note: string;
  evidence: Evidence;
}

export interface Story {
  v: string;
  likes: number;
  kg: string;
  text: string;
}

export interface FeedbackItem {
  id: string;
  type: "fachlich" | "fehler" | "stil" | "technik" | "produkt" | "inhalt";
  title: string;
  note: string;
  evidence: Evidence;
}

export interface EcholotData {
  meta: {
    generatedAt: string;
    videoCount: number;
    commentCount: number;
    questionCount: number;
    storyCount: number;
  };
  videos: Video[];
  ideas: Idea[];
  questions: QuestionCluster[];
  myths: Myth[];
  stories: Story[];
  feedback: FeedbackItem[];
}

export function formatViews(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(".", ",")} Mio.`;
  if (n >= 1_000) return `${Math.round(n / 1_000)} Tsd.`;
  return String(n);
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}
