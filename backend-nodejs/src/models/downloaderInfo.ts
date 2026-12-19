export interface FormatOption {
  format_id: string;
  quality: string;
  mime_type: string;
  has_video: boolean;
  has_audio: boolean;
  audio_channels: number;
  filesize: number | null;
  filesize_approx: number | null;
}

export interface InfoResponse {
  title: string;
  author: string;
  thumbnail: string;
  duration: string;
  formats: FormatOption[];
}
