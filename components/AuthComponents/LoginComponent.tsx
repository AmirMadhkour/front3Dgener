import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native'
import React, { useState } from 'react'
import AntDesign from '@expo/vector-icons/AntDesign';
import { useRouter } from 'expo-router';

const LoginComponent = () => {
    const [showPassword, setShowPassword] = useState(false);
    const router = useRouter();

    return (
        <KeyboardAvoidingView
            className="flex-1"
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <View className="flex-1 bg-[#0c1427] flex-col justify-center">
                <View className='flex flex-row w-full items-center justify-center mb-10 '>
                    <Text className='text-white text-2xl font-bold'>
                        3D Image Generator
                    </Text>
                </View> 

                <View className="px-8 mb-4"> 
                    <Text className="text-white mb-2 ml-1">Email</Text>
                    <TextInput
                        className="bg-[#1a2236] text-white rounded-lg px-4 py-3" 
                        placeholder="Enter your email"
                        placeholderTextColor="#a0aec0"
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />
                </View>

                <View className="px-8 mb-6">
                    <Text className="text-white mb-2 ml-1">Password</Text>
                    <View className="relative">
                        <TextInput
                            className="bg-[#1a2236] text-white rounded-lg px-4 py-3 pr-12"
                            placeholder="Enter your password"
                            placeholderTextColor="#a0aec0"
                            secureTextEntry={!showPassword}
                        />
                        <TouchableOpacity
                            className="absolute right-4 top-1/2 -translate-y-1/2"
                            onPress={() => setShowPassword(!showPassword)}
                            activeOpacity={0.7}
                        >
                            <AntDesign
                                name={showPassword ? 'eye' : 'eye-invisible'}
                                size={24}
                                color="#a0aec0"
                            />
                        </TouchableOpacity>
                    </View>
                </View>
                <View className="px-8">
                    <TouchableOpacity className="bg-[#3b82f6] rounded-lg py-3 items-center mb-4" onPress={() => {router.push('/Pages/HomePage')}}> 
                        <Text className="text-white font-bold">Login</Text>
                    </TouchableOpacity>
                    <TouchableOpacity className="items-center" onPress={() => {}}>
                        <Text className="text-[#3b82f6] font-medium">Forgot Password?</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    )
}

export default LoginComponent