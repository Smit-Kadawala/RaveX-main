import React, { useState } from 'react';
import { Image, type ImageStyle, type StyleProp } from 'react-native';
import { events } from '../../data/ravex';

/**
 * An event's poster. Many posters are hosted by ticket sites that remove them
 * later, so a missing or broken one is replaced by the default image.
 */
export const EventImage = ({
  url,
  style,
}: {
  url?: string | null;
  style?: StyleProp<ImageStyle>;
}) => {
  // Remember which link failed: list rows are reused for other events.
  const [broken, setBroken] = useState<string | null>(null);
  return (
    <Image
      accessibilityIgnoresInvertColors
      onError={() => setBroken(url ?? null)}
      source={url && url !== broken ? { uri: url } : events[0].image}
      style={style}
    />
  );
};
