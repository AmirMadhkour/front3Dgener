import { View } from 'react-native'
import React from 'react'
import "../global.css";
import LoginPage from './Pages/LoginPage';
const index = () => {
  return (
    <View className='flex-1'>
      <LoginPage />
    </View>
  )
}

export default index