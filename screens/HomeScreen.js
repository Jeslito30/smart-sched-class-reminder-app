import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TaskCard } from '../components/TaskCard';
import { useSQLiteContext } from 'expo-sqlite';
import { getAllTasks, getTasksByDate, getUpcomingTasks, getCompletedTasks, updateTaskStatus } from '../services/Database';
import { useIsFocused } from '@react-navigation/native';
// Importing specific Lucide icons for the header
import { Bell } from 'lucide-react-native';

// --- Constants ---
const LightColors = {
  background: '#F2F2F7',
  card: '#FFFFFF',
  textPrimary: '#1F1F1F',
  textSecondary: '#6B7280',
  accentOrange: '#FF9500',
  progressRed: '#FF4500',
  tabInactive: '#E5E5E5',
};

// --- Utility Function to get Current Date in YYYY-MM-DD format ---
const getCurrentDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const pad = (num) => (num < 10 ? '0' + num : num);
  return `${year}-${pad(month)}-${pad(day)}`;
};

// --- Utility Function to get Current Day Name (e.g., Wednesday) ---
const getDayName = () => {
  const date = new Date();
  const options = { weekday: 'long' };
  return date.toLocaleDateString('en-US', options);
};

// --- Utility Function to get formatted date (e.g., October 26, 2023) ---
const getFormattedDate = () => {
  const date = new Date();
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return date.toLocaleDateString('en-US', options);
};

// --- Utility Function to convert 12-hour time to 24-hour time ---
const convertTo24HourFormat = (time12h) => {
  const [time, modifier] = time12h.split(' ');
  let [hours, minutes] = time.split(':');

  if (hours === '12') {
    hours = '00';
  }

  if (modifier === 'PM') {
    hours = parseInt(hours, 10) + 12;
  }
  return `${hours}:${minutes}`;
};

const HomeScreen = ({ user, navigation }) => {
  const userName = user.name;
  const initial = userName.split(' ').map(n => n[0]).join('');
  const db = useSQLiteContext();
  const isFocused = useIsFocused();
  const profilePicture = user?.profile_picture;


  const [activeTab, setActiveTab] = useState('Upcoming');
  const [tasks, setTasks] = useState([]);
  const [allTasks, setAllTasks] = useState([]);

  const fetchTasks = useCallback(async () => {
    if (user?.id) {
      try {
        const today = getCurrentDate();
        let fetchedTasks;
        switch (activeTab) {
          case 'All':
            fetchedTasks = await getAllTasks(db, user.id);
            break;
          case 'Today':
            fetchedTasks = await getTasksByDate(db, user.id, today);
            break;
          case 'Upcoming':
            fetchedTasks = await getUpcomingTasks(db, user.id, today);
            break;
          case 'Completed':
            fetchedTasks = await getCompletedTasks(db, user.id);
            break;
          default:
            fetchedTasks = [];
        }
        setTasks(fetchedTasks);
        if(activeTab === 'All') {
          setAllTasks(fetchedTasks);
        } else {
          const all = await getAllTasks(db, user.id);
          setAllTasks(all);
        }
      } catch (error) {
        console.error("Failed to fetch tasks:", error);
      }
    }
  }, [db, user?.id, activeTab]);

  useEffect(() => {
    if (isFocused) {
      fetchTasks();
    }
  }, [isFocused, fetchTasks]);

  const handleDone = async (taskId) => {
    try {
      await updateTaskStatus(db, taskId, 'done');
      fetchTasks();
    } catch (error) {
      console.error("Failed to update task status:", error);
    }
  };

  const dayName = getDayName();
  const formattedDate = getFormattedDate();

  // Renamed function to handle notification press
  const handleNotificationPress = () => {
    console.log('Notification button pressed!');
  }

  const completedTasksCount = allTasks.filter(task => task.status === 'done').length;
  const donePercentage = allTasks.length > 0 ? Math.round((completedTasksCount / allTasks.length) * 100) : 0;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.userInfo}>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
            <View style={styles.avatarContainer}>
              {profilePicture ? (
                <Image source={{ uri: profilePicture }} style={styles.avatar} />
              ) : (
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initial}</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
            <View>
              <Text style={styles.greetingText}>Hey,</Text>
              <Text style={styles.userNameText}>{userName}</Text>
            </View>
          </View>
          
          <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.headerButton} onPress={handleNotificationPress}>
                  <Bell size={24} color={LightColors.card} />
              </TouchableOpacity>
          </View>
        </View>

        {/* Today's Report Card */}
        <View style={styles.reportCard}>
          
          <View style={styles.reportHeader}>
            <Text style={styles.reportTitle}>Today's Report</Text>
          </View>

          <View style={styles.reportBody}>
            {/* --- Date and Day Name Display --- */}
            <View>
              <Text style={styles.reportDateLarge}>{dayName}</Text>
              <Text style={styles.reportDateSmall}>{formattedDate}</Text>
            </View>
            
            <View style={styles.statsContainer}>
                <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Tasks</Text>
                    <Text style={styles.statValue}>{allTasks.length}</Text>
                </View>
                <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Done</Text>
                    <Text style={[styles.statValue, { color: LightColors.accentOrange }]}>{donePercentage}%</Text>
                </View>
            </View>
          </View>
          
          <View style={styles.reportFooter}>
              <Text style={styles.quote}>
                "Focus on being productive instead of busy."
                <Text style={styles.quoteAuthor}> - Tim Ferriss</Text>
              </Text>
          </View>
          
        </View>

        {/* Navigation Tabs */}
        <View style={styles.tabsContainer}>
          {['All', 'Today', 'Upcoming', 'Completed'].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tabButton, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Task List */}
        <FlatList
          data={tasks}
          renderItem={({ item }) => {
            const time24 = convertTo24HourFormat(item.time);
            const deadline = `${item.date}T${time24}:00`;
            return <TaskCard {...item} deadline={deadline} onDone={handleDone} />;
          }}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.taskList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={() => (
            <View style={styles.emptyTasks}>
              <Text style={styles.emptyText}>No tasks to display.</Text>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
};

// --- Styles ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: LightColors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 15,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: LightColors.accentOrange,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  avatarText: {
    color: LightColors.card,
    fontWeight: 'bold',
    fontSize: 16,
  },
  greetingText: {
    color: LightColors.textSecondary,
    fontSize: 14,
    lineHeight: 16,
  },
  userNameText: {
    color: LightColors.textPrimary,
    fontWeight: 'bold',
    fontSize: 18,
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bellIcon: {
      marginRight: 15,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: LightColors.accentOrange,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: LightColors.accentOrange,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 5,
  },

  reportCard: {
    backgroundColor: LightColors.card,
    borderRadius: 15,
    padding: 18,
    marginTop: 20,
    marginBottom: 20,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: 5,
  },
  reportTitle: {
    color: LightColors.textPrimary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  reportBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  reportDateSmall: {
    color: LightColors.textSecondary,
    fontSize: 16,
  },
  reportDateLarge: {
    color: LightColors.textPrimary,
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statsContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 120,
    marginBottom: 4,
  },
  statLabel: {
    color: LightColors.textSecondary,
    fontSize: 16,
  },
  statValue: {
    color: LightColors.textPrimary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  reportFooter: {},
  quote: {
    color: LightColors.textSecondary,
    fontSize: 14,
    marginTop: 15,
    lineHeight: 18,
  },
  quoteAuthor: {
      fontSize: 14,
  },

  tabsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: LightColors.background,
    marginBottom: 10,
    paddingVertical: 5,
  },
  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 15,
  },
  tabActive: {
      borderBottomWidth: 2,
      borderBottomColor: LightColors.accentOrange,
  },
  tabText: {
    color: LightColors.textSecondary,
    fontSize: 16,
    fontWeight: '500',
  },
  tabTextActive: {
      color: LightColors.textPrimary,
      fontWeight: 'bold',
  },
  taskList: {

  },
  emptyTasks: {
    paddingVertical: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: LightColors.textPrimary,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 5,
  },
});

export default HomeScreen;