export type Branch = 'special' | 'general';

export type AvatarPose = 'wave' | 'smile' | 'heart' | 'peace' | 'dreamy';

export type RevealMechanic =
  | 'book'
  | 'orbs'
  | 'lanterns'
  | 'ribbon'
  | 'planes'
  | 'constellations';

export type TrackDirection =
  | 'left-to-right'
  | 'forward-ascending'
  | 'right-to-left-s'
  | 'panoramic-sweep'
  | 'upward-spiral'
  | 'high-altitude-sweep';

export type ScreenId =
  | 'doors'
  | 'name-entry'
  | 'character-welcome'
  | 'space-station'
  | 'train-journey'
  | 'story'
  | 'car-flight'
  | 'letter'
  | 'finale';

export interface SceneItem {
  id: number;
  numberLabel: string;
  title: string;
  pose: AvatarPose;
  trackName?: string;
  trackDirection?: TrackDirection;
  revealMechanic?: RevealMechanic;
  revealLabel?: string;
  getBody: (recipientName: string) => string;
}

export interface GeneralThemePalette {
  id: string;
  name: string;
  skyTop: number;
  skyBottom: number;
  accentHex: string;
  secondaryHex: string;
  particleHex: string;
  gradientCss: string;
  badgeTextColor: string;
  cardTintCss: string;
  wishAccent: string;
}
