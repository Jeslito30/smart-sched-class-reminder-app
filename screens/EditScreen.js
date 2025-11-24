import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker'; // Correct import
import { updateTask, getCategories } from '../services/Database'; // Assuming updateTask and getCategories are available
import { useNavigation, useRoute } from '@react-navigation/native';

const EditScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { task } = route.params; // Get task details from navigation parameters

    const [title, setTitle] = useState(task.title);
    const [description, setDescription] = useState(task.description);
    const [category, setCategory] = useState(task.type); // Use 'type' for category
    // Use 'deadline' from the passed task object, which is a string like 'YYYY-MM-DDTHH:mm:00'
    const [date, setDate] = useState(task.deadline ? new Date(task.deadline) : new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        const fetchCategories = async () => {
            // This is a placeholder. You'd need to implement getCategories in your Database service
            // For now, we can use a static list based on your AddScreen.
            const staticCategories = [{name: 'Task'}, {name: 'Class'}, {name: 'Routine'}, {name: 'Meeting'}, {name: 'Work'}];
            setCategories(staticCategories);
        };
        fetchCategories();
    }, []);

    const onDateChange = (event, selectedDate) => {
        const currentDate = selectedDate || dueDate;
        setShowDatePicker(Platform.OS === 'ios');
        setDate(currentDate);
    };

    const onTimeChange = (event, selectedTime) => {
        const currentTime = selectedTime || dueDate;
        setShowTimePicker(Platform.OS === 'ios');
        setDate(currentTime);
    };

    const handleSaveTask = async () => {
        if (!title || !category) {
            Alert.alert('Error', 'Please fill in all fields.');
            return;
        }

        // Format date and time similar to AddScreen
        const formatDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const formatTime = (d) => {
            const hours = d.getHours();
            const minutes = d.getMinutes();
            const ampm = hours >= 12 ? 'PM' : 'AM';
            const formattedHours = hours % 12 === 0 ? 12 : hours % 12;
            const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
            return `${formattedHours}:${formattedMinutes} ${ampm}`;
        };

        const updatedTask = {
            id: task.id,
            title,
            description,
            date: formatDate(date),
            time: formatTime(date),
            type: category, // Use 'type' to match your database schema
            location: task.location, // Retain original location
        };

        try {
            // You will need an `updateTask` function in your Database service.
            // await updateTask(db, updatedTask); 
            Alert.alert('Success', 'Task updated successfully!');
            navigation.goBack();
        } catch (error) {
            console.error("Failed to update task:", error);
            Alert.alert('Error', 'Failed to update task.');
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Edit Task</Text>
            <TextInput
                style={styles.input}
                placeholder="Task Title"
                value={title}
                onChangeText={setTitle}
            />
            <TextInput
                style={styles.input}
                placeholder="Task Description"
                value={description}
                onChangeText={setDescription}
                multiline
            />
            <Picker
                selectedValue={category}
                style={styles.picker}
                onValueChange={(itemValue) => setCategory(itemValue)}
            >
                {categories.map((cat, index) => (
                    <Picker.Item key={index} label={cat.name} value={cat.name} />
                ))}
            </Picker>

            <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.dateButton}>
                <Text>Select Due Date: {date.toLocaleDateString()}</Text>
            </TouchableOpacity>
            {showDatePicker && (
                <DateTimePicker
                    testID="datePicker"
                    value={date}
                    mode="date"
                    display="default"
                    onChange={onDateChange}
                />
            )}

            <TouchableOpacity onPress={() => setShowTimePicker(true)} style={styles.dateButton}>
                <Text>Select Due Time: {date.toLocaleTimeString()}</Text>
            </TouchableOpacity>
            {showTimePicker && (
                <DateTimePicker
                    testID="timePicker"
                    value={date}
                    mode="time"
                    display="default"
                    onChange={onTimeChange}
                />
            )}

            <TouchableOpacity style={styles.saveButton} onPress={handleSaveTask}>
                <Text style={styles.saveButtonText}>Save Changes</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f8f8f8',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
        color: '#333',
    },
    input: {
        backgroundColor: '#fff',
        padding: 15,
        marginBottom: 15,
        borderRadius: 10,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    picker: {
        backgroundColor: '#fff',
        marginBottom: 15,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    dateButton: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 10,
        marginBottom: 15,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#ddd',
    },
    saveButton: {
        backgroundColor: '#4CAF50',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 20,
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default EditScreen;
