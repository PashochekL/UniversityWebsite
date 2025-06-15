import { useEffect, useState } from "react";
import api from "../../token/refresh";

interface ProfileResponse {
  avatar?: {
    id?: string;
    name?: string;
    extension?: string;
    size?: number;
  };
}

export const useAvatarUrl = (enabled: boolean) => {
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>();

  useEffect(() => {
    if (!enabled) return;

    let isMounted = true;

    const fetchAvatar = async () => {
      try {
        const profileRes = await api.get<ProfileResponse>("/api/Profile");
        const avatarId = profileRes.data.avatar?.id;
        if (!avatarId) {
          setAvatarUrl(undefined);
          return;
        }

        const fileRes = await api.get(`/api/Files/${avatarId}`, {
          responseType: "blob"
        });

        const url = URL.createObjectURL(fileRes.data);
        if (isMounted) setAvatarUrl(url);
      } catch (err) {
        setAvatarUrl(undefined);
      }
    };

    fetchAvatar();

    return () => {
      isMounted = false;
      if (avatarUrl) URL.revokeObjectURL(avatarUrl);
    };
  }, [enabled]);

  return avatarUrl;
};
