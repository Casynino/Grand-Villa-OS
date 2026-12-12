/** Shown when a room type has no picture of its own yet. */
export const ROOM_PHOTO = "/images/hotel/blue-bed.webp";
export const SUITE_PHOTO = "/images/hotel/blue-bed.webp";
export const MEETING_PHOTO = "/images/villa/meeting.webp";

/** The pictures staff set for a room, or the hotel's own drawing when there are none. */
export function realPhotos(photos: readonly string[], fallback: string): string[] {
  return photos.length ? [...photos] : [fallback];
}
