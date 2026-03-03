import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Switch, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Typography, PageTitle } from '../../../shared/components/Typography';
import { Colors } from '../../../shared/theme/colors';
import { BackButton } from '../../../shared/components/BackButton';
import { socialService, UserSettings } from '../../../shared/services/SocialService';
import { scale, verticalScale } from '../../../shared/utils/scaling';

export const PrivacySettingsScreen = () => {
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

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerWrapper}>
        <BackButton />
        <PageTitle style={styles.titleStyle}>Privacy</PageTitle>
      </View>

      <View style={styles.content}>
        {/* Group Invites Setting */}
        <View style={styles.settingItem}>
          <View style={styles.settingText}>
            <Typography variant="h4" color={Colors.textTitle} style={{ fontWeight: 'bold' }}>Group Invites</Typography>
            <Typography variant="body2" color={Colors.textSecondary}>
              {settings.groupInvitePrivacy === 'everyone' ? 'Anyone can add you to groups' : 'Only friends can add you to groups'}
            </Typography>
          </View>
          <Switch 
            value={settings.groupInvitePrivacy === 'friends'}
            onValueChange={() => toggleSetting('groupInvitePrivacy')}
            thumbColor={settings.groupInvitePrivacy === 'friends' ? Colors.primary : Colors.gray}
            trackColor={{ false: 'rgba(0,0,0,0.1)', true: 'rgba(38, 212, 108, 0.4)' }}
          />
        </View>

        {/* Direct Messages Setting */}
        <View style={[styles.settingItem, { marginTop: 15 }]}>
          <View style={styles.settingText}>
            <Typography variant="h4" color={Colors.textTitle} style={{ fontWeight: 'bold' }}>Direct Messages</Typography>
            <Typography variant="body2" color={Colors.textSecondary}>
              {settings.directMsgPrivacy === 'everyone' ? 'Anyone can message you' : 'Only friends can message you'}
            </Typography>
          </View>
          <Switch 
            value={settings.directMsgPrivacy === 'friends'}
            onValueChange={() => toggleSetting('directMsgPrivacy')}
            thumbColor={settings.directMsgPrivacy === 'friends' ? Colors.primary : Colors.gray}
            trackColor={{ false: 'rgba(0,0,0,0.1)', true: 'rgba(38, 212, 108, 0.4)' }}
          />
        </View>

        {/* Auto-Save Media Setting */}
        <View style={[styles.settingItem, { marginTop: 15 }]}>
          <View style={styles.settingText}>
            <Typography variant="h4" color={Colors.textTitle} style={{ fontWeight: 'bold' }}>Auto-Save Media</Typography>
            <Typography variant="body2" color={Colors.textSecondary}>
              Automatically save received images and videos to gallery
            </Typography>
          </View>
          <Switch 
            value={settings.autoSaveMedia}
            onValueChange={() => toggleSetting('autoSaveMedia')}
            thumbColor={settings.autoSaveMedia ? Colors.primary : Colors.gray}
            trackColor={{ false: 'rgba(0,0,0,0.1)', true: 'rgba(38, 212, 108, 0.4)' }}
          />
        </View>

        <View style={styles.infoBox}>
            <Typography variant="body2" color={Colors.gray} style={{ textAlign: 'center' }}>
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
    backgroundColor: Colors.background,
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
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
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
