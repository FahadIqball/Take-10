import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Switch, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Typography, PageTitle } from '../../../shared/components/Typography';
import { BackButton } from '../../../shared/components/BackButton';
import { socialService, UserSettings } from '../../../shared/services/SocialService';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { useTheme } from '../../../shared/theme/ThemeProvider';

export const PrivacySettingsScreen = () => {
  const { colors, mode, setMode, isDark } = useTheme();
  const [settings, setSettings] = useState<UserSettings>({
    groupInvitePrivacy: 'everyone',
    directMsgPrivacy: 'everyone',
    autoSaveMedia: false
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await socialService.getPrivacySettings(''); 
        setSettings(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const toggleSetting = async (key: keyof UserSettings) => {
    const currentVal = settings[key];
    let newVal: any;
    
    if (typeof currentVal === 'boolean') {
      newVal = !currentVal;
    } else {
      newVal = currentVal === 'everyone' ? 'friends' : 'everyone';
    }
    
    // Optimistic update
    const updatedSettings = { ...settings, [key]: newVal };
    setSettings(updatedSettings);

    try {
      await socialService.updatePrivacySettings({ [key]: newVal });
    } catch (err) {
      console.error(err);
      setSettings(settings); // Revert on error
    }
  };

  const trackColor = { 
    false: isDark ? colors.divider : 'rgba(0,0,0,0.1)', 
    true: colors.primary + '66' // 40% opacity 
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.headerWrapper}>
        <BackButton />
        <PageTitle style={[styles.titleStyle, { color: colors.textTitle }]}>Settings</PageTitle>
      </View>

      <View style={styles.content}>
        {/* Appearance Setting */}
        <View style={styles.settingSection}>
          <Typography variant="h4" color={colors.textTitle} style={styles.sectionTitle}>Appearance</Typography>
          <View style={[styles.themePillContainer, { backgroundColor: colors.divider }]}>
            {(['light', 'dark', 'system'] as const).map((t) => (
              <TouchableOpacity
                key={t}
                style={[
                  styles.themePill,
                  mode === t && { backgroundColor: colors.primary }
                ]}
                onPress={() => setMode(t)}
              >
                <Typography 
                  variant="body2" 
                  color={mode === t ? colors.white : colors.textSecondary}
                  style={{ fontWeight: 'bold', textTransform: 'capitalize' }}
                >
                  {t}
                </Typography>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Group Invites Setting */}
        <View style={[styles.settingItem, { backgroundColor: colors.surface }]}>
          <View style={styles.settingText}>
            <Typography variant="h4" color={colors.textTitle} style={{ fontWeight: 'bold' }}>Group Invites</Typography>
            <Typography variant="body2" color={colors.textSecondary}>
              {settings.groupInvitePrivacy === 'everyone' ? 'Anyone can add you to groups' : 'Only friends can add you to groups'}
            </Typography>
          </View>
          <Switch 
            value={settings.groupInvitePrivacy === 'friends'}
            onValueChange={() => toggleSetting('groupInvitePrivacy')}
            thumbColor={settings.groupInvitePrivacy === 'friends' ? colors.primary : colors.gray}
            trackColor={trackColor}
          />
        </View>

        {/* Direct Messages Setting */}
        <View style={[styles.settingItem, { marginTop: 15, backgroundColor: colors.surface }]}>
          <View style={styles.settingText}>
            <Typography variant="h4" color={colors.textTitle} style={{ fontWeight: 'bold' }}>Direct Messages</Typography>
            <Typography variant="body2" color={colors.textSecondary}>
              {settings.directMsgPrivacy === 'everyone' ? 'Anyone can message you' : 'Only friends can message you'}
            </Typography>
          </View>
          <Switch 
            value={settings.directMsgPrivacy === 'friends'}
            onValueChange={() => toggleSetting('directMsgPrivacy')}
            thumbColor={settings.directMsgPrivacy === 'friends' ? colors.primary : colors.gray}
            trackColor={trackColor}
          />
        </View>

        {/* Auto-Save Media Setting */}
        <View style={[styles.settingItem, { marginTop: 15, backgroundColor: colors.surface }]}>
          <View style={styles.settingText}>
            <Typography variant="h4" color={colors.textTitle} style={{ fontWeight: 'bold' }}>Auto-Save Media</Typography>
            <Typography variant="body2" color={colors.textSecondary}>
              Automatically save received images and videos to gallery
            </Typography>
          </View>
          <Switch 
            value={settings.autoSaveMedia}
            onValueChange={() => toggleSetting('autoSaveMedia')}
            thumbColor={settings.autoSaveMedia ? colors.primary : colors.gray}
            trackColor={trackColor}
          />
        </View>

        <View style={styles.infoBox}>
            <Typography variant="body2" color={colors.gray} style={{ textAlign: 'center' }}>
                Note: Users you have already messaged or are in existing groups with can still interact with you.
            </Typography>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerWrapper: {
    paddingTop: verticalScale(40),
    alignItems: 'center',
    position: 'relative',
  },
  titleStyle: {
    marginBottom: verticalScale(20),
  },
  content: {
    padding: 15,
  },
  settingSection: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 10,
    marginLeft: 5,
  },
  themePillContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
  },
  themePill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  settingText: {
    flex: 1,
    marginRight: 10,
  },
  infoBox: {
    marginTop: 40,
    paddingHorizontal: 20,
  }
});
