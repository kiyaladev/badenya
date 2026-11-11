import { useEffect, useState } from 'react';
import { Image, View } from 'react-native';
import Icon from '@/components/ui/Icon';
import { useThemeStore } from '@/store/themeStore';
import { getUploadAccessUrl } from '@/services/upload.service';

export default function PrivateReceiptImage({ url }: { url: string }) {
  const [source, setSource] = useState<string>();
  const inkMuted = useThemeStore(state => state.colors.inkMuted);
  useEffect(() => {
    let active = true;
    setSource(undefined);
    const load = () =>
      getUploadAccessUrl(url)
        .then(value => {
          if (active) setSource(value);
        })
        .catch(() => {
          if (active) setSource(undefined);
        });
    void load();
    const timer = setInterval(() => void load(), 90000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [url]);
  return source ? (
    <Image source={{ uri: source }} className="w-12 h-12 rounded mr-3" />
  ) : (
    <View
      accessible
      accessibilityLabel="Aperçu indisponible"
      className="w-12 h-12 mr-3 items-center justify-center"
    >
      <Icon name="paperclip" size={18} color={inkMuted} />
    </View>
  );
}
