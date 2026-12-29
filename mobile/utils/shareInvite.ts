import { Platform, Share } from 'react-native';
import { Alert } from '@/services/dialog.service';
import groupService, { type Group } from '@/services/group.service';
import { getGroupTypeLabel } from '@/constants/labels';

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'manual';

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Try the legacy DOM fallback below.
  }
  try {
    if (typeof document !== 'undefined' && typeof document.execCommand === 'function') {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const copied = document.execCommand('copy');
      area.remove();
      return copied;
    }
  } catch {
    // Clipboard unavailable.
  }
  return false;
}

/**
 * Partage un texte sur mobile (feuille native) et sur le web (Web Share API,
 * puis copie presse-papiers, puis affichage manuel : certains navigateurs
 * n'implémentent pas navigator.share ni React Native Share).
 */
export async function shareText(title: string, message: string): Promise<ShareOutcome> {
  if (Platform.OS === 'web') {
    const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { share?: (data: { title?: string; text?: string }) => Promise<void> }) : undefined;
    if (nav && typeof nav.share === 'function') {
      try {
        await nav.share({ title, text: message });
        return 'shared';
      } catch (error) {
        if ((error as { name?: string } | null)?.name === 'AbortError') return 'cancelled';
        // NotAllowedError/TypeError (unsupported) : basculer vers la copie.
      }
    }
    if (await copyToClipboard(message)) {
      Alert.alert('Message copié', "Le message d'invitation a été copié dans le presse-papiers.");
      return 'copied';
    }
    Alert.alert(title, message);
    return 'manual';
  }

  try {
    const result = await Share.share({ message, title });
    if (result?.action === Share.dismissedAction) return 'cancelled';
    return 'shared';
  } catch (error) {
    if ((error as { name?: string } | null)?.name === 'AbortError') return 'cancelled';
    Alert.alert(title, message);
    return 'manual';
  }
}

/** Share a group invitation (code + summary) through the native share sheet or browser fallback. */
export async function shareGroupInvite(group: Group): Promise<void> {
  let inviteCode = group.invitationCode;
  try {
    inviteCode = inviteCode || (await groupService.invitationCode(group._id));
  } catch {
    Alert.alert(
      'Invitation indisponible',
      'Seul un administrateur peut obtenir le code du groupe.'
    );
    return;
  }
  const message =
    `Rejoignez mon groupe "${group.name}" sur l'application Badenya !\n\n` +
    `Type : ${getGroupTypeLabel(group.type)}\n` +
    `Cotisation : ${group.contributionAmount.toLocaleString()} ${group.currency}\n` +
    `Code du groupe : ${inviteCode}\n\n` +
    `Téléchargez Badenya pour participer aux tontines et épargnes solidaires en toute sécurité.`;
  await shareText(`Invitation au groupe ${group.name}`, message);
}
