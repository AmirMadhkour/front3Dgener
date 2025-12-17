import { View, Text } from 'react-native'
import React from 'react'
import LoginComponent from '@/components/AuthComponents/LoginComponent'

const LoginPage = () => {
  return (
    <View className='flex-1'>
      <LoginComponent/>
    </View>
  )
}

export default LoginPage