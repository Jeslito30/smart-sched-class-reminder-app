import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useSQLiteContext } from 'expo-sqlite';
import { updateProfilePicture } from '../services/Database';
import AsyncStorage from '@react-native-async-storage/async-storage';
// Importing Lucide icons for the profile card and dropdown
import { User, Edit, ChevronDown, LogOut } from 'lucide-react-native';

// --- Color Constants ---
const LightColors = {
  background: '#F2F2F7',
  card: '#FFFFFF',
  textPrimary: '#1F1F1F',
  textSecondary: '#6B7280',
  accentOrange: '#FF9500',
  progressRed: '#FF4500',  // Used for the Logout button
};

const DarkColors = {
  background: '#121212',
  card: '#1F1F1F',
  textPrimary: '#FFFFFF',
  textSecondary: '#B0B0B0',
  accentOrange: '#FF9500',
  progressRed: '#FF4500',
};

const ProfileScreen = ({ user, onLogout }) => {
    const db = useSQLiteContext();
    // State for the alarm switch
    const [isAlarmEnabled, setIsAlarmEnabled] = useState(true);
    const toggleAlarmSwitch = () => setIsAlarmEnabled(previousState => !previousState);
    const [profilePicture, setProfilePicture] = useState(user?.profile_picture);
    const [theme, setTheme] = useState('light'); // 'light' or 'dark'

    useEffect(() => {
        setProfilePicture(user?.profile_picture);
        const loadTheme = async () => {
            try {
                const storedTheme = await AsyncStorage.getItem('theme');
                if (storedTheme) {
                    setTheme(storedTheme);
                }
            } catch (error) {
                console.error("Failed to load theme:", error);
            }
        };
        loadTheme();
    }, [user]);

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            setProfilePicture(result.assets[0].uri);
            try {
                await updateProfilePicture(db, user.id, result.assets[0].uri);
            } catch (error) {
                console.error("Failed to update profile picture:", error);
            }
        }
    };

    const toggleTheme = async () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        try {
            await AsyncStorage.setItem('theme', newTheme);
        } catch (error) {
            console.error("Failed to save theme:", error);
        }
    };

    const currentColors = theme === 'light' ? LightColors : DarkColors;

    // Mock data for the dropdown (Time selection)
    const mockAlarmTime = '5 Minutes'; // Example value for the dropdown display

    return (
        <SafeAreaView style={styles(currentColors).container} edges={['top', 'left', 'right']}>
            <View style={styles(currentColors).header}>
                <Text style={styles(currentColors).titleText}>Profile</Text>
            </View>

            {/* Profile Card */}
            <View style={styles(currentColors).profileCard}>
                <TouchableOpacity onPress={pickImage}>
                    <View style={styles(currentColors).avatarContainer}>
                        {profilePicture ? (
                            <Image source={{ uri: profilePicture }} style={styles(currentColors).avatar} />
                        ) : (
                            <User size={50} color={currentColors.textPrimary} />
                        )}
                    </View>
                </TouchableOpacity>

                <Text style={styles(currentColors).userNameText}>{user.name}</Text>

                <TouchableOpacity style={styles(currentColors).editButton}>
                    <Edit size={20} color={currentColors.textPrimary} />
                </TouchableOpacity>
            </View>

            {/* --- Alarm Setting Section --- */}
            <View style={styles(currentColors).settingsSection}>

                {/* Alarm Switch Row */}
                <View style={styles(currentColors).settingRow}>
                    <Text style={styles(currentColors).settingLabel}>Alarm</Text>
                    <Switch
                        trackColor={{ false: currentColors.textSecondary, true: currentColors.accentOrange }}
                        thumbColor={isAlarmEnabled ? currentColors.card : currentColors.textSecondary}
                        ios_backgroundColor={currentColors.textSecondary}
                        onValueChange={toggleAlarmSwitch}
                        value={isAlarmEnabled}
                    />
                </View>

                {/* Alarm Description Input (Placeholder) */}
                <View style={[styles(currentColors).settingInputContainer, { opacity: isAlarmEnabled ? 1 : 0.5 }]}>
                    <Text style={styles(currentColors).inputLabel}>Alarm before schedule/task</Text>
                </View>

                {/* Time Setting Input (Placeholder) */}
                <Text style={styles(currentColors).settingLabel}>Time</Text>
                <TouchableOpacity
                    style={[styles(currentColors).settingInputContainer, styles(currentColors).dropdownInput, { opacity: isAlarmEnabled ? 1 : 0.5 }]}
                    disabled={!isAlarmEnabled}
                >
                    <Text style={styles(currentColors).dropdownText}>{mockAlarmTime}</Text>
                    <ChevronDown size={20} color={currentColors.textPrimary} />
                </TouchableOpacity>
            </View>

            {/* Theme Switch Row */}
            <View style={styles(currentColors).settingRow}>
                <Text style={styles(currentColors).settingLabel}>Dark Mode</Text>
                <Switch
                    trackColor={{ false: currentColors.textSecondary, true: currentColors.accentOrange }}
                    thumbColor={theme === 'dark' ? currentColors.card : currentColors.textSecondary}
                    ios_backgroundColor={currentColors.textSecondary}
                    onValueChange={toggleTheme}
                    value={theme === 'dark'}
                />
            </View>


            {/* Logout Button */}
            <View style={styles(currentColors).logoutWrapper}>
                <TouchableOpacity
                    style={styles(currentColors).logoutButton}
                    onPress={onLogout}
                >
                    {/* LogOut icon is optional, but adds context */}
                    <LogOut size={20} color={currentColors.card} style={{ marginRight: 8 }} />
                    <Text style={styles(currentColors).logoutButtonText}>Logout</Text>
                </TouchableOpacity>
            </View>

            {/* Note: The bottom navigation bar is typically outside this screen component */}

        </SafeAreaView>
    );
};

// --- Styles ---
const styles = (colors) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        paddingHorizontal: 15,
    },

    // --- Header ---
    header: {
        flexDirection: 'row',
        justifyContent: 'center',
        paddingTop: 10,
        marginBottom: 20,
    },
    titleText: {
        color: colors.textPrimary,
        fontSize: 25,
        fontWeight: 'bold',
    },

    // --- Profile Card ---
    profileCard: {
        backgroundColor: colors.card,
        borderRadius: 15,
        padding: 20,
        alignItems: 'center',
        marginBottom: 30,
        position: 'relative',
    },
    avatarContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: colors.background, // Use background color for avatar circle
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
    },
    userNameText: {
        color: colors.textPrimary,
        fontSize: 22,
        fontWeight: 'bold',
        marginTop: 5,
    },
    userRoleText: {
        color: colors.textSecondary,
        fontSize: 14,
        marginBottom: 10,
    },
    editButton: {
        position: 'absolute',
        top: 15,
        right: 15,
        // The edit button in the image is small and subtle
        padding: 5,
    },

    // --- Settings Section ---
    settingsSection: {
        flex: 1, // Allows the settings section to push the logout button to the bottom
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    settingLabel: {
        color: colors.textPrimary,
        fontSize: 16,
    },

    // Placeholder Input Styles
    settingInputContainer: {
        backgroundColor: colors.card,
        borderRadius: 8,
        padding: 15,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: colors.textSecondary, // A light border for the card
    },
    inputLabel: {
        color: colors.textSecondary,
        fontSize: 14,
    },

    // Dropdown Specific Styles
    dropdownInput: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dropdownText: {
        color: colors.textPrimary,
        fontSize: 16,
    },

    // --- Logout Button ---
    logoutWrapper: {
        // Ensures button stays at the bottom above the nav (if nav is outside SafeAreaView)
        // marginBottom: 20, // Removed to reduce space
    },
    logoutButton: {
        backgroundColor: colors.progressRed, // Bright red for a warning/action button
        borderRadius: 10,
        padding: 15,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
    },
    logoutButtonText: {
        color: colors.card,
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default ProfileScreen;