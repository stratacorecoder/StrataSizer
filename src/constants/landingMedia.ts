/**
 * Landing page media URLs.
 * Hero scrub = local EV charger. Section backgrounds = original MotionSites atmospheres.
 */
export const LANDING_MEDIA = {
  /** Paused / scrubbable MP4 for the hero */
  heroScrub: '/hero-scrub.mp4?v=4',
  /** Cinematic manifesto background */
  cinematic:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260622_092455_089c54f8-3b03-4966-9df1-e9746063d0ef.mp4',
  /** Metrics — mountain / night atmosphere */
  metrics:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260622_095810_ecea3dd2-fc5e-4e41-8696-4219290b6589.mp4',
  /** Dual Workspace — deep space / blackhole atmosphere */
  technology:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260622_095750_32a52ce0-2005-45c9-9093-41f03fde9530.mp4',
  /** Footer panel */
  footer:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260622_080203_fd7f4f85-3a86-4837-8192-85e7bfe68e75.mp4',
} as const;

/** Hero centerpiece mode — flip to `abstract` if the scrub character does not fit. */
export type HeroVisualMode = 'video' | 'abstract';

export const HERO_VISUAL_MODE: HeroVisualMode = 'video';
