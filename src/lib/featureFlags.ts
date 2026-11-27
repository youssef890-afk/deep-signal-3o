export interface AppFeatureFlags {
  games: boolean;
  lite: boolean;
  voiceRooms: boolean;
  jokalAI: boolean;
  liteSettings: boolean;
}

export function getAppFeatureFlags(flavor: string | undefined): AppFeatureFlags {
  if (flavor === undefined || flavor === 'lite') {
    return { games: false, lite: true, voiceRooms: true, jokalAI: true, liteSettings: true };
  }

  if (flavor === 'max') {
    return { games: true, lite: false, voiceRooms: true, jokalAI: true, liteSettings: true };
  }

  throw new Error(`Unsupported VITE_APP_FLAVOR "${flavor}". Use "lite" or "max".`);
}
